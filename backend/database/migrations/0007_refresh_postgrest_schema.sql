-- Refresh PostgREST's schema cache so existing RPCs (including get_pools)
-- are visible through /rest/v1/rpc/get_pools.
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_pools() TO anon, authenticated;
NOTIFY pgrst, 'reload schema';
