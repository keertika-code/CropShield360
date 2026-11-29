/**
 * CropShield 360 data layer — every read/write to the Supabase PostgreSQL database.
 * Rows are mapped to the camelCase shapes the screens already use.
 */
import { supabase } from '@/lib/supabase';

const BUCKET = 'farm-media';

const rel = (iso) => {
  if (!iso) return '';
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`;
  if (diff < 172800) return 'Yesterday';
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};
const num = (v) => (v === null || v === undefined ? 0 : Number(v));
const must = ({ data, error }) => { if (error) throw error; return data; };

// ---------- mappers ----------
export const mapCrop = (r) => ({
  id: r.id, name: r.name, variety: r.variety || '', acres: num(r.acres),
  growthStage: r.growth_stage || '', stageProgress: r.stage_progress,
  expectedYieldQuintals: num(r.expected_yield_q), availableQuantityQuintals: num(r.available_q),
  expectedHarvestDate: r.expected_harvest_date || '', expectedPricePerQuintal: num(r.expected_price),
  qualityGrade: r.quality_grade || 'Grade A', farmingMethod: r.farming_method || '',
  location: r.location || '', lat: r.lat, lng: r.lng, healthStatus: r.health_status || 'Good',
  damagePercent: num(r.damage_percent), lastSprayedDate: r.last_sprayed_date || ''
});
export const mapAction = (r) => ({
  id: r.id, title: r.title, urgency: r.urgency, type: r.type, tag: r.tag,
  estimatedCost: num(r.estimated_cost), isCompleted: r.is_completed
});
export const mapLedger = (r) => ({
  id: r.id, type: r.type, category: r.category, amount: num(r.amount), date: r.entry_date, description: r.description || ''
});
export const mapDemand = (r) => ({
  id: r.id, createdBy: r.created_by, buyerName: r.buyer_name, buyerType: r.buyer_type, isVerified: r.is_verified,
  verificationBadge: r.verification_badge, cropName: r.crop_name, variety: r.variety, qualityGrade: r.quality_grade,
  requiredQuantityQuintals: num(r.required_q), fulfilledQuantityQuintals: num(r.fulfilled_q),
  priceRangeMin: num(r.price_min), priceRangeMax: num(r.price_max), requiredByDate: r.required_by || '',
  deliveryLocation: r.delivery_location || '', maxRadiusKm: r.max_radius_km || 100, organicPreferred: r.organic_preferred,
  paymentTerms: r.payment_terms || '', contactPerson: r.contact_person || '', notes: r.notes || ''
});
export const mapOffer = (r) => ({
  id: r.id, demandId: r.demand_id, buyerName: r.buyer_name, cropName: r.crop_name,
  offeredQuantity: num(r.offered_quantity), offeredPrice: num(r.offered_price), deliveryLocation: r.delivery_location,
  distanceKm: num(r.distance_km), transportCost: num(r.transport_cost), netEarnings: num(r.net_earnings),
  status: r.status, matchScore: r.match_score, createdAt: rel(r.created_at)
});
export const mapPool = (r) => ({
  id: r.id, crop: r.crop, buyerName: r.buyer_name, targetQuantity: num(r.target_q), currentQuantity: num(r.current_q),
  committedFarmersCount: r.committed_farmers, offeredRate: num(r.offered_rate), deadline: r.deadline,
  userParticipating: r.my_quintals !== null && r.my_quintals !== undefined, userContribution: num(r.my_quintals)
});
export const mapPost = (r, likedIds = new Set()) => ({
  id: r.id, userId: r.user_id, author: r.author_name, authorBadge: r.author_badge, cropTag: r.crop_tag,
  title: r.title, body: r.body, likes: r.likes, replies: r.replies, hasVoiceNote: r.has_voice_note,
  timeAgo: rel(r.created_at), likedByMe: likedIds.has(r.id)
});
export const mapProfile = (p, email) => ({
  id: p.id, name: p.full_name, email: p.email || email || '', phone: p.phone || '',
  role: p.persona, village: p.village || '', district: p.district || '', state: p.state || '',
  landholdingAcres: num(p.landholding_acres), kccAccountNumber: p.kcc_account || '',
  isKycVerified: true, aadhaarLinked: Boolean(p.phone), registeredSince: new Date(p.created_at).getFullYear().toString(),
  avatarUrl: p.avatar_url || '', points: p.points
});

// ---------- storage ----------
export async function uploadFarmMedia(userId, fileOrBlob, ext = 'jpg') {
  const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  must(await supabase.storage.from(BUCKET).upload(path, fileOrBlob, { upsert: false, contentType: fileOrBlob.type || 'image/jpeg' }));
  return path;
}
export async function signedUrls(paths) {
  const list = paths.filter(Boolean);
  if (!list.length) return {};
  const { data } = await supabase.storage.from(BUCKET).createSignedUrls(list, 60 * 60);
  return Object.fromEntries((data || []).filter(d => d.signedUrl).map(d => [d.path, d.signedUrl]));
}
export async function removeFarmMedia(path) { if (path) await supabase.storage.from(BUCKET).remove([path]); }

// ---------- profile ----------
export async function fetchProfile(userId) {
  return must(await supabase.from('profiles').select('*').eq('id', userId).maybeSingle());
}
export async function updateProfile(userId, patch) {
  const row = {};
  if (patch.name !== undefined) row.full_name = patch.name;
  if (patch.phone !== undefined) row.phone = patch.phone;
  if (patch.role !== undefined) row.persona = patch.role;
  if (patch.village !== undefined) row.village = patch.village;
  if (patch.district !== undefined) row.district = patch.district;
  if (patch.state !== undefined) row.state = patch.state;
  if (patch.landholdingAcres !== undefined) row.landholding_acres = Number(patch.landholdingAcres) || null;
  return must(await supabase.from('profiles').update(row).eq('id', userId).select('*').single());
}
export async function fetchMyRoles(userId) {
  const rows = must(await supabase.from('user_roles').select('role').eq('user_id', userId));
  return rows.map(r => r.role);
}

// ---------- farm data (per user) ----------
export async function loadFarm(userId) {
  const [crops, actions, ledger, photos, offers, assessments] = await Promise.all([
    supabase.from('crops').select('*').eq('user_id', userId).order('created_at', { ascending: true }),
    supabase.from('action_items').select('*').eq('user_id', userId).order('created_at', { ascending: true }),
    supabase.from('ledger_entries').select('*').eq('user_id', userId).order('entry_date', { ascending: false }),
    supabase.from('farm_photos').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
    supabase.from('deal_offers').select('*').eq('farmer_id', userId).order('created_at', { ascending: false }),
    supabase.from('risk_assessments').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(20)
  ]);
  const photoRows = must(photos);
  const urls = await signedUrls(photoRows.map(p => p.storage_path));
  return {
    crops: must(crops).map(mapCrop),
    actions: must(actions).map(mapAction),
    ledger: must(ledger).map(mapLedger),
    photos: photoRows.map(p => ({
      id: p.id, title: p.title, parcel: p.parcel, category: p.category, timestamp: rel(p.created_at),
      imageUrl: p.storage_path ? (urls[p.storage_path] || p.image_url) : p.image_url, storagePath: p.storage_path,
      notes: p.notes, diagnosticResult: p.diagnostic_result
    })),
    offers: must(offers).map(mapOffer),
    assessments: must(assessments).map(a => ({ id: a.id, crop: a.crop, stage: a.stage, acres: num(a.acres), riskScore: a.risk_score, riskLevel: a.risk_level, hazards: a.hazard_scores, source: a.weather_source, createdAt: a.created_at }))
  };
}

export async function insertCrop(c) {
  const row = {
    name: String(c.name || c.cropName || 'Crop').slice(0, 120), variety: c.variety || null,
    acres: Number(c.acres) || 1, growth_stage: c.growthStage || c.stage || 'Vegetative',
    stage_progress: Math.min(100, Math.max(0, Number(c.stageProgress) || 50)),
    expected_yield_q: Number(c.expectedYieldQuintals) || 0,
    available_q: Number(c.availableQuantityQuintals ?? c.expectedYieldQuintals) || 0,
    expected_harvest_date: c.expectedHarvestDate || null, expected_price: Number(c.expectedPricePerQuintal) || 0,
    quality_grade: c.qualityGrade || 'Grade A', farming_method: c.farmingMethod || 'Conventional',
    location: c.location || null, lat: c.lat ?? null, lng: c.lng ?? null, health_status: c.healthStatus || 'Good'
  };
  return mapCrop(must(await supabase.from('crops').insert(row).select('*').single()));
}
export async function setActionCompleted(id, done) {
  return mapAction(must(await supabase.from('action_items').update({ is_completed: done }).eq('id', id).select('*').single()));
}
export async function insertAction(a) {
  return mapAction(must(await supabase.from('action_items').insert({
    title: String(a.title).slice(0, 400), urgency: a.urgency || 'Today', type: a.type || 'General',
    tag: a.tag || 'Task', estimated_cost: Number(a.estimatedCost) || 0
  }).select('*').single()));
}
export async function insertLedger(e) {
  return mapLedger(must(await supabase.from('ledger_entries').insert({
    type: e.type === 'income' ? 'income' : 'expense', category: e.category || 'General',
    amount: Math.abs(Number(e.amount) || 0), description: e.description || null,
    entry_date: e.date || new Date().toISOString().slice(0, 10)
  }).select('*').single()));
}
export async function deleteLedger(id) { must(await supabase.from('ledger_entries').delete().eq('id', id)); }
export async function insertPhoto(p) {
  return must(await supabase.from('farm_photos').insert({
    title: p.title || 'Field Inspection Photo', parcel: p.parcel || null, category: p.category || 'Crop Inspection',
    image_url: p.storagePath ? null : (p.imageUrl || null), storage_path: p.storagePath || null,
    notes: p.notes || null, diagnostic_result: p.diagnosticResult || null
  }).select('*').single());
}
export async function deletePhoto(id) { must(await supabase.from('farm_photos').delete().eq('id', id)); }
export async function insertOffer(d) {
  const isUuid = /^[0-9a-f-]{36}$/i.test(String(d.demandId || ''));
  return mapOffer(must(await supabase.from('deal_offers').insert({
    demand_id: isUuid ? d.demandId : null, buyer_name: String(d.buyerName).slice(0, 140),
    crop_name: String(d.cropName || d.crop || 'Crop').slice(0, 140),
    offered_quantity: Number(d.offeredQuantity || d.quantity) || 1, offered_price: Number(d.offeredPrice || d.price) || 1,
    delivery_location: d.deliveryLocation || null, distance_km: Number(d.distanceKm) || 0,
    transport_cost: Number(d.transportCost) || 0, net_earnings: Number(d.netEarnings) || 0, match_score: Number(d.matchScore) || 0
  }).select('*').single()));
}
export async function insertAssessment(a) {
  return must(await supabase.from('risk_assessments').insert({
    crop: a.crop, stage: a.stage, acres: Number(a.acres) || null, risk_score: Math.round(a.riskScore),
    risk_level: a.riskLevel, hazard_scores: a.hazards || {}, weather_source: a.source || null
  }).select('*').single());
}
export async function insertDamageReport(r) {
  return must(await supabase.from('damage_reports').insert({
    crop_label: String(r.cropLabel).slice(0, 140), affected_acres: Math.max(0.1, Number(r.affectedAcres) || 0.1),
    cause: String(r.cause).slice(0, 200), description: r.description || null, photo_url: r.photoUrl || null,
    estimated_loss: Number(r.estimatedLoss) || 0
  }).select('*').single());
}
export async function listDamageReports() {
  return must(await supabase.from('damage_reports').select('*').order('created_at', { ascending: false }).limit(20));
}
export async function insertDiseaseScan(s) {
  return must(await supabase.from('disease_scans').insert({
    crop: s.crop || null, disease_name: s.diseaseName, confidence: Math.round(s.confidence || 0), severity: s.severity || null,
    is_healthy: Boolean(s.isHealthy), symptoms: s.symptoms || null, cause: s.cause || null, treatment: s.treatment || null,
    organic_option: s.organicOption || null, prevention: s.prevention || null, storage_path: s.storagePath || null
  }).select('*').single());
}
export async function listDiseaseScans() {
  const rows = must(await supabase.from('disease_scans').select('*').order('created_at', { ascending: false }).limit(12));
  const urls = await signedUrls(rows.map(r => r.storage_path));
  return rows.map(r => ({ ...r, imageUrl: urls[r.storage_path] || null, when: rel(r.created_at) }));
}

// ---------- shared marketplace & community ----------
export async function loadDemands() {
  return must(await supabase.from('buyer_demands').select('*').order('created_at', { ascending: false })).map(mapDemand);
}
export async function insertDemand(userId, d) {
  return mapDemand(must(await supabase.from('buyer_demands').insert({
    created_by: userId, buyer_name: d.buyerName || 'My Company', buyer_type: d.buyerType || 'Corporate Buyer',
    crop_name: d.cropName, variety: d.variety || null, quality_grade: d.qualityGrade || 'Grade A',
    required_q: Number(d.requiredQuantityQuintals) || 1, price_min: Number(d.priceRangeMin) || 0,
    price_max: Number(d.priceRangeMax) || Number(d.priceRangeMin) || 0, required_by: d.requiredByDate || null,
    delivery_location: d.deliveryLocation || null, max_radius_km: Number(d.maxRadiusKm) || 100,
    organic_preferred: Boolean(d.organicPreferred), payment_terms: d.paymentTerms || null,
    contact_person: d.contactPerson || null, notes: d.notes || null
  }).select('*').single()));
}
export async function loadPools() { return must(await supabase.rpc('get_pools')).map(mapPool); }
export async function joinPool(poolId, quintals) { must(await supabase.rpc('join_pool', { _pool_id: poolId, _quintals: Number(quintals) })); }

export async function loadPosts(userId) {
  const posts = must(await supabase.from('forum_posts').select('*').order('created_at', { ascending: false }).limit(50));
  let liked = new Set();
  if (userId) {
    const likes = must(await supabase.from('post_likes').select('post_id').eq('user_id', userId));
    liked = new Set(likes.map(l => l.post_id));
  }
  return posts.map(p => mapPost(p, liked));
}
export async function insertPost(userId, authorName, p) {
  return mapPost(must(await supabase.from('forum_posts').insert({
    user_id: userId, author_name: authorName, author_badge: 'Farmer', crop_tag: p.cropTag || 'General', title: p.title, body: p.body
  }).select('*').single()));
}
export async function toggleLike(postId) { return must(await supabase.rpc('toggle_post_like', { _post_id: postId })); }

export async function adminStats() { return must(await supabase.rpc('admin_platform_stats')); }

// ---------- recovery plans ----------
export async function insertRecoveryPlan(p) {
  return must(await supabase.from('recovery_plans').insert({
    crop: p.crop, cause: p.cause, stage: p.stageEn, acres: p.acres, damage_pct: p.damagePct,
    verdict: p.verdict, recommended_option: p.recommended, recovery_cost: p.recoveryCost,
    net_gain: p.extraFromRecovery, recovery_days: p.days,
    inputs: { stageIdx: p.stageIdx, price: p.price, yieldQ: p.yieldQ, costPerAcre: p.costPerAcre },
    steps: p.steps.map(s => ({ from: s.from, to: s.to, en: s.en, hi: s.hi, amount: s.amount || 0 }))
  }).select('*').single());
}
export async function listRecoveryPlans() {
  return must(await supabase.from('recovery_plans').select('*').order('created_at', { ascending: false }).limit(10));
}
export async function updateRecoveryPlan(id, patch) {
  return must(await supabase.from('recovery_plans').update(patch).eq('id', id).select('*').single());
}
export async function deleteRecoveryPlan(id) { must(await supabase.from('recovery_plans').delete().eq('id', id)); }

// ---------- smart features (farm_records + threat radar) ----------
export const mapRecord = (r) => ({
  id: r.id, kind: r.kind, crop: r.crop || '', title: r.title || '', date: r.record_date,
  amount: num(r.amount), data: r.data || {}, createdAt: r.created_at
});
export async function listRecords(kind) {
  return must(await supabase.from('farm_records').select('*').eq('kind', kind).order('record_date', { ascending: false }).limit(200)).map(mapRecord);
}
export async function insertRecord(rec) {
  return mapRecord(must(await supabase.from('farm_records').insert({
    kind: rec.kind, crop: rec.crop || null, title: rec.title || null,
    record_date: rec.date || undefined, amount: Number(rec.amount) || 0, data: rec.data || {}
  }).select('*').single()));
}
export async function updateRecord(id, patch) {
  return mapRecord(must(await supabase.from('farm_records').update(patch).eq('id', id).select('*').single()));
}
export async function deleteRecord(id) { must(await supabase.from('farm_records').delete().eq('id', id)); }

export async function insertThreatReport(t) {
  return must(await supabase.from('threat_reports').insert({
    crop: t.crop, threat: t.threat, symptoms: t.symptoms || null, severity: t.severity,
    lat: Number(t.lat), lng: Number(t.lng), consent: true
  }).select('*').single());
}
export async function listMyThreatReports() {
  return must(await supabase.from('threat_reports').select('*').order('created_at', { ascending: false }).limit(50));
}
export async function deleteThreatReport(id) { must(await supabase.from('threat_reports').delete().eq('id', id)); }
export async function loadThreatClusters() { return must(await supabase.rpc('threat_clusters', { _min_reports: 3 })); }
