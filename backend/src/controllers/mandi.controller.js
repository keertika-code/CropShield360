import { env } from '../config/env.js';

// GET /api/mandi/prices?commodity=&state= — live Agmarknet prices from data.gov.in
export async function getPrices(req, res) {
  if (!env.DATA_GOV_IN_API_KEY) return res.json({ configured: false, rows: [] });
  const commodity = String(req.query.commodity || '').slice(0, 40);
  const state = String(req.query.state || '').slice(0, 40);

  const url = new URL('https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070');
  url.searchParams.set('api-key', env.DATA_GOV_IN_API_KEY);
  url.searchParams.set('format', 'json');
  url.searchParams.set('limit', '40');
  if (commodity) url.searchParams.set('filters[commodity]', commodity);
  if (state) url.searchParams.set('filters[state.keyword]', state);

  try {
    const r = await fetch(url, { headers: { accept: 'application/json' } });
    if (!r.ok) return res.json({ configured: true, rows: [], error: `Mandi service returned ${r.status}` });
    const json = await r.json();
    const rows = (json.records || []).map((x) => ({
      market: x.market || '', district: x.district || '', state: x.state || '',
      commodity: x.commodity || '', variety: x.variety || '',
      minPrice: Number(x.min_price || 0), maxPrice: Number(x.max_price || 0), modalPrice: Number(x.modal_price || 0),
      date: x.arrival_date || '',
    }));
    res.json({ configured: true, rows });
  } catch (err) {
    console.error('mandi fetch failed', err);
    res.json({ configured: true, rows: [], error: 'Mandi prices are unavailable right now' });
  }
}
