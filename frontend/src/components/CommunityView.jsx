import React, { useState } from 'react';
import { CommunityInsights } from './insights/PageInsights';
import * as db from '../services/db';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useApp } from '../context/AppContext';
import { FORUM_POSTS, SUCCESS_STORIES } from '../data/mockData';
import { 
  Users, 
  MessageSquare, 
  Headphones, 
  Trophy, 
  Play, 
  Pause, 
  ThumbsUp, 
  Mic,
  Award,
  Sparkles
} from 'lucide-react';

export default function CommunityView() {
  const { lang, t } = useLanguage();
  const { farmerPoints, farmerBadges } = useApp();
  const [activeCommTab, setActiveCommTab] = useState('forum');
  const [playingAudioId, setPlayingAudioId] = useState(null);
  const { toast } = useApp();
  const { userId, currentUser, requireAuth } = useAuth();
  const [posts, setPosts] = useState(FORUM_POSTS);
  React.useEffect(() => { db.loadPosts(userId).then(rows => { if (rows.length) setPosts(rows); }).catch(() => {}); }, [userId]);
  const [showComposer, setShowComposer] = useState(false);
  const [draft, setDraft] = useState({ title: '', body: '', cropTag: '' });

  const submitPost = async (e) => {
    e.preventDefault();
    if (draft.title.trim().length < 3 || draft.body.trim().length < 3) return;
    if (!requireAuth('login')) return;
    try {
      const author = `${currentUser.name}${currentUser.district ? ` (${currentUser.district})` : ''}`;
      const post = await db.insertPost(userId, author, { title: draft.title.trim(), body: draft.body.trim(), cropTag: draft.cropTag.trim() || 'General' });
      setPosts(prev => [post, ...prev]);
    } catch (err) { toast(`Could not post: ${err.message}`, 'error'); return; }
    setDraft({ title: '', body: '', cropTag: '' });
    setShowComposer(false);
    toast('Question posted to Chaupal / सवाल चौपाल में पोस्ट हुआ', 'success');
  };

  const toggleAudio = (id) => {
    if (playingAudioId === id) {
      setPlayingAudioId(null);
    } else {
      setPlayingAudioId(id);
    }
  };

  const handleLike = async (id) => {
    if (!requireAuth('login')) return;
    try {
      const likes = await db.toggleLike(id);
      setPosts(prev => prev.map(p => p.id === id ? { ...p, likes, likedByMe: !p.likedByMe } : p));
    } catch (err) { toast(`Could not like: ${err.message}`, 'error'); }
  };

  return (
    <div className="space-y-6">
      {/* ========================================================
          1. HEADER BANNER
          ======================================================== */}
      <div className="hero-navy-card p-6">
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Users className="w-6 h-6 text-blue-400" />
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                {t.community.title}
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-500 text-slate-950 uppercase tracking-wider">
                Farmer Network & Podcasts
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
              {t.community.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-2.5 px-4 py-2 rounded-xl bg-[#07130e]/90 border border-blue-500/30 text-xs shadow-inner">
            <Trophy className="w-4 h-4 text-amber-400" />
            <span className="text-slate-400">{lang === 'hi' ? 'जिला रैंकिंग:' : 'District Rank:'}</span>
            <strong className="text-white font-extrabold">#2 in Karnal</strong>
          </div>
        </div>
      </div>

      {/* ========================================================
          2. SUB TABS
          ======================================================== */}
      <div className="flex space-x-2 border-b border-slate-800 pb-2 overflow-x-auto text-xs">
        <button
          onClick={() => setActiveCommTab('forum')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-extrabold transition ${
            activeCommTab === 'forum' 
              ? 'bg-blue-600/20 text-white shadow-xs' 
              : 'text-slate-600 hover:bg-[#ebf4ef] hover:text-white'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>{lang === 'hi' ? 'किसान चौपाल संवाद' : 'Kisan Chaupal Q&A'} ({posts.length})</span>
        </button>

        <button
          onClick={() => setActiveCommTab('podcasts')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-extrabold transition ${
            activeCommTab === 'podcasts' 
              ? 'bg-blue-600/20 text-white shadow-xs' 
              : 'text-slate-600 hover:bg-[#ebf4ef] hover:text-white'
          }`}
        >
          <Headphones className="w-4 h-4" />
          <span>{lang === 'hi' ? 'सफलता की कहानियां व पॉडकास्ट' : 'Audio Stories & Podcasts'} ({SUCCESS_STORIES.length})</span>
        </button>

        <button
          onClick={() => setActiveCommTab('leaderboard')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-extrabold transition ${
            activeCommTab === 'leaderboard' 
              ? 'bg-blue-600/20 text-white shadow-xs' 
              : 'text-slate-600 hover:bg-[#ebf4ef] hover:text-white'
          }`}
        >
          <Trophy className="w-4 h-4" />
          <span>{lang === 'hi' ? 'कृषि रत्न लीडरबोर्ड' : 'Krishi Ratna Leaderboard'}</span>
        </button>
      </div>

      {/* ========================================================
          3. TAB 1: FORUM
          ======================================================== */}
      {activeCommTab === 'forum' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-xs text-slate-600 font-bold">Recent Farmer Inquiries:</span>
            <button
              onClick={() => setShowComposer(v => !v)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600/20 hover:bg-[#165641] text-white font-extrabold text-xs transition shadow-xs"
            >
              <Mic className="w-3.5 h-3.5 text-blue-300" />
              <span>{lang === 'hi' ? 'चौपाल में पूछें' : 'Ask Community'}</span>
            </button>
          </div>

          {showComposer && (
            <form onSubmit={submitPost} className="bg-white border border-indigo-200 rounded-2xl p-5 space-y-3 shadow-sm">
              <h4 className="font-extrabold text-sm text-slate-900">Ask the Kisan Chaupal / चौपाल में पूछें</h4>
              <input value={draft.title} onChange={e => setDraft({ ...draft, title: e.target.value })} placeholder="Your question (short title)" className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm" required minLength={3} maxLength={200} />
              <textarea value={draft.body} onChange={e => setDraft({ ...draft, body: e.target.value })} placeholder="Describe your problem in detail…" rows={4} className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm" required minLength={3} maxLength={4000} />
              <div className="flex flex-wrap items-center gap-3">
                <input value={draft.cropTag} onChange={e => setDraft({ ...draft, cropTag: e.target.value })} placeholder="Crop tag (e.g. Wheat)" className="border border-slate-200 rounded-xl px-3 py-2 text-sm flex-1 min-w-[160px]" />
                <button type="button" onClick={() => setShowComposer(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-bold text-slate-600">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-extrabold hover:bg-indigo-700">Post question</button>
              </div>
            </form>
          )}
          <div className="space-y-3.5">
            {posts.map((post) => (
              <div key={post.id} className="surface-card p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="font-extrabold text-xs text-white">{post.author}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 font-bold border border-blue-500/40">
                        {post.authorBadge}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500 font-medium">{post.timeAgo} • Crop Tag: <strong className="text-slate-300">{post.cropTag}</strong></span>
                  </div>
                </div>

                <h4 className="font-extrabold text-xs text-white leading-snug">{post.title}</h4>
                <p className="text-xs text-slate-300 leading-relaxed">{post.body}</p>

                <div className="flex items-center justify-between pt-2.5 border-t border-slate-800 text-xs text-slate-500">
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => handleLike(post.id)}
                      className="flex items-center gap-1 hover:text-blue-300 transition font-bold"
                    >
                      <ThumbsUp className="w-3.5 h-3.5 text-blue-400" />
                      <span>{post.likes} Helpful</span>
                    </button>
                    <span className="font-semibold">{post.replies} Replies</span>
                  </div>

                  {post.hasVoiceNote && (
                    <span className="flex items-center gap-1 text-blue-300 text-[11px] font-extrabold">
                      <Headphones className="w-3.5 h-3.5" /> Voice Note Attached
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================
          4. TAB 2: PODCASTS
          ======================================================== */}
      {activeCommTab === 'podcasts' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SUCCESS_STORIES.map((story) => (
            <div key={story.id} className="surface-elevated p-6 space-y-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded bg-blue-100 text-blue-900">
                    Audio Case Study
                  </span>
                  <span className="text-xs font-mono font-bold text-slate-500">{story.audioDuration}</span>
                </div>

                <h3 className="font-extrabold text-base text-white">{story.title}</h3>
                <p className="text-xs text-blue-300 font-bold mt-0.5">{story.farmerName} • {story.location}</p>
                <p className="text-xs text-slate-300 mt-2 leading-relaxed">{story.summary}</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-900 border border-[#d2e4da] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white truncate max-w-xs">{story.audioTitle}</span>
                  <button
                    onClick={() => toggleAudio(story.id)}
                    className="w-9 h-9 rounded-full bg-blue-600/20 hover:bg-[#165641] text-white flex items-center justify-center transition shadow-sm"
                  >
                    {playingAudioId === story.id ? (
                      <Pause className="w-4 h-4 fill-white" />
                    ) : (
                      <Play className="w-4 h-4 fill-white ml-0.5" />
                    )}
                  </button>
                </div>

                <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className={`h-full bg-emerald-700 rounded-full transition-all duration-300 ${
                      playingAudioId === story.id ? 'w-1/2 animate-pulse' : 'w-0'
                    }`}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-slate-500 font-mono font-semibold">
                  <span>{playingAudioId === story.id ? 'Streaming audio...' : '0:00'}</span>
                  <span>{story.audioDuration}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ========================================================
          5. TAB 3: LEADERBOARD
          ======================================================== */}
      {activeCommTab === 'leaderboard' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <div className="md:col-span-8 surface-card p-6 space-y-4">
            <h3 className="font-extrabold text-sm text-white uppercase tracking-wide">District Climate Resilience Leaderboard</h3>
            <p className="text-xs text-slate-500">Farmers recognized for zero stubble burning, DSR water-saving, and proactive risk action.</p>

            <div className="space-y-2 mt-3">
              {[
                { rank: 1, name: 'Sardar Manjit Singh', village: 'Ludhiana Rural', points: 1450, medal: '🥇 Gold' },
                { rank: 2, name: 'Sardar Ram Singh (You)', village: 'Taraori, Karnal', points: farmerPoints, medal: '🥈 Silver' },
                { rank: 3, name: 'Devendra Patel', village: 'Ujjain, MP', points: 980, medal: '🥉 Bronze' },
                { rank: 4, name: 'Kuldeep Sharma', village: 'Nilokheri, Karnal', points: 840, medal: '' },
              ].map((farmer) => (
                <div
                  key={farmer.rank}
                  className={`p-3.5 rounded-xl border flex items-center justify-between text-xs transition ${
                    farmer.rank === 2
                      ? 'surface-elevated border-2 border-blue-500 text-white font-bold'
                      : 'bg-[#0d2119] border-slate-800 text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-7 text-center font-black font-mono text-slate-400">#{farmer.rank}</span>
                    <div>
                      <span className="font-black text-white">{farmer.name} {farmer.medal}</span>
                      <span className="text-[11px] text-slate-500 block font-normal">{farmer.village}</span>
                    </div>
                  </div>
                  <span className="font-mono font-black text-blue-300 text-sm">{farmer.points} Pts</span>
                </div>
              ))}
            </div>
          </div>

          <div className="md:col-span-4 surface-elevated p-6 space-y-4">
            <h3 className="font-extrabold text-sm text-white uppercase tracking-wide">Your Sustainability Badges</h3>
            <div className="space-y-3">
              {farmerBadges.map((badge, idx) => (
                <div key={idx} className="p-3.5 rounded-xl bg-slate-900 border border-[#d2e4da] text-xs shadow-xs">
                  <h4 className="font-extrabold text-emerald-900">{badge.name}</h4>
                  <p className="text-[11px] text-slate-600 mt-0.5">{badge.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      <CommunityInsights />
    </div>
  );
}
