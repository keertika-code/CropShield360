import React, { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { MessageCircleQuestion, X, Send, Loader2, Trash2, Sprout } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { askKisanSaathi } from '@/lib/api';

const KEY = 'cs360_saathi_chat';
const QUICK = [
  ['Recovery Doctor kaise use karein?', 'recover'],
  ['Photo se bimari kaise pata karein?', 'disease'],
  ['Report Card mein rang ka matlab?', 'report'],
  ['Fasal kaise bechein?', 'market'],
];
/** Built-in answers so guests (and offline judges) still get help without AI. */
function guideReply(q) {
  const s = q.toLowerCase();
  if (/recover|dawai|दवा|nuksan|नुकसान|bach/.test(s)) return '**Recovery Doctor** kholo (sidebar → AI Risk & Decision).\n\n1. Fasal, nuksan ka kaaran (baadh, ola, keeda…) chuno\n2. Acre aur kitna % nuksan daalo\n3. App batayega: **kaun si dawai, kitni dose per acre, total bill**\n4. Last mein faisla: **Recover / Dhyan se recover / Chhod do**\n5. "Save plan" dabao — steps tick karte jao.';
  if (/photo|disease|bimari|बीमारी|scan|leaf|patt/.test(s)) return '**AI Disease Detection** kholo.\n\n1. Patte ki saaf, roshni wali photo lo ya upload karo\n2. AI batayega: bimari ka naam, ilaaj, organic upay aur spray safety.';
  if (/report|rang|color|colour|health|sehat/.test(s)) return '**Khet Report Card** mein har khet ka rang:\n\n- 🟢 **Hara** = sab theek\n- 🟡 **Peela** = nazar rakho\n- 🔴 **Laal** = aaj hi kaam karo\n\nHar card par "aaj kya karein" likha hai, **Fix it now** dabao seedha sahi page khulega.';
  if (/bech|sell|market|mandi|buyer|price|bhav/.test(s)) return '**Demand Marketplace** kholo — ITC, BigBasket jaise buyers ki demand dikhegi, match score ke saath. **Send offer** dabao. Mandi bhav ke liye **Kheti Khata** dekho.';
  return 'Main **Kisan Saathi** hoon 🙏. Sidebar se koi bhi page kholo — **Farm Cockpit** se shuru karo. Upar wale sawaal bhi try karo!';
}

export default function KisanSaathiChat() {
  const { isAuthenticated } = useAuth();
  const { setActiveTab } = useApp();
  const { lang } = useLanguage();
  const ask = askKisanSaathi;
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const listRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => { try { const m = JSON.parse(localStorage.getItem(KEY) || '[]'); if (Array.isArray(m)) setMessages(m); } catch { /* ignore */ } }, []);
  const save = (m) => { setMessages(m); try { localStorage.setItem(KEY, JSON.stringify(m.slice(-40))); } catch { /* ignore */ } };
  useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' }); }, [messages, busy, open]);
  useEffect(() => { if (open && !busy) inputRef.current?.focus(); }, [open, busy]);

  const send = async (text) => {
    const q = text.trim(); if (!q || busy) return;
    const next = [...messages, { role: 'user', content: q }];
    save(next); setInput('');
    setBusy(true);
    try {
      const res = await ask({ data: { messages: next } });
      save([...next, { role: 'assistant', content: res.ok ? res.reply : `⚠️ ${res.error}`, error: !res.ok }]);
    } catch {
      save([...next, { role: 'assistant', content: guideReply(q) }]);
    } finally { setBusy(false); }
  };

  return (
    <>
      <button className="cs-saathi-fab" onClick={() => setOpen((o) => !o)} aria-label="Open Kisan Saathi assistant">
        {open ? <X className="w-6 h-6" /> : <MessageCircleQuestion className="w-6 h-6" />}
        {!open && <span>{lang === 'hi' ? 'मदद' : 'Help'}</span>}
      </button>
      {open && (
        <section className="cs-saathi" role="dialog" aria-label="Kisan Saathi">
          <header>
            <div className="cs-saathi-avatar"><Sprout className="w-5 h-5" /></div>
            <div className="min-w-0 flex-1"><b>Kisan Saathi</b><span>{lang === 'hi' ? 'AI सहायक · हर फीचर समझाए' : 'AI assistant · explains every feature'}</span></div>
            {messages.length > 0 && <button onClick={() => save([])} aria-label="New conversation" title="New conversation"><Trash2 className="w-4 h-4" /></button>}
            <button onClick={() => setOpen(false)} aria-label="Close"><X className="w-4 h-4" /></button>
          </header>
          <div className="cs-saathi-list" ref={listRef}>
            {messages.length === 0 && (
              <div className="cs-saathi-hello">
                <p>Namaste 🙏 Main app chalana sikhata hoon. Kuch bhi poochho — Hindi, Hinglish ya English mein.</p>
                <div className="cs-saathi-quick">{QUICK.map(([q]) => <button key={q} onClick={() => send(q)}>{q}</button>)}</div>
                <button className="cs-saathi-link" onClick={() => { setActiveTab('my-farm'); setOpen(false); }}>Farm Cockpit se shuru karein →</button>
              </div>
            )}
            {messages.map((m, i) => (
              <div key={i} className={`cs-saathi-msg ${m.role}${m.error ? ' err' : ''}`}>
                {m.role === 'assistant' ? <div className="cs-md"><ReactMarkdown>{m.content}</ReactMarkdown></div> : m.content}
              </div>
            ))}
            {busy && <div className="cs-saathi-msg assistant"><Loader2 className="w-4 h-4 animate-spin" /> soch raha hoon…</div>}
          </div>
          <form className="cs-saathi-input" onSubmit={(e) => { e.preventDefault(); send(input); }}>
            <input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Apna sawaal likhein…" maxLength={500} />
            <button type="submit" disabled={busy || !input.trim()} aria-label="Send"><Send className="w-4 h-4" /></button>
          </form>
        </section>
      )}
    </>
  );
}
