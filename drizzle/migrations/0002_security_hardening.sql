BEGIN;

-- Keep existing rows available for review while enforcing integrity for new data.
ALTER TABLE public.partnerships
  ADD CONSTRAINT partnerships_distinct_users CHECK (user_a <> user_b) NOT VALID,
  ADD CONSTRAINT partnerships_user_a_profile_fk FOREIGN KEY (user_a) REFERENCES public.profiles(id) ON DELETE CASCADE NOT VALID,
  ADD CONSTRAINT partnerships_user_b_profile_fk FOREIGN KEY (user_b) REFERENCES public.profiles(id) ON DELETE CASCADE NOT VALID;

ALTER TABLE public.invites
  ADD CONSTRAINT invites_inviter_profile_fk FOREIGN KEY (inviter_id) REFERENCES public.profiles(id) ON DELETE CASCADE NOT VALID,
  ADD CONSTRAINT invites_accepted_profile_fk FOREIGN KEY (accepted_by) REFERENCES public.profiles(id) ON DELETE SET NULL NOT VALID;

ALTER TABLE public.lists
  ADD CONSTRAINT lists_owner_profile_fk FOREIGN KEY (owner_id) REFERENCES public.profiles(id) ON DELETE CASCADE NOT VALID;

ALTER TABLE public.tasks
  ADD CONSTRAINT tasks_creator_profile_fk FOREIGN KEY (created_by) REFERENCES public.profiles(id) ON DELETE RESTRICT NOT VALID;

ALTER TABLE public.task_occurrences
  ADD CONSTRAINT occurrences_user_profile_fk FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE RESTRICT NOT VALID;

ALTER TABLE public.push_subscriptions
  ADD CONSTRAINT push_user_profile_fk FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE NOT VALID;

ALTER TABLE public.task_comments
  ADD CONSTRAINT comments_author_profile_fk FOREIGN KEY (author_id) REFERENCES public.profiles(id) ON DELETE RESTRICT NOT VALID;

CREATE OR REPLACE FUNCTION public.enforce_single_partnership() RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  -- Serialize partnership changes for both users to close concurrent invite races.
  PERFORM pg_advisory_xact_lock(hashtextextended(LEAST(NEW.user_a::text, NEW.user_b::text), 0));
  PERFORM pg_advisory_xact_lock(hashtextextended(GREATEST(NEW.user_a::text, NEW.user_b::text), 0));

  IF NEW.user_a = NEW.user_b THEN
    RAISE EXCEPTION 'Uma parceria precisa de duas pessoas diferentes';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.partnerships p
    WHERE p.id <> NEW.id
      AND (p.user_a IN (NEW.user_a, NEW.user_b) OR p.user_b IN (NEW.user_a, NEW.user_b))
  ) THEN
    RAISE EXCEPTION 'Uma das pessoas já participa de outra parceria';
  END IF;

  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS partnerships_single_pair ON public.partnerships;
CREATE TRIGGER partnerships_single_pair
  BEFORE INSERT OR UPDATE OF user_a, user_b ON public.partnerships
  FOR EACH ROW EXECUTE FUNCTION public.enforce_single_partnership();

CREATE OR REPLACE FUNCTION public.preserve_task_author() RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.created_by <> OLD.created_by THEN
    RAISE EXCEPTION 'A autoria da tarefa não pode ser alterada';
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS tasks_preserve_author ON public.tasks;
CREATE TRIGGER tasks_preserve_author
  BEFORE UPDATE OF created_by ON public.tasks
  FOR EACH ROW EXECUTE FUNCTION public.preserve_task_author();

DROP POLICY IF EXISTS "tasks access" ON public.tasks;
CREATE POLICY "read accessible tasks" ON public.tasks FOR SELECT TO authenticated
  USING (public.can_access_list(list_id));
CREATE POLICY "create accessible tasks" ON public.tasks FOR INSERT TO authenticated
  WITH CHECK (created_by = auth.uid() AND public.can_access_list(list_id));
CREATE POLICY "update accessible tasks" ON public.tasks FOR UPDATE TO authenticated
  USING (public.can_access_list(list_id))
  WITH CHECK (public.can_access_list(list_id));
CREATE POLICY "delete accessible tasks" ON public.tasks FOR DELETE TO authenticated
  USING (public.can_access_list(list_id));

DROP POLICY IF EXISTS "edit own comments" ON public.task_comments;
DROP POLICY IF EXISTS "delete own comments" ON public.task_comments;
CREATE POLICY "edit own accessible comments" ON public.task_comments FOR UPDATE TO authenticated
  USING (
    author_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.tasks t
      WHERE t.id = task_id AND public.can_access_list(t.list_id)
    )
  )
  WITH CHECK (
    author_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.tasks t
      WHERE t.id = task_id AND public.can_access_list(t.list_id)
    )
  );
CREATE POLICY "delete own accessible comments" ON public.task_comments FOR DELETE TO authenticated
  USING (
    author_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.tasks t
      WHERE t.id = task_id AND public.can_access_list(t.list_id)
    )
  );

CREATE INDEX IF NOT EXISTS lists_owner_idx ON public.lists (owner_id);
CREATE INDEX IF NOT EXISTS tasks_list_due_idx ON public.tasks (list_id, due_date);
CREATE INDEX IF NOT EXISTS tasks_creator_idx ON public.tasks (created_by);
CREATE INDEX IF NOT EXISTS occurrences_user_idx ON public.task_occurrences (user_id);
CREATE INDEX IF NOT EXISTS invites_inviter_idx ON public.invites (inviter_id);
CREATE INDEX IF NOT EXISTS push_subscriptions_user_idx ON public.push_subscriptions (user_id);

COMMIT;
