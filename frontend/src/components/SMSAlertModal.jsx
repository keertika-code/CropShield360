import React, { useState } from 'react';
import { sendSmsAlert } from '@/lib/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useApp } from '../context/AppContext';
import { X, MessageSquare, Send, CheckCircle2, ShieldAlert, Smartphone } from 'lucide-react';

export default function SMSAlertModal() {
  const { lang } = useLanguage();
  const { isSmsModalOpen, setIsSmsModalOpen, weatherAlert } = useApp();
  const [phoneNumber, setPhoneNumber] = useState('+91 98123 45678');
  const [smsType, setSmsType] = useState('weather');
  const [sentSuccess, setSentSuccess] = useState(false);
  const [sendNote, setSendNote] = useState('');
  const sendSms = sendSmsAlert;
  const { isAuthenticated } = useAuth();

  if (!isSmsModalOpen) return null;

  const messages = {
    weather: lang === 'hi' 
      ? `[क्रॉपशील्ड 360 अलर्ट] चेतावनी: करनाल में अगले 36 घंटों में भारी बारिश (58 मिमी) व 38 किमी/घंटे तेज हवा का अनुमान। खेत की जल निकासी खोलें व कीटनाशक छिड़काव रोकें। टोल-फ्री 1800-180-1551`
      : `[CropShield 360 Alert] WARNING: Heavy rain (58mm) & 38 km/h wind in Karnal in next 36h. Clear field drainage furrows and HOLD pesticide sprays. Toll-free 1800-180-1551.`,
    demand: lang === 'hi'
      ? `[क्रॉपशील्ड 360 मैच] आईटीसी एग्री को 500 क्विंटल गेहूं @ ₹2,360/क्विंटल की तुरंत आवश्यकता है। आपके खेत से 42 किमी। पुष्टि हेतु YES लिखकर भेजें।`
      : `[CropShield 360 Match] ITC Agri needs 500Q Wheat @ Rs 2,360/Q. 42 km from your farm. Reply YES to confirm 420Q delivery schedule.`,
    offer: lang === 'hi'
      ? `[क्रॉपशील्ड 360] पतंजलि फूड्स ने सामूहिक बिक्री दर ₹2,340/क्विंटल स्वीकृत की। अनुबंध संख्या #CS360-8841 उत्पन्न हो गया है।`
      : `[CropShield 360 Offer] Patanjali Foods accepted your collective selling rate of Rs 2,340/Q. Contract Ref #CS360-8841 generated.`
  };

  const handleSend = async (e) => {
    e.preventDefault();
    let note = lang === 'hi' ? 'डेमो: SMS प्रदाता की key जुड़ने पर असली SMS जाएगा।' : 'Demo send — real SMS goes out once the SMS provider key is added.';
    if (isAuthenticated) {
      try {
        const r = await sendSms({ data: { phone: phoneNumber, message: messages[smsType] } });
        if (r.sent) note = lang === 'hi' ? 'असली SMS भेज दिया गया।' : 'Real SMS sent to this number.';
        else if (r.configured) note = r.error || note;
      } catch { /* keep demo note */ }
    }
    setSendNote(note);
    setSentSuccess(true);
    setTimeout(() => {
      setSentSuccess(false);
      setIsSmsModalOpen(false);
    }, 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="relative w-full max-w-md bg-[#0d2119] rounded-3xl border border-slate-800 p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-950/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {lang === 'hi' ? 'ग्रामीण एसएमएस फॉलबैक सेवा' : 'Rural SMS Fallback Dispatcher'}
              </h3>
              <p className="text-[11px] text-slate-500">
                {lang === 'hi' ? 'बिना इंटरनेट के 2G जीएसएम संदेश' : '2G GSM Gateway for zero-connectivity zones'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsSmsModalOpen(false)}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-300 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-slate-600 my-3 leading-relaxed">
          {lang === 'hi'
            ? 'जिन ग्रामीण क्षेत्रों में 4G/5G इंटरनेट नहीं है, वहां क्रॉपशील्ड 360 महत्वपूर्ण चेतावनियां सीधे 2G एसएमएस गेटवे द्वारा किसान के फोन पर भेजता है।'
            : 'For regions with zero internet or 2G GSM connectivity, CropShield 360 routes critical alerts through telecom carrier SMS gateways.'}
        </p>

        {/* GSM Simulated Handset Preview */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-800 text-xs space-y-2 mb-4">
          <div className="flex items-center justify-between text-[11px] text-slate-500 border-b border-slate-800 pb-1 font-mono">
            <span>SENDER: VM-CRPSHD</span>
            <span className="font-semibold text-blue-400">2G SMS GATEWAY</span>
          </div>
          <div className="p-3 rounded-xl bg-[#0d2119] border border-slate-800 text-slate-200 font-mono text-[11px] leading-relaxed shadow-xs">
            {messages[smsType]}
          </div>
        </div>

        <form onSubmit={handleSend} className="space-y-3 text-xs">
          <div>
            <label className="text-slate-300 font-semibold block mb-1">
              {lang === 'hi' ? 'अलर्ट संदेश प्रकार:' : 'Select Alert Template:'}
            </label>
            <select
              value={smsType}
              onChange={(e) => setSmsType(e.target.value)}
              className="w-full bg-[#0d2119] border border-slate-800 rounded-xl px-3 py-2 text-white font-medium focus:outline-none focus:border-emerald-600"
            >
              <option value="weather">🚨 {lang === 'hi' ? 'मौसम जोखिम एवं सुरक्षा चेतावनी' : 'Critical Climate Hazard Warning'}</option>
              <option value="demand">🏭 {lang === 'hi' ? 'सीधी कॉर्पोरेट खरीद मांग' : 'Direct Corporate Demand Matched'}</option>
              <option value="offer">📄 {lang === 'hi' ? 'डिजिटल कानूनी अनुबंध स्वीकृत' : 'Negotiation Contract Accepted'}</option>
            </select>
          </div>

          <div>
            <label className="text-slate-300 font-semibold block mb-1">
              {lang === 'hi' ? 'किसान का मोबाइल नंबर:' : 'Farmer Mobile Number:'}
            </label>
            <input
              type="text"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="w-full bg-[#0d2119] border border-slate-800 rounded-xl px-3 py-2 text-white font-mono font-medium focus:outline-none focus:border-emerald-600"
            />
          </div>

          {sentSuccess ? (
            <div className="p-3 rounded-xl bg-blue-950/20 border border-blue-500/40 text-blue-300 font-bold flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-400" />
              <span>{sendNote}</span>
            </div>
          ) : (
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsSmsModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-300 font-semibold transition"
              >
                {lang === 'hi' ? 'रद्द करें' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-blue-600/20 hover:bg-[#1b7a54] text-white font-bold flex items-center gap-1.5 transition shadow-xs"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{lang === 'hi' ? 'टेस्ट एसएमएस भेजें' : 'Send Test SMS'}</span>
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
