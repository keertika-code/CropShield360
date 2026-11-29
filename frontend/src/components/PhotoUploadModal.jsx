import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { 
  X, 
  UploadCloud, 
  Camera, 
  Image as ImageIcon, 
  MapPin, 
  Sparkles, 
  Check, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';

const PRESET_PHOTOS = [
  {
    title: 'Wheat Leaf Yellow Rust Scout',
    url: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=800&auto=format&fit=crop&q=80',
    category: 'Pest & Disease'
  },
  {
    title: 'Deep Drainage Furrow Runoff Check',
    url: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&auto=format&fit=crop&q=80',
    category: 'Soil & Water'
  },
  {
    title: 'Basmati Stubble Mulch Conservation',
    url: 'https://images.unsplash.com/photo-1592417817098-8f3d69106093?w=800&auto=format&fit=crop&q=80',
    category: 'Soil Health'
  },
  {
    title: 'Canopy Density & Tillering Assessment',
    url: 'https://images.unsplash.com/photo-1586771107445-d3ca888129ff?w=800&auto=format&fit=crop&q=80',
    category: 'Canopy Health'
  }
];

export default function PhotoUploadModal() {
  const { isPhotoUploadModalOpen, setIsPhotoUploadModalOpen, addFarmPhoto, setActiveTab } = useApp();
  const { lang } = useLanguage();

  const [title, setTitle] = useState('');
  const [parcel, setParcel] = useState('Parcel A (Taraori 5.5 Ac)');
  const [category, setCategory] = useState('Canopy Health');
  const [notes, setNotes] = useState('');
  const [imageUrl, setImageUrl] = useState(PRESET_PHOTOS[0].url);
  const [isUploaded, setIsUploaded] = useState(false);

  if (!isPhotoUploadModalOpen) return null;

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setImageUrl(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    addFarmPhoto({
      title: title || (lang === 'hi' ? 'खेत का निरीक्षण फोटो' : 'Field Inspection Photo'),
      parcel,
      category,
      notes: notes || (lang === 'hi' ? 'खेत का नियमित दृश्य निरीक्षण दर्ज किया गया।' : 'Regular field visual inspection logged.'),
      imageUrl,
      diagnosticResult: 'Visual Record Stored (AI Analyzed)'
    });
    setIsUploaded(true);
    setTimeout(() => {
      setIsUploaded(false);
      setIsPhotoUploadModalOpen(false);
      setTitle('');
      setNotes('');
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-xl rounded-3xl bg-slate-900 border border-blue-500/40 p-5 sm:p-6 shadow-2xl text-slate-100 my-8">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-500/20 border border-blue-500/40 flex items-center justify-center text-blue-400">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {lang === 'hi' ? 'खेत व फसल का फोटो अपलोड करें' : 'Upload Field & Crop Photograph'}
              </h3>
              <p className="text-xs text-slate-400">
                {lang === 'hi' 
                  ? 'अपने खेत की ताजा तस्वीरें सहेजें और AI द्वारा निगरानी पाएं' 
                  : 'Document farm parcels, leaf symptoms, and canal soil conditions'}
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsPhotoUploadModalOpen(false)}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isUploaded ? (
          <div className="py-12 text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/50 flex items-center justify-center mx-auto animate-bounce">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h4 className="text-base font-bold text-white">
              {lang === 'hi' ? 'फोटो सफलतापूर्वक सुरक्षित हो गई!' : 'Field Photo Successfully Saved!'}
            </h4>
            <p className="text-xs text-slate-400">
              +35 Krishi Ratna points awarded for continuous field monitoring.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="py-4 space-y-4 text-xs">
            {/* Image Preview & Upload Zone */}
            <div>
              <label className="text-slate-300 font-semibold block mb-1.5">
                {lang === 'hi' ? 'खेत की फोटो (कैमरा या फाइल चुनें):' : 'Select Field Image (Camera or File):'}
              </label>
              
              <div className="relative rounded-2xl overflow-hidden border-2 border-dashed border-blue-500/50 bg-slate-950/60 p-3 flex flex-col sm:flex-row items-center gap-4">
                <div className="w-full sm:w-44 h-32 rounded-xl overflow-hidden border border-slate-700 bg-slate-800 shrink-0 relative group">
                  <img 
                    src={imageUrl} 
                    alt="Preview" 
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-1 right-1 bg-black/70 text-[10px] px-1.5 py-0.5 rounded text-white font-mono">
                    Preview
                  </span>
                </div>

                <div className="flex-1 w-full space-y-2">
                  <label className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs cursor-pointer flex items-center justify-center gap-2 transition shadow">
                    <UploadCloud className="w-4 h-4" />
                    <span>{lang === 'hi' ? 'डिवाइस से फोटो चुनें' : 'Upload from Device / Camera'}</span>
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleFileChange}
                      className="hidden" 
                    />
                  </label>
                  
                  <div>
                    <span className="text-[11px] text-slate-400 block mb-1">
                      {lang === 'hi' ? 'या डेमो फील्ड फोटो चुनें:' : 'Or pick sample field photograph:'}
                    </span>
                    <div className="grid grid-cols-4 gap-1.5">
                      {PRESET_PHOTOS.map((p, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setImageUrl(p.url);
                            setTitle(p.title);
                            setCategory(p.category);
                          }}
                          className={`h-11 rounded-lg overflow-hidden border-2 transition relative ${
                            imageUrl === p.url ? 'border-blue-400 ring-2 ring-emerald-500/30' : 'border-slate-700 opacity-60 hover:opacity-100'
                          }`}
                        >
                          <img src={p.url} alt={p.title} className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Form Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-slate-300 font-semibold block mb-1">
                  {lang === 'hi' ? 'फोटो का शीर्षक / विवरण:' : 'Inspection Title:'}
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Parcel A Wheat Crown Root Check"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">
                  {lang === 'hi' ? 'खेत पार्सल चुनें:' : 'Farm Parcel:'}
                </label>
                <select
                  value={parcel}
                  onChange={(e) => setParcel(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="Parcel A (Taraori 5.5 Ac)">Parcel A — Taraori (5.5 Acres Wheat)</option>
                  <option value="Parcel B (Nilokheri 3.0 Ac)">Parcel B — Nilokheri (3.0 Acres Basmati)</option>
                  <option value="Parcel C (Indri 2.0 Ac)">Parcel C — Indri (2.0 Acres Mustard)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-slate-300 font-semibold block mb-1">
                  {lang === 'hi' ? 'श्रेणी / उद्देश्य:' : 'Category / Focus:'}
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="Canopy Health">Canopy Health & Growth Stage</option>
                  <option value="Pest & Disease">Pest & Leaf Disease Scout</option>
                  <option value="Soil & Water">Soil Moisture & Drainage Furrow</option>
                  <option value="Soil Health">Stubble Mulch & Soil Organic Matter</option>
                  <option value="Machinery">Machinery & Harvest Operation</option>
                </select>
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">
                  {lang === 'hi' ? 'निरीक्षण नोट्स / टिप्पणियां:' : 'Field Observations & Notes:'}
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Moisture adequate, no yellowing, ready for second urea top-dress."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Submit & Scan Actions */}
            <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setIsPhotoUploadModalOpen(false);
                  setActiveTab('disease-scanner');
                }}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-blue-400 font-semibold text-xs transition flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{lang === 'hi' ? 'AI रोग स्कैनर खोलें' : 'Open AI Disease Scanner'}</span>
              </button>

              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-emerald-950/60 transition flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>{lang === 'hi' ? 'खेत रिकॉर्ड में सहेजें' : 'Save to Field Records'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
