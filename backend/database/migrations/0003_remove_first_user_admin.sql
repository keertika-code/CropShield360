CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  PERFORM set_config('cropshield.seeding', 'on', true);

  INSERT INTO public.profiles (id, full_name, email, avatar_url, kcc_account, points)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(NEW.raw_user_meta_data->>'full_name', ''), NULLIF(NEW.raw_user_meta_data->>'name', ''), split_part(COALESCE(NEW.email, 'kisan'), '@', 1)),
    NEW.email,
    NEW.raw_user_meta_data->>'avatar_url',
    'KCC-' || upper(substr(md5(NEW.id::text), 1, 4)) || '-' || lpad((floor(random() * 999999))::text, 6, '0'),
    250
  );

  -- Every new account is a farmer; admin is granted manually only.
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'farmer');

  INSERT INTO public.crops (user_id, name, variety, acres, growth_stage, stage_progress, expected_yield_q, available_q, expected_harvest_date, expected_price, quality_grade, farming_method, location, lat, lng, health_status, damage_percent, last_sprayed_date) VALUES
    (NEW.id, 'Wheat (गेहूं)', 'Sharbati / HD-3086', 8.5, 'Harvest-Ready (कटाई हेतु तैयार)', 92, 420, 420, current_date + 10, 2320, 'Grade A', 'Natural / Integrated', 'Karnal, Haryana', 29.6857, 76.9905, 'Good (स्वस्थ)', 0, current_date - 20),
    (NEW.id, 'Paddy / Rice (धान)', 'Pusa Basmati 1121', 12.0, 'Grain Filling (दाना भराव)', 78, 580, 580, current_date + 25, 3850, 'Grade A (Export)', 'Direct Seeded Rice (DSR)', 'Karnal, Haryana', 29.6910, 76.9850, 'High Moisture Risk', 12, current_date - 30),
    (NEW.id, 'Mustard (सरसों)', 'Pusa Bold', 4.0, 'Vegetative (वानस्पतिक)', 35, 75, 75, current_date + 90, 5400, 'Grade A', 'Conventional', 'Karnal, Haryana', 29.6700, 76.9950, 'Healthy', 0, current_date - 40);

  INSERT INTO public.action_items (user_id, title, urgency, type, estimated_cost, is_completed, tag) VALUES
    (NEW.id, 'Open field drainage furrows to discharge 55mm runoff (खेत की मेड़ से जल निकासी नालियां खोलें)', 'Immediate (Next 6h)', 'Drainage', 800, false, 'Critical'),
    (NEW.id, 'Hold scheduled fungicide spray — wind speed exceeds safe threshold (छिड़काव तुरंत रोकें)', 'Immediate', 'Spray Hold', 0, false, 'Dawai Alert'),
    (NEW.id, 'Advance combine harvesting for 8.5 acre wheat field before rainstorm (गेहूं की त्वरित कटाई कराएं)', 'Next 18 Hours', 'Advance Harvest', 9500, false, 'Loss Prevention'),
    (NEW.id, 'Cover stored grains on threshing floor with waterproof tarpaulins (अनाज को तिरपाल से ढकें)', 'Next 12 Hours', 'Storage Protection', 1200, true, 'Storage');

  INSERT INTO public.ledger_entries (user_id, entry_date, type, category, amount, description) VALUES
    (NEW.id, current_date - 140, 'expense', 'Certified Seeds (बीज)', 14500, 'HD-3086 Foundation Seed 12 bags from KVK'),
    (NEW.id, current_date - 125, 'expense', 'Fertilizer (DAP/Urea/Zinc)', 26800, 'IFFCO DAP 6 bags, Urea 10 bags, Zinc Sulphate'),
    (NEW.id, current_date - 120, 'expense', 'Diesel & Tractor Tillage (जुताई)', 18400, 'Rotavator + Laser Levelling for 8.5 acres'),
    (NEW.id, current_date - 100, 'expense', 'Irrigation & Electricity (सिंचाई)', 8200, 'Tube-well electric charges and diesel pump run'),
    (NEW.id, current_date - 85, 'expense', 'Labour Charges (निराई-गुड़ाई)', 19500, 'Weeding labour 10 workers for 3 days'),
    (NEW.id, current_date - 60, 'income', 'Intercrop Sale (अल्पकालिक फसल)', 48000, 'Moong pulse intercrop harvested and sold at local mandi');

  INSERT INTO public.farm_photos (user_id, title, parcel, category, image_url, notes, diagnostic_result, created_at) VALUES
    (NEW.id, 'Wheat Crown Root Initiation Inspection', 'Parcel A (Taraori 5.5 Ac)', 'Canopy Health', 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=800&auto=format&fit=crop&q=80', 'Even germination observed; tillering vigorous with zero broadleaf weed infestation post-irrigation.', 'Optimal Vegetative Stage (98% Healthy)', now() - interval '3 hours'),
    (NEW.id, 'Drainage Furrow Pre-Storm Excavation', 'Parcel B (Nilokheri 3.0 Ac)', 'Soil & Water', 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&auto=format&fit=crop&q=80', 'Peripheral channels deepened to 45cm to handle the expected downpour.', 'Runoff Protection Ready', now() - interval '1 day'),
    (NEW.id, 'Basmati Post-Harvest Stubble Field', 'Parcel C (Indri 2.0 Ac)', 'Soil Health', 'https://images.unsplash.com/photo-1592417817098-8f3d69106093?w=800&auto=format&fit=crop&q=80', 'Stubble retained for mulching (Happy Seeder). Zero burning protocol followed.', 'Carbon Credit Qualified', now() - interval '20 days');

  PERFORM set_config('cropshield.seeding', 'off', true);
  RETURN NEW;
END; $$;