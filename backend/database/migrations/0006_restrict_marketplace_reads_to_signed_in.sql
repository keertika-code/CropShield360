DROP POLICY IF EXISTS "Anyone can view pools" ON public.group_pools;
CREATE POLICY "Signed-in users view pools" ON public.group_pools FOR SELECT TO authenticated USING (auth.uid() IS NOT NULL);
REVOKE SELECT ON public.group_pools FROM anon;

DROP POLICY IF EXISTS "Anyone reads posts" ON public.forum_posts;
CREATE POLICY "Signed-in users read posts" ON public.forum_posts FOR SELECT TO authenticated USING (auth.uid() IS NOT NULL);
REVOKE SELECT ON public.forum_posts FROM anon;

DROP POLICY IF EXISTS "Anyone can browse demands" ON public.buyer_demands;
CREATE POLICY "Signed-in users browse demands" ON public.buyer_demands FOR SELECT TO authenticated USING (auth.uid() IS NOT NULL);
REVOKE SELECT ON public.buyer_demands FROM anon;