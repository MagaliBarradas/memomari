CREATE TABLE public.task_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id uuid NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
  author_id uuid NOT NULL DEFAULT auth.uid(),
  body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 1000),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX task_comments_task_idx ON public.task_comments (task_id, created_at);
CREATE INDEX task_comments_author_idx ON public.task_comments (author_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.task_comments TO authenticated;
GRANT ALL ON public.task_comments TO service_role;
ALTER TABLE public.task_comments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read comments" ON public.task_comments FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.tasks t WHERE t.id = task_id AND public.can_access_list(t.list_id)));
CREATE POLICY "add comments" ON public.task_comments FOR INSERT TO authenticated
  WITH CHECK (author_id = (select auth.uid()) AND EXISTS (SELECT 1 FROM public.tasks t WHERE t.id = task_id AND public.can_access_list(t.list_id)));
CREATE POLICY "edit own comments" ON public.task_comments FOR UPDATE TO authenticated
  USING (author_id = (select auth.uid())) WITH CHECK (author_id = (select auth.uid()));
CREATE POLICY "delete own comments" ON public.task_comments FOR DELETE TO authenticated
  USING (author_id = (select auth.uid()));
ALTER PUBLICATION supabase_realtime ADD TABLE public.task_comments;