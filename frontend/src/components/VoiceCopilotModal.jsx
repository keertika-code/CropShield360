import React, { useState, useEffect, useRef } from 'react';
import { X, Mic, MicOff, Volume2, VolumeX, Sparkles, Send, Loader2, Lock } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { askKrishiCopilot } from '@/lib/api';

/** Offline / guest fallback answers (no AI call). */
function ruleReply(queryText, lang) {
  const q = queryText.toLowerCase();
  let reply = '';

  if (q.includes('dawai') || q.includes('spray') || q.includes('छिड़काव') || q.includes('दवा')) {
    reply = lang === 'hi'
      ? 'चेतावनी: अभी खेत में दवा छिड़काव बिल्कुल न करें! हवा की गति 38 किमी/घंटा है और अगले 36 घंटे में भारी बारिश का अनुमान है। दवा धुल जाएगी और हवा में उड़कर व्यर्थ होगी।'
      : 'Warning: DO NOT spray pesticides now! Wind speed is 38 km/h and heavy rainfall is forecast within 36 hours. The chemical will wash away or drift.';
  } else if (q.includes('aaj') || q.includes('kya kare') || q.includes('काम') || q.includes('today') || q.includes('weather') || q.includes('मौसम')) {
    reply = lang === 'hi'
      ? `आज आपके खेत के लिए उच्च जोखिम है। तुरंत खेत की मेड़ से जल निकासी नालियां खोलें और अपनी 8.5 एकड़ गेहूं की कटाई को प्राथमिकता दें।`
      : `High weather risk today. Clear field drainage furrows immediately and expedite harvest for your 8.5 acre wheat crop.`;
  } else if (q.includes('bhav') || q.includes('mandi') || q.includes('rate') || q.includes('भाव') || q.includes('मंडी')) {
    reply = lang === 'hi'
      ? 'करनाल मंडी में आज गेहूं का भाव ₹2,310 प्रति क्विंटल है। जबकि आईटीसी (ITC) कंपनी आपको ₹2,360 का सीधा भाव दे रही है। कंपनी को बेचना अधिक फायदेमंद है।'
      : 'Today Wheat price in Karnal Mandi is ₹2,310/Q, whereas ITC corporate demand is offering ₹2,360/Q. Selling to ITC offers higher net margin.';
  } else if (q.includes('yojana') || q.includes('scheme') || q.includes('योजना') || q.includes('pm kisan')) {
    reply = lang === 'hi'
      ? 'प्रधानमंत्री किसान सम्मान निधि में आपको सालाना ₹6,000 मिलते हैं। इसके अलावा SMAM योजना के तहत कृषि यंत्रों पर 40 से 50 प्रतिशत तक सब्सिडी मिल रही है।'
      : 'PM-KISAN provides ₹6,000 annually. Additionally, SMAM offers 40% to 50% subsidy on farm machinery like tractors and laser levelers.';
  } else if (q.includes('recover') || q.includes('nuksan') || q.includes('नुकसान') || q.includes('बचाएं')) {
    reply = lang === 'hi'
      ? 'यदि फसल में 40% से अधिक नुकसान हुआ है, तो और ज्यादा लागत लगाने के बजाय "Recover or Let Go" कैलकुलेटर में तुरंत चारा या बायोमास विकल्प चुनें।'
      : 'If damage exceeds 40%, check the Recover or Let Go calculator. Salvaging immediately for silage or biomass may prevent deeper debt.';
  } else {
    reply = lang === 'hi'
      ? `मैंने आपका सवाल सुना: "${queryText}"। मौसम विश्लेषण के अनुसार अभी अगले 18 घंटे में फसल सुरक्षा और जल निकासी पर ध्यान देना सबसे जरूरी है।`
      : `I noted your question: "${queryText}". As per our climate risk engine, focus on field drainage and harvesting before rainfall begins.`;
  }

return reply;
}


export default function VoiceCopilotModal() {
  const { lang } = useLanguage();
  const { isVoiceModalOpen, setIsVoiceModalOpen, weatherAlert, actionItems, crops, farmLocation } = useApp();
  const { isAuthenticated, currentUser, requireAuth } = useAuth();
  const ask = askKrishiCopilot;
  const L = (en, hi) => (lang === 'hi' ? hi : en);

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [muted, setMuted] = useState(false);
  const listRef = useRef(null);

  const speak = (text) => {
    if (muted || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[*#_`]/g, ''));
    u.lang = /[\u0900-\u097F]/.test(text) ? 'hi-IN' : 'en-IN';
    u.rate = 0.97;
    u.onstart = () => setIsSpeaking(true);
    u.onend = () => setIsSpeaking(false);
    u.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(u);
  };
  const stopSpeaking = () => { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); setIsSpeaking(false); };

  useEffect(() => {
    if (!isVoiceModalOpen) { stopSpeaking(); return; }
    const hello = L('Namaste! I am Krishi Mitra, your CropShield AI copilot. Ask me about weather, sprays, mandi prices, schemes or any crop problem.', 'नमस्ते किसान भाई! मैं कृषि मित्र हूँ, आपका क्रॉपशील्ड AI सहायक। मौसम, दवा छिड़काव, मंडी भाव, योजनाएं या फसल की कोई भी समस्या पूछें।');
    setMessages([{ role: 'assistant', content: hello }]);
  }, [isVoiceModalOpen, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' }); }, [messages, busy]);

  const farmContext = () => [
    `Farmer: ${currentUser.name}, ${currentUser.village || ''} ${currentUser.district || ''} ${currentUser.state || ''}`.trim(),
    `Location: ${farmLocation.name} (${farmLocation.lat}, ${farmLocation.lng})`,
    `Weather now: ${weatherAlert.temperatureC}°C, wind ${weatherAlert.windSpeedKmh} km/h, rain next 36h ${weatherAlert.expectedRainfallMm} mm, humidity ${weatherAlert.humidityPercent}%, risk ${weatherAlert.riskScore}/100 (${weatherAlert.severity}), hazard: ${weatherAlert.hazardType}`,
    `Crops: ${crops.map(c => `${c.name} ${c.variety} ${c.acres} acres, stage ${c.growthStage}, health ${c.healthStatus}`).join('; ')}`,
    `Open tasks: ${actionItems.filter(a => !a.isCompleted).map(a => a.title).slice(0, 5).join('; ')}`
  ].join('\n');

  const send = async (text) => {
    const q = String(text || '').trim();
    if (!q || busy) return;
    setInput('');
    const next = [...messages, { role: 'user', content: q }];
    setMessages(next);
    if (!isAuthenticated) {
      const reply = ruleReply(q, lang) + L('\n\n(Sign in for full AI answers.)', '\n\n(पूरे AI जवाब के लिए लॉगिन करें।)');
      setMessages(m => [...m, { role: 'assistant', content: reply }]); speak(reply); return;
    }
    setBusy(true);
    const res = await ask({ data: { messages: next.filter((m, i) => i > 0 || m.role === 'user'), context: farmContext(), lang } }).catch(err => ({ ok: false, error: err.message }));
    setBusy(false);
    const reply = res.ok ? res.reply : `⚠️ ${res.error}`;
    setMessages(m => [...m, { role: 'assistant', content: reply }]);
    if (res.ok) speak(reply);
  };

  const toggleListening = () => {
    if (isListening) { setIsListening(false); return; }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setMessages(m => [...m, { role: 'assistant', content: L('Voice input is not supported in this browser — please type your question.', 'इस ब्राउज़र में आवाज़ इनपुट नहीं है — कृपया सवाल लिखें।') }]); return; }
    try {
      const rec = new SR();
      rec.lang = lang === 'en' ? 'en-IN' : 'hi-IN';
      rec.interimResults = false; rec.maxAlternatives = 1;
      rec.onstart = () => setIsListening(true);
      rec.onend = () => setIsListening(false);
      rec.onerror = () => setIsListening(false);
      rec.onresult = (ev) => send(ev.results[0][0].transcript);
      stopSpeaking(); rec.start();
    } catch { setIsListening(false); }
  };

  if (!isVoiceModalOpen) return null;
  const chips = lang === 'hi'
    ? ['आज खेत में क्या करूं?', 'क्या अभी दवा छिड़क सकता हूँ?', 'गेहूं का भाव कैसा रहेगा?', 'PM-KISAN की जानकारी']
    : ['What should I do on my farm today?', 'Is it safe to spray now?', 'Should I sell wheat now or store?', 'Which schemes can I use?'];

  return (
    <div className="cs-auth-backdrop" onClick={() => { stopSpeaking(); setIsVoiceModalOpen(false); }} role="dialog" aria-modal="true" aria-label="Krishi Mitra AI copilot">
      <div className="cs-copilot" onClick={e => e.stopPropagation()}>
        <header className="cs-copilot-head">
          <div className={`cs-orb ${isListening ? 'is-listening' : ''} ${isSpeaking || busy ? 'is-speaking' : ''}`}><Sparkles className="w-5 h-5" /></div>
          <div className="min-w-0 flex-1">
            <h3 className="cs-display text-xl">Krishi Mitra AI</h3>
            <p className="text-xs opacity-80 truncate">{isListening ? L('Listening… speak now', 'सुन रहा हूँ… बोलिए') : busy ? L('Thinking…', 'सोच रहा हूँ…') : L('Ask in Hindi, Hinglish or English', 'हिंदी, हिंग्लिश या अंग्रेज़ी में पूछें')}</p>
          </div>
          <button onClick={() => { setMuted(m => !m); stopSpeaking(); }} className="cs-icon-btn" aria-label={muted ? 'Unmute' : 'Mute'}>{muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}</button>
          <button onClick={() => { stopSpeaking(); setIsVoiceModalOpen(false); }} className="cs-icon-btn" aria-label="Close"><X className="w-4 h-4" /></button>
        </header>

        <div ref={listRef} className="cs-copilot-list">
          {messages.map((m, i) => (
            <div key={i} className={`cs-bubble ${m.role === 'user' ? 'is-user' : ''}`}>{m.content}</div>
          ))}
          {busy && <div className="cs-bubble"><Loader2 className="w-4 h-4 animate-spin" /></div>}
        </div>

        <div className="cs-copilot-chips">
          {chips.map(c => <button key={c} onClick={() => send(c)} disabled={busy}>{c}</button>)}
        </div>
        {!isAuthenticated && (
          <button onClick={() => requireAuth('login')} className="cs-note mx-4 mb-2"><Lock className="w-3.5 h-3.5" /> {L('Guest mode uses quick answers. Sign in for full AI.', 'मेहमान मोड में छोटे जवाब। पूरे AI के लिए लॉगिन करें।')}</button>
        )}
        <form onSubmit={e => { e.preventDefault(); send(input); }} className="cs-copilot-input">
          <button type="button" onClick={toggleListening} className={`cs-mic ${isListening ? 'is-on' : ''}`} aria-label="Speak">{isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}</button>
          <input value={input} onChange={e => setInput(e.target.value)} placeholder={L('Type your question…', 'अपना सवाल लिखें…')} maxLength={500} />
          <button type="submit" disabled={busy || !input.trim()} className="cs-send" aria-label="Send"><Send className="w-4 h-4" /></button>
        </form>
      </div>
    </div>
  );
}
