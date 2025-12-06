import React, { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Target, Trophy, Flame, Code, Zap, BookOpen, PlayCircle, Star, User, Lock, ArrowRight, Info } from 'lucide-react';
import { ViewMode } from '../types';

interface DashboardProps {
  setView: (view: ViewMode) => void;
}

const data = [
  { name: 'Mon', solved: 2, hours: 1 },
  { name: 'Tue', solved: 4, hours: 2.5 },
  { name: 'Wed', solved: 3, hours: 2 },
  { name: 'Thu', solved: 8, hours: 4 },
  { name: 'Fri', solved: 5, hours: 3 },
  { name: 'Sat', solved: 10, hours: 6 },
  { name: 'Sun', solved: 7, hours: 4.5 },
];

export const Dashboard: React.FC<DashboardProps> = ({ setView }) => {
  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  return (
    <div className="min-h-screen w-full bg-slate-950 p-6 pt-24 font-sans relative">
      
      {/* Toast Notification */}
      {notification && (
        <div className="fixed top-24 right-6 z-50 bg-slate-900 border border-slate-700 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
            <Info size={20} className="text-indigo-400" />
            <span>{notification}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto space-y-10">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Welcome back, Alex</h1>
            <p className="text-slate-400 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                Your "Data Structures" streak is on fire! 🔥
            </p>
          </div>
          <div className="flex flex-wrap gap-4 w-full md:w-auto">
             <button 
              onClick={() => setView('PROFILE')}
              className="flex-1 md:flex-none px-4 py-3 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white rounded-xl flex items-center justify-center gap-2 border border-slate-800 transition-all font-medium"
            >
              <User size={18} />
              Profile
            </button>
            <button 
              onClick={() => setView('MENTOR')}
              className="flex-1 md:flex-none px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-900/20 transition-all font-semibold group"
            >
              <Zap size={18} className="group-hover:text-yellow-300 transition-colors" />
              AI Mentor Mode
            </button>
            <button 
              onClick={() => setView('PRACTICE')}
              className="flex-1 md:flex-none px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl flex items-center justify-center gap-2 border border-slate-700 transition-all font-semibold"
            >
              <Code size={18} />
              Practice Arena
            </button>
          </div>
        </div>

        {/* Learning Path Progress */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-800/50 rounded-2xl p-8 border border-slate-800 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none group-hover:bg-indigo-500/10 transition-colors duration-1000"></div>
            <div className="relative z-10">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-1">
                            <BookOpen className="text-indigo-400" size={20} /> 
                            Path: Data Structures & Algorithms
                        </h2>
                        <p className="text-slate-400 text-sm">Next up: Binary Search Trees</p>
                    </div>
                    <span className="text-3xl font-bold text-indigo-400">68%</span>
                </div>
                
                <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden mb-8 ring-1 ring-white/5">
                    <div className="h-full bg-gradient-to-r from-indigo-600 to-purple-500 w-[68%] relative">
                        <div className="absolute right-0 top-0 bottom-0 w-1 bg-white/50 shadow-[0_0_10px_white]"></div>
                    </div>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-6 gap-4">
                    {['Arrays', 'Linked Lists', 'Stacks', 'Queues', 'Trees', 'Graphs'].map((topic, i) => {
                        const isCompleted = i < 4;
                        const isCurrent = i === 4;
                        return (
                            <div key={i} className={`flex flex-col items-center gap-3 relative ${isCompleted ? 'text-indigo-400' : isCurrent ? 'text-white' : 'text-slate-600'}`}>
                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border transition-all ${
                                    isCompleted ? 'bg-indigo-500/10 border-indigo-500/30' : 
                                    isCurrent ? 'bg-indigo-600 text-white border-indigo-500 shadow-[0_0_20px_rgba(79,70,229,0.3)] scale-110' : 
                                    'bg-slate-900/50 border-slate-800'
                                }`}>
                                    {isCompleted ? <Star size={18} fill="currentColor" /> : isCurrent ? <PlayCircle size={20} fill="currentColor" /> : <Lock size={16} />}
                                </div>
                                <span className={`text-xs font-medium ${isCurrent ? 'text-indigo-300' : ''}`}>{topic}</span>
                                {isCurrent && <div className="absolute -bottom-6 text-[10px] text-indigo-400 font-mono tracking-widest uppercase animate-bounce">Current</div>}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Questions', value: '142', sub: '+3 this week', icon: Target, color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
            { label: 'Streak', value: '12', sub: 'Personal Best', icon: Flame, color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/20' },
            { label: 'XP', value: '24.5k', sub: 'Level 14', icon: Zap, color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20' },
            { label: 'Rank', value: '#402', sub: 'Top 5%', icon: Trophy, color: 'text-indigo-400', bg: 'bg-indigo-500/10', border: 'border-indigo-500/20' },
          ].map((stat, idx) => (
            <div key={idx} className={`bg-slate-900/50 border ${stat.border} p-5 rounded-2xl flex items-center justify-between hover:bg-slate-900 transition-colors group cursor-default`}>
              <div>
                <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">{stat.label}</p>
                <p className="text-2xl font-bold text-white group-hover:scale-105 transition-transform origin-left">{stat.value}</p>
                <p className="text-xs text-slate-500 mt-1">{stat.sub}</p>
              </div>
              <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
                <stat.icon size={20} />
              </div>
            </div>
          ))}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Charts */}
          <div className="lg:col-span-2 bg-slate-900/50 border border-slate-800 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
                 <h3 className="text-lg font-semibold text-white">Coding Activity</h3>
                 <select className="bg-slate-950 border border-slate-800 text-xs text-slate-400 rounded-lg px-2 py-1 outline-none">
                     <option>This Week</option>
                     <option>Last Month</option>
                 </select>
            </div>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                  <defs>
                    <linearGradient id="colorSolved" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" stroke="#475569" axisLine={false} tickLine={false} dy={10} tick={{fontSize: 12}} />
                  <YAxis stroke="#475569" axisLine={false} tickLine={false} dx={-10} tick={{fontSize: 12}} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px', fontSize: '12px' }}
                    itemStyle={{ color: '#e2e8f0' }}
                    cursor={{ stroke: '#475569', strokeDasharray: '4 4' }}
                  />
                  <Area type="monotone" dataKey="solved" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorSolved)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recommended Tutorials */}
          <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-white">Up Next</h3>
                <button 
                    onClick={() => showNotification("Library coming soon!")} 
                    className="text-xs text-indigo-400 hover:text-indigo-300 font-medium"
                >
                    View Library
                </button>
            </div>
            
            {[
                { title: "Mastering Recursion", time: "15 min", color: "from-pink-500 to-rose-500", level: "Intermediate" },
                { title: "Graph Theory Basics", time: "25 min", color: "from-cyan-500 to-blue-500", level: "Beginner" },
                { title: "Dynamic Programming", time: "40 min", color: "from-violet-500 to-purple-500", level: "Advanced" }
            ].map((tut, i) => (
                <div 
                    key={i} 
                    onClick={() => showNotification(`Starting module: ${tut.title} (Simulated)`)}
                    className="group relative overflow-hidden rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 hover:shadow-xl hover:shadow-indigo-500/10 transition-all cursor-pointer"
                >
                    <div className={`h-1 w-full bg-gradient-to-r ${tut.color}`}></div>
                    <div className="p-4 flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${tut.color} opacity-80 flex items-center justify-center text-white shadow-lg`}>
                            <PlayCircle size={20} fill="currentColor" className="opacity-90" />
                        </div>
                        <div className="flex-1">
                            <h4 className="font-bold text-white text-sm mb-1 group-hover:text-indigo-300 transition-colors">{tut.title}</h4>
                            <div className="flex items-center gap-3 text-[10px] text-slate-500 font-medium uppercase tracking-wide">
                                <span>{tut.time}</span>
                                <span className="w-1 h-1 bg-slate-700 rounded-full"></span>
                                <span>{tut.level}</span>
                            </div>
                        </div>
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity -translate-x-2 group-hover:translate-x-0">
                            <ArrowRight size={16} className="text-slate-400" />
                        </div>
                    </div>
                </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
};