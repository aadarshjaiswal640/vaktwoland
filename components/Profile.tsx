import React, { useState, useEffect, useRef } from 'react';
import { User, Shield, Target, Zap, Mic, MicOff, Save, ArrowLeft, TrendingUp, Check, Info } from 'lucide-react';
import { GeminiLiveService } from '../services/geminiService';
import { UserProfile, ToolContext } from '../types';

interface ProfileProps {
  onBack: () => void;
}

// In a real app, this would be fetched from a database (Supabase/Firebase)
const MOCK_PROFILE: UserProfile = {
  name: "Alex Dev",
  role: "Junior Frontend Engineer",
  bio: "Passionate about building intuitive user interfaces. Currently focusing on mastering React and data structures.",
  goals: ["Become a Senior Developer", "Master System Design", "Contribute to Open Source"],
  skills: ["React", "TypeScript", "Tailwind CSS", "Node.js"],
  swot: {
    strengths: ["Frontend Architecture", "UI/UX Design", "Quick Learner"],
    weaknesses: ["System Design", "Backend Optimization", "Public Speaking"],
    opportunities: ["Lead a small team", "Speak at a meetup", "Learn Rust"],
    threats: ["Burnout", "Rapidly changing tech stack"]
  }
};

export const Profile: React.FC<ProfileProps> = ({ onBack }) => {
  const [profile, setProfile] = useState<UserProfile>(MOCK_PROFILE);
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [volume, setVolume] = useState(0);
  const [notification, setNotification] = useState<{msg: string, type: 'success' | 'info'} | null>(null);
  const serviceRef = useRef<GeminiLiveService | null>(null);

  useEffect(() => {
    const toolHandlers: ToolContext = {
      // Stubs for visualizer tools not used in Profile view
      updateMindmap: () => {},
      updateFlowchart: () => {},
      updateWhiteboard: () => {},
      writeCode: () => {},
      setActiveLine: () => {},
      moveCursor: () => {},
      showTopicInfo: () => {},
      changeProblem: async () => {},
      highlightSection: () => {},
      
      // Profile Builder Tool
      updateProfile: (data) => {
        setProfile(prev => ({
          ...prev,
          ...data,
          swot: { ...prev.swot, ...data.swot } // Merge deep objects
        }));
        showNotification("Profile updated by AI Architect", 'info');
      }
    };

    serviceRef.current = new GeminiLiveService(toolHandlers, (v) => setVolume(v));
    return () => { serviceRef.current?.disconnect(); };
  }, []);

  const showNotification = (msg: string, type: 'success' | 'info' = 'success') => {
      setNotification({ msg, type });
      setTimeout(() => setNotification(null), 3000);
  };

  const handleSave = () => {
      // In a real app, this would POST to an API
      showNotification("Profile changes saved successfully!");
  };

  const toggleVoiceBuilder = async () => {
    if (isVoiceActive) {
      await serviceRef.current?.disconnect();
      setIsVoiceActive(false);
    } else {
      try {
        await serviceRef.current?.connect(
          "You are the 'DevPath Profile Architect'. Your goal is to interview the user to build their career profile. " +
          "1. Ask about their current role, goals, and skills. " +
          "2. Analyze their answers to construct a SWOT analysis (Strengths, Weaknesses, Opportunities, Threats). " +
          "3. Use the `update_profile` tool to update the UI whenever you get new information. " +
          "4. Be professional but encouraging. Start by asking 'Tell me a bit about your current coding journey.'",
          'PROFILE'
        );
        setIsVoiceActive(true);
      } catch (e) {
        console.error(e);
        showNotification("Failed to connect to AI Service. Check API Key.", 'info');
      }
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#020617] p-6 pt-24 font-sans text-slate-200 relative">
      
      {/* Toast Notification */}
      {notification && (
        <div className={`fixed top-24 right-6 z-50 border px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2 ${notification.type === 'success' ? 'bg-slate-900 border-emerald-500/50 text-white' : 'bg-slate-900 border-indigo-500/50 text-white'}`}>
            {notification.type === 'success' ? <Check size={20} className="text-emerald-400" /> : <Info size={20} className="text-indigo-400" />}
            <span>{notification.msg}</span>
        </div>
      )}

      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex items-center justify-between">
          <button onClick={onBack} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors group">
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" /> Back to Dashboard
          </button>
          
          <div className="flex items-center gap-4">
             {isVoiceActive && (
                <div className="flex gap-1 items-center h-4 bg-slate-900 px-3 py-2 rounded-full border border-indigo-500/30">
                    <div className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider mr-2">Live</div>
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className="w-1 bg-indigo-500 rounded-full transition-all" style={{ height: `${Math.max(20, volume * 100 * (Math.random() + 0.5))}%` }} />
                    ))}
                </div>
             )}
             <button 
               onClick={toggleVoiceBuilder}
               className={`px-5 py-2.5 rounded-xl flex items-center gap-2 font-semibold transition-all shadow-lg ${isVoiceActive ? 'bg-red-500/10 text-red-500 border border-red-500/50 animate-pulse' : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-500 hover:to-purple-500 hover:shadow-indigo-500/25'}`}
             >
               {isVoiceActive ? <><MicOff size={18} /> End Session</> : <><Mic size={18} /> AI Profile Architect</>}
             </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Identity Card */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 lg:col-span-1 h-fit backdrop-blur-sm">
             <div className="flex flex-col items-center text-center mb-8">
                <div className="w-32 h-32 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 p-1 mb-4 shadow-[0_0_30px_rgba(79,70,229,0.3)]">
                   <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center">
                      <User size={64} className="text-slate-400" />
                   </div>
                </div>
                <h2 className="text-2xl font-bold text-white">{profile.name}</h2>
                <p className="text-indigo-400 font-medium">{profile.role}</p>
                <div className="w-full h-px bg-slate-800 my-4"></div>
                <p className="text-slate-400 text-sm leading-relaxed">{profile.bio}</p>
             </div>

             <div className="space-y-4">
                <div className="bg-slate-950/50 rounded-xl p-4 border border-slate-800">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2"><Zap size={12} /> Core Skills</h3>
                    <div className="flex flex-wrap gap-2">
                        {profile.skills.map((skill, i) => (
                            <span key={i} className="px-3 py-1 bg-indigo-500/10 text-indigo-300 rounded-lg text-xs font-medium border border-indigo-500/20 hover:bg-indigo-500/20 transition-colors cursor-default">{skill}</span>
                        ))}
                    </div>
                </div>

                <div className="bg-slate-950/50 rounded-xl p-4 border border-slate-800">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2"><Target size={12} /> Career Goals</h3>
                    <ul className="space-y-2">
                        {profile.goals.map((goal, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0"></div>
                                {goal}
                            </li>
                        ))}
                    </ul>
                </div>
             </div>
          </div>

          {/* Right Column: Strategic Analysis (SWOT) */}
          <div className="lg:col-span-2 space-y-6">
             <div className="flex items-center gap-4 mb-2 p-4 bg-slate-900/50 rounded-xl border border-slate-800">
                 <div className="p-3 bg-indigo-500/10 rounded-lg text-indigo-400 border border-indigo-500/20"><TrendingUp size={24} /></div>
                 <div>
                     <h2 className="text-xl font-bold text-white">Strategic Career Analysis</h2>
                     <p className="text-slate-400 text-sm">Real-time SWOT analysis generated by your AI Architect session.</p>
                 </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 {/* Strengths */}
                 <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 hover:border-emerald-500/30 transition-colors group">
                     <h3 className="flex items-center gap-2 text-emerald-400 font-bold mb-4 uppercase tracking-wider text-sm">
                         <Shield size={16} /> Strengths
                     </h3>
                     <ul className="space-y-2">
                         {profile.swot.strengths.map((item, i) => (
                             <li key={i} className="flex gap-2 text-sm text-slate-300 group-hover:text-white transition-colors"><div className="w-1.5 h-1.5 bg-emerald-500 rounded-full mt-1.5"></div>{item}</li>
                         ))}
                     </ul>
                 </div>

                 {/* Weaknesses */}
                 <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 hover:border-red-500/30 transition-colors group">
                     <h3 className="flex items-center gap-2 text-red-400 font-bold mb-4 uppercase tracking-wider text-sm">
                         <TrendingUp size={16} className="rotate-180" /> Weaknesses
                     </h3>
                     <ul className="space-y-2">
                         {profile.swot.weaknesses.map((item, i) => (
                             <li key={i} className="flex gap-2 text-sm text-slate-300 group-hover:text-white transition-colors"><div className="w-1.5 h-1.5 bg-red-500 rounded-full mt-1.5"></div>{item}</li>
                         ))}
                     </ul>
                 </div>

                 {/* Opportunities */}
                 <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 hover:border-blue-500/30 transition-colors group">
                     <h3 className="flex items-center gap-2 text-blue-400 font-bold mb-4 uppercase tracking-wider text-sm">
                         <Zap size={16} /> Opportunities
                     </h3>
                     <ul className="space-y-2">
                         {profile.swot.opportunities.map((item, i) => (
                             <li key={i} className="flex gap-2 text-sm text-slate-300 group-hover:text-white transition-colors"><div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5"></div>{item}</li>
                         ))}
                     </ul>
                 </div>

                 {/* Threats */}
                 <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 hover:border-orange-500/30 transition-colors group">
                     <h3 className="flex items-center gap-2 text-orange-400 font-bold mb-4 uppercase tracking-wider text-sm">
                         <Shield size={16} className="text-orange-400" /> Threats
                     </h3>
                     <ul className="space-y-2">
                         {profile.swot.threats.map((item, i) => (
                             <li key={i} className="flex gap-2 text-sm text-slate-300 group-hover:text-white transition-colors"><div className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-1.5"></div>{item}</li>
                         ))}
                     </ul>
                 </div>
             </div>

             <div className="bg-gradient-to-r from-slate-900 to-slate-800 border border-slate-700 rounded-xl p-6 mt-8 flex items-center justify-between shadow-lg">
                 <div>
                     <h3 className="text-lg font-bold text-white mb-1">Satisfied with the analysis?</h3>
                     <p className="text-slate-400 text-sm">Save this profile to personalize your future practice sessions.</p>
                 </div>
                 <button 
                   onClick={handleSave}
                   className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-bold transition-all shadow-lg shadow-emerald-900/20 flex items-center gap-2 active:scale-95"
                 >
                     <Save size={18} /> Save Profile
                 </button>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
};