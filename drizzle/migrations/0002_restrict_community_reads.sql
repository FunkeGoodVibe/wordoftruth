CREATE INDEX IF NOT EXISTS resonances_promise_date_idx ON public.resonances (promise_date);

-- Clients use their local date, so allow one day either side of the UTC date.
ALTER POLICY "Members can view resonances" ON public.resonances
  USING (
    user_id = (SELECT auth.uid())
    OR promise_date BETWEEN (now() AT TIME ZONE 'utc')::date - 1 AND (now() AT TIME ZONE 'utc')::date + 1
  );

ALTER POLICY "Members can view comments" ON public.promise_comments
  USING (
    user_id = (SELECT auth.uid())
    OR promise_date BETWEEN (now() AT TIME ZONE 'utc')::date - 1 AND (now() AT TIME ZONE 'utc')::date + 1
  );

ALTER POLICY "Members can view profiles" ON public.profiles
  USING (
    id = (SELECT auth.uid())
    OR id IN (
      SELECT r.user_id FROM public.resonances r
      WHERE r.promise_date BETWEEN (now() AT TIME ZONE 'utc')::date - 1 AND (now() AT TIME ZONE 'utc')::date + 1
    )
    OR id IN (
      SELECT c.user_id FROM public.promise_comments c
      WHERE c.promise_date BETWEEN (now() AT TIME ZONE 'utc')::date - 1 AND (now() AT TIME ZONE 'utc')::date + 1
    )
  );