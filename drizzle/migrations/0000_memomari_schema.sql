CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.partnerships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_a uuid NOT NULL UNIQUE,
  user_b uuid NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, DELETE ON public.partnerships TO authenticated;
GRANT ALL ON public.partnerships TO service_role;
ALTER TABLE public.partnerships ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.invites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE DEFAULT upper(substr(replace(gen_random_uuid()::text,'-',''),1,8)),
  inviter_id uuid NOT NULL DEFAULT auth.uid(),
  accepted_by uuid,
  expires_at timestamptz NOT NULL DEFAULT now() + interval '7 days',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.invites TO authenticated;
GRANT ALL ON public.invites TO service_role;
ALTER TABLE public.invites ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.partner_of(_uid uuid) RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE WHEN user_a = _uid THEN user_b ELSE user_a END
  FROM public.partnerships WHERE user_a = _uid OR user_b = _uid LIMIT 1
$$;

CREATE POLICY "own or partner profile" ON public.profiles FOR SELECT TO authenticated
  USING (id = auth.uid() OR id = public.partner_of(auth.uid()));
CREATE POLICY "insert own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (id = auth.uid());
CREATE POLICY "update own profile" ON public.profiles FOR UPDATE TO authenticated USING (id = auth.uid());

CREATE POLICY "see own partnership" ON public.partnerships FOR SELECT TO authenticated
  USING (user_a = auth.uid() OR user_b = auth.uid());
CREATE POLICY "leave partnership" ON public.partnerships FOR DELETE TO authenticated
  USING (user_a = auth.uid() OR user_b = auth.uid());

CREATE POLICY "see own invites" ON public.invites FOR SELECT TO authenticated USING (inviter_id = auth.uid());
CREATE POLICY "create invites" ON public.invites FOR INSERT TO authenticated WITH CHECK (inviter_id = auth.uid());
CREATE POLICY "delete invites" ON public.invites FOR DELETE TO authenticated USING (inviter_id = auth.uid());

CREATE OR REPLACE FUNCTION public.accept_invite(_code text) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE inv public.invites; me uuid := auth.uid();
BEGIN
  IF me IS NULL THEN RAISE EXCEPTION 'Não autenticada'; END IF;
  SELECT * INTO inv FROM public.invites WHERE code = upper(trim(_code)) AND accepted_by IS NULL AND expires_at > now() FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Convite inválido ou expirado'; END IF;
  IF inv.inviter_id = me THEN RAISE EXCEPTION 'Você não pode aceitar seu próprio convite'; END IF;
  IF EXISTS (SELECT 1 FROM public.partnerships WHERE user_a IN (me, inv.inviter_id) OR user_b IN (me, inv.inviter_id)) THEN
    RAISE EXCEPTION 'Uma de vocês já está conectada a outra pessoa';
  END IF;
  INSERT INTO public.partnerships(user_a, user_b) VALUES (inv.inviter_id, me);
  UPDATE public.invites SET accepted_by = me WHERE id = inv.id;
  RETURN true;
END $$;
REVOKE EXECUTE ON FUNCTION public.accept_invite(text) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.accept_invite(text) TO authenticated;

CREATE TABLE public.lists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL DEFAULT auth.uid(),
  name text NOT NULL,
  is_shared boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lists TO authenticated;
GRANT ALL ON public.lists TO service_role;
ALTER TABLE public.lists ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.can_access_list(_list uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.lists l WHERE l.id = _list AND
    (l.owner_id = auth.uid() OR (l.is_shared AND l.owner_id = public.partner_of(auth.uid()))))
$$;

CREATE POLICY "read lists" ON public.lists FOR SELECT TO authenticated
  USING (owner_id = auth.uid() OR (is_shared AND owner_id = public.partner_of(auth.uid())));
CREATE POLICY "create lists" ON public.lists FOR INSERT TO authenticated WITH CHECK (owner_id = auth.uid());
CREATE POLICY "update own lists" ON public.lists FOR UPDATE TO authenticated USING (owner_id = auth.uid());
CREATE POLICY "delete own lists" ON public.lists FOR DELETE TO authenticated USING (owner_id = auth.uid());

CREATE TABLE public.tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  list_id uuid NOT NULL REFERENCES public.lists(id) ON DELETE CASCADE,
  created_by uuid NOT NULL DEFAULT auth.uid(),
  title text NOT NULL,
  notes text,
  due_date date,
  due_time time,
  recurrence text NOT NULL DEFAULT 'none' CHECK (recurrence IN ('none','daily','weekly')),
  weekdays int[] NOT NULL DEFAULT '{}',
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tasks TO authenticated;
GRANT ALL ON public.tasks TO service_role;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tasks access" ON public.tasks FOR ALL TO authenticated
  USING (public.can_access_list(list_id)) WITH CHECK (public.can_access_list(list_id));

CREATE TABLE public.task_occurrences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id uuid NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
  occurrence_date date NOT NULL,
  status text NOT NULL CHECK (status IN ('done','skipped')),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (task_id, occurrence_date)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.task_occurrences TO authenticated;
GRANT ALL ON public.task_occurrences TO service_role;
ALTER TABLE public.task_occurrences ENABLE ROW LEVEL SECURITY;
CREATE POLICY "occ access" ON public.task_occurrences FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.tasks t WHERE t.id = task_id AND public.can_access_list(t.list_id)))
  WITH CHECK (user_id = auth.uid() AND EXISTS (SELECT 1 FROM public.tasks t WHERE t.id = task_id AND public.can_access_list(t.list_id)));

CREATE TABLE public.push_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  endpoint text NOT NULL UNIQUE,
  subscription jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.push_subscriptions TO authenticated;
GRANT ALL ON public.push_subscriptions TO service_role;
ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own push" ON public.push_subscriptions FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles(id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email,'@',1)));
  INSERT INTO public.lists(owner_id, name, is_shared) VALUES (NEW.id, 'Minhas tarefas', false);
  RETURN NEW;
END $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

ALTER PUBLICATION supabase_realtime ADD TABLE public.tasks;
ALTER PUBLICATION supabase_realtime ADD TABLE public.task_occurrences;
ALTER PUBLICATION supabase_realtime ADD TABLE public.lists;
ALTER PUBLICATION supabase_realtime ADD TABLE public.partnerships;