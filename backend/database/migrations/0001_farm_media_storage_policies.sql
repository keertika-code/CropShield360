
CREATE POLICY "Users read own farm media" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'farm-media' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Users upload own farm media" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'farm-media' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Users delete own farm media" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'farm-media' AND (storage.foldername(name))[1] = auth.uid()::text);
