import React from 'react';
import { TeamStats } from '../types';
import { Trophy, Target, BarChart3, Info, TrendingUp, Shield, Home, Users } from 'lucide-react';
import { motion } from 'framer-motion';

interface TeamStatsDisplayProps {
  data: TeamStats;
}

const TeamStatsDisplay: React.FC<TeamStatsDisplayProps> = ({ data }) => {
  const stats = [
    { label: 'Buts / Match', value: data.avgGoals, icon: Trophy, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { label: 'Tirs / Match', value: data.avgShots, icon: Target, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { label: 'Tirs Cadrés / Match', value: data.avgShotsOnTarget, icon: TrendingUp, color: 'text-purple-400', bg: 'bg-purple-500/10' },
    { label: 'Corners / Match', value: data.avgCorners, icon: BarChart3, color: 'text-amber-400', bg: 'bg-amber-500/10' },
  ];

  const MatchCard = ({ match, type }: { match: any, type: 'home' | 'away' | 'h2h' }) => (
    <div className="bg-slate-800/40 rounded-xl border border-slate-700/50 overflow-hidden">
      <div className="p-4 flex items-center justify-between border-b border-slate-700/30">
        <div className="flex flex-col">
          <span className="text-[10px] text-slate-500 font-bold uppercase">{match.date}</span>
          <span className="text-sm font-bold text-slate-200 truncate max-w-[150px]">
            {type === 'h2h' ? `${match.homeTeam} vs ${match.awayTeam}` : `vs ${match.opponent}`}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-lg font-black text-white font-mono">{match.score}</span>
          {match.result && (
            <span className={`w-6 h-6 rounded flex items-center justify-center text-[10px] font-black ${
              match.result === 'W' ? 'bg-emerald-500/20 text-emerald-400' : 
              match.result === 'L' ? 'bg-red-500/20 text-red-400' : 
              'bg-amber-500/20 text-amber-400'
            }`}>
              {match.result}
            </span>
          )}
        </div>
      </div>
      <div className="px-4 py-2 bg-slate-900/30 flex justify-between gap-2">
        <div className="flex flex-col items-center">
          <span className="text-[8px] text-slate-500 font-bold uppercase">Poss.</span>
          <span className="text-[10px] font-black text-slate-300">{match.possession}</span>
        </div>
        <div className="flex flex-col items-center">
          <span className="text-[8px] text-slate-500 font-bold uppercase">Tirs</span>
          <span className="text-[10px] font-black text-slate-300">{match.shots}</span>
        </div>
        <div className="flex flex-col items-center">
          <span className="text-[8px] text-slate-500 font-bold uppercase">Corners</span>
          <span className="text-[10px] font-black text-slate-300">{match.corners}</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Header Card */}
      <div className="bg-brand-card rounded-[2rem] border border-slate-700 p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
          <Shield size={120} className="text-indigo-400" />
        </div>
        
        <div className="relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="px-3 py-1 bg-indigo-500/20 text-indigo-400 text-[10px] font-black uppercase tracking-widest rounded-full border border-indigo-500/30">
                  {data.league}
                </span>
                <span className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">
                  {data.matchesAnalyzed} Matchs Analysés
                </span>
              </div>
              <h2 className="text-4xl md:text-5xl font-black text-white uppercase tracking-tighter leading-none mb-4">
                {data.teamName}
              </h2>
              <div className="flex gap-2">
                {data.recentForm.map((result, i) => (
                  <span 
                    key={i} 
                    className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black shadow-lg ${
                      result === 'W' ? 'bg-emerald-500 text-black' : 
                      result === 'L' ? 'bg-red-500 text-white' : 
                      'bg-amber-500 text-black'
                    }`}
                  >
                    {result}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-brand-card border border-slate-700 p-6 rounded-2xl shadow-xl flex flex-col items-center text-center group hover:border-indigo-500/50 transition-all"
          >
            <div className={`${stat.bg} p-3 rounded-xl mb-4 group-hover:scale-110 transition-transform`}>
              <stat.icon className={stat.color} size={24} />
            </div>
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{stat.label}</span>
            <span className="text-3xl font-black text-white tracking-tighter">{stat.value.toFixed(2)}</span>
          </motion.div>
        ))}
      </div>

      {/* H2H Section */}
      {data.h2hMatches && data.h2hMatches.length > 0 && (
        <div className="bg-brand-card rounded-2xl border border-slate-700 p-6 shadow-2xl">
          <div className="flex items-center gap-3 mb-6">
            <Users className="text-indigo-400" size={20} />
            <h3 className="font-black text-white uppercase tracking-widest text-sm">Confrontations Directes (H2H)</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.h2hMatches.map((match, idx) => (
              <div key={idx}>
                <MatchCard match={match} type="h2h" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Matches Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Home Matches */}
        <div className="bg-brand-card rounded-2xl border border-slate-700 p-6 shadow-2xl">
          <div className="flex items-center gap-3 mb-6">
            <Home className="text-emerald-400" size={20} />
            <h3 className="font-black text-white uppercase tracking-widest text-sm">Derniers Matchs Domicile</h3>
          </div>
          <div className="space-y-4">
            {data.recentHomeMatches.map((match, idx) => (
              <div key={idx}>
                <MatchCard match={match} type="home" />
              </div>
            ))}
          </div>
        </div>

        {/* Away Matches */}
        <div className="bg-brand-card rounded-2xl border border-slate-700 p-6 shadow-2xl">
          <div className="flex items-center gap-3 mb-6">
            <TrendingUp className="text-blue-400" size={20} />
            <h3 className="font-black text-white uppercase tracking-widest text-sm">Derniers Matchs Extérieur</h3>
          </div>
          <div className="space-y-4">
            {data.recentAwayMatches.map((match, idx) => (
              <div key={idx}>
                <MatchCard match={match} type="away" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Description Card */}
      <div className="bg-brand-card rounded-2xl border border-slate-700 p-8 shadow-2xl">
        <div className="flex items-center gap-3 mb-6">
          <Info className="text-indigo-400" size={20} />
          <h3 className="font-black text-white uppercase tracking-widest text-sm">Analyse de Performance</h3>
        </div>
        <p className="text-slate-300 leading-relaxed text-lg italic border-l-4 border-indigo-500 pl-6 py-2 bg-indigo-500/5 rounded-r-2xl">
          "{data.description}"
        </p>
      </div>
    </div>
  );
};

export default TeamStatsDisplay;
