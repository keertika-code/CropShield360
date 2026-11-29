import React, { useEffect, useState } from 'react';
import { Loader2, KeyRound, RefreshCw, TrendingUp } from 'lucide-react';
import { getLiveMandiPrices } from '@/lib/api';
import { useLanguage } from '../context/LanguageContext';

const COMMODITIES = ['Wheat', 'Paddy(Dhan)(Common)', 'Mustard', 'Bengal Gram(Gram)(Whole)', 'Cotton', 'Tomato'];

/** Live Agmarknet prices (data.gov.in). Shows a setup note until the API key is added. */
export default function LiveMandiPanel() {
  const { lang } = useLanguage();
  const L = (en, hi) => (lang === 'hi' ? hi : en);
  const fetchPrices = getLiveMandiPrices;
  const [commodity, setCommodity] = useState('Wheat');
  const [state, setState] = useState({ loading: true, configured: true, rows: [] });

  const load = async (c = commodity) => {
    setState(s => ({ ...s, loading: true }));
    try { const r = await fetchPrices({ data: { commodity: c } }); setState({ loading: false, ...r }); }
    catch { setState({ loading: false, configured: true, rows: [], error: L('Could not load prices', 'भाव लोड नहीं हुए') }); }
  };
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section className="cs-panel p-5 mb-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h3 className="cs-panel-title"><TrendingUp className="w-4 h-4" /> {L('Live mandi prices (Agmarknet)', 'लाइव मंडी भाव (एगमार्कनेट)')}</h3>
        <div className="flex gap-2">
          <select value={commodity} onChange={e => { setCommodity(e.target.value); load(e.target.value); }} className="cs-input text-sm">
            {COMMODITIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <button type="button" onClick={() => load()} className="cs-btn-ghost" aria-label="Refresh prices"><RefreshCw className="w-4 h-4" /></button>
        </div>
      </div>
      {state.loading ? <div className="py-8 flex justify-center"><Loader2 className="w-6 h-6 animate-spin" /></div>
        : !state.configured ? (
          <div className="cs-alert cs-tone-amber"><KeyRound className="w-4 h-4 shrink-0" />
            <span>{L('Live mandi prices turn on when the data.gov.in API key (DATA_GOV_IN_API_KEY) is added. The mandi board below uses sample prices until then.', 'data.gov.in API key (DATA_GOV_IN_API_KEY) जुड़ते ही लाइव मंडी भाव चालू होंगे। तब तक नीचे नमूना भाव हैं।')}</span></div>
        ) : state.error ? <p className="text-sm text-red-700">{state.error}</p>
        : state.rows.length === 0 ? <p className="text-sm text-slate-500">{L('No arrivals reported today for this crop.', 'आज इस फसल की कोई आवक दर्ज नहीं।')}</p>
        : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-xs uppercase text-slate-500"><th className="py-2">{L('Mandi', 'मंडी')}</th><th>{L('State', 'राज्य')}</th><th>{L('Variety', 'किस्म')}</th><th className="text-right">{L('Min', 'न्यूनतम')}</th><th className="text-right">{L('Modal', 'औसत')}</th><th className="text-right">{L('Max', 'अधिकतम')}</th></tr></thead>
              <tbody>{state.rows.map((r, i) => (
                <tr key={i} className="border-t border-slate-100"><td className="py-2 font-semibold">{r.market}<span className="block text-[11px] text-slate-500 font-normal">{r.district} · {r.date}</span></td><td>{r.state}</td><td>{r.variety}</td><td className="text-right">₹{r.minPrice}</td><td className="text-right font-bold">₹{r.modalPrice}</td><td className="text-right">₹{r.maxPrice}</td></tr>
              ))}</tbody>
            </table>
          </div>
        )}
    </section>
  );
}
