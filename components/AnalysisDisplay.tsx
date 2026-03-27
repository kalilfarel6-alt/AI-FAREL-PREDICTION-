
import React from 'react';
import { AnalysisData, MatchStat, ComparisonRow, H2HMatch, TeamSummary, TeamDetailedProbs } from '../types';
import { useLiveMatchData } from '../hooks/useLiveMatchData';
import { 
  Trophy, TrendingUp, Target, Flag, 
  Activity, Users, LineChart as IconLineChart,
  ShieldCheck, Zap, Goal, History, Calendar,
  ArrowUpRight, Sparkles, Flame, Ban, CheckCircle2, XCircle, AlertTriangle, Crosshair, Timer,
  RefreshCw, Radio, BarChart2, Clock
} from 'lucide-react';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell, LineChart, Line, CartesianGrid, Legend, YAxis } from 'recharts';

interface AnalysisDisplayProps {
  data: AnalysisData;
}

const FormBadge: React.FC<{ result: string }> = ({ result }) => {
  const res = result.toUpperCase().charAt(0);
  const color = res === 'V' || res === 'W' ? 'bg-green-600' : (res === 'N' || res === 'D' ? 'bg-slate-500' : 'bg-red-600');
  const label = res === 'V' || res === 'W' ? 'V' : (res === 'N' || res === 'D' ? 'N' : 'D');
  
  return (
    <span className={`${color} text-white w-8 h-8 flex items-center justify-center rounded-full text-sm font-bold shadow-sm border border-white/10`} title={result}>
      {label}
    </span>
  );
};

const LiveScoreBoard: React.FC<{ teamA: string, teamB: string }> = ({ teamA, teamB }) => {
    const matchQuery = `${teamA} vs ${teamB}`;
    const { homeScore, awayScore, minute, status, homeStats, awayStats, loading, refresh } = useLiveMatchData(matchQuery, true);

    return (
        <div className="flex flex-col items-center justify-center space-y-4 animate-fade-in w-full">
            <div className="flex items-center gap-3">
                <div className={`flex items-center gap-2 px-3 py-1 rounded-full border ${status === 'LIVE' ? 'bg-red-600/20 text-red-500 border-red-500/30 animate-pulse' : 'bg-slate-700 text-slate-300 border-slate-600'}`}>
                    {status === 'LIVE' && <div className="w-2 h-2 bg-red-500 rounded-full"></div>}
                    <span className="text-[12px] font-black uppercase tracking-widest">
                        {status === 'LIVE' ? 'EN DIRECT' : status === 'FINISHED' ? 'TERMINÉ' : 'À VENIR'}
                    </span>
                </div>
                <button 
                    onClick={refresh}
                    disabled={loading}
                    className="p-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-400 hover:text-white hover:bg-slate-700 transition-all active:rotate-180 duration-500"
                    title="Actualiser le score"
                >
                    <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                </button>
            </div>
            
            <div className="flex items-baseline gap-4 text-4xl md:text-7xl font-black italic text-white drop-shadow-[0_0_25px_rgba(255,255,255,0.3)]">
                <span>{homeScore}</span>
                <span className="text-slate-500 text-3xl md:text-5xl">-</span>
                <span>{awayScore}</span>
            </div>
            
            <div className="flex items-center gap-2 text-emerald-400 font-mono text-xl font-bold bg-slate-900/60 px-4 py-1 rounded-lg border border-slate-700">
                <Timer size={20} className={status === 'LIVE' ? "animate-spin-slow" : ""} />
                <span>{minute}'</span>
            </div>

            {(homeStats && awayStats) && (
                <div className="grid grid-cols-3 gap-x-8 gap-y-2 text-xs font-bold text-slate-300 mt-4 bg-slate-900/40 p-4 rounded-xl border border-white/5 w-full max-w-sm">
                    <div className="text-right text-blue-400">{homeStats.possession}%</div>
                    <div className="text-center text-slate-500 uppercase tracking-wider">Possession</div>
                    <div className="text-left text-red-400">{awayStats.possession}%</div>

                    <div className="text-right text-blue-400">{homeStats.shots} ({homeStats.shotsOnTarget})</div>
                    <div className="text-center text-slate-500 uppercase tracking-wider">Tirs (Cadrés)</div>
                    <div className="text-left text-red-400">{awayStats.shots} ({awayStats.shotsOnTarget})</div>

                    <div className="text-right text-blue-400">{homeStats.corners}</div>
                    <div className="text-center text-slate-500 uppercase tracking-wider">Corners</div>
                    <div className="text-left text-red-400">{awayStats.corners}</div>
                    
                    <div className="text-right text-yellow-500">{homeStats.yellowCards}</div>
                    <div className="text-center text-slate-500 uppercase tracking-wider">Cartons J.</div>
                    <div className="text-left text-yellow-500">{awayStats.yellowCards}</div>
                </div>
            )}
            
            {loading && <div className="text-[10px] text-slate-500 animate-pulse">Mise à jour...</div>}
        </div>
    );
};

const CircularProgress: React.FC<{ value: number, color: string, size?: number, strokeWidth?: number }> = ({ value, color, size = 60, strokeWidth = 5 }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90 w-full h-full">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="transparent"
          className="text-slate-800"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <span className="absolute text-[11px] font-black text-white">{value}%</span>
    </div>
  );
};

const MarketProbabilitiesChart: React.FC<{ probsA: TeamDetailedProbs, probsB: TeamDetailedProbs, teamA: string, teamB: string }> = ({ probsA, probsB, teamA, teamB }) => {
  const markets = [
    { key: 'corners', label: 'Corners', icon: <Flag size={14} /> },
    { key: 'shots', label: 'Tirs', icon: <Target size={14} /> },
    { key: 'sot', label: 'Cadrés', icon: <Crosshair size={14} /> },
    { key: 'goals', label: 'Buts', icon: <Goal size={14} /> },
  ];

  return (
    <div className="bg-slate-900/50 rounded-2xl p-6 border border-white/5 mb-8 shadow-xl">
      <h4 className="text-center text-slate-400 font-black uppercase text-xs tracking-[0.2em] mb-8">Probabilités Détaillées des Marchés</h4>
      <div className="space-y-8">
        {markets.map(m => {
          const probA = (probsA as any)[m.key]?.probability || 0;
          const probB = (probsB as any)[m.key]?.probability || 0;
          const labelA = (probsA as any)[m.key]?.label || '';
          const labelB = (probsB as any)[m.key]?.label || '';

          return (
            <div key={m.key} className="flex flex-col gap-3">
              <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <span className="text-blue-400 w-1/3 text-left truncate" title={labelA}>{labelA}</span>
                <span className="text-white flex items-center gap-1 w-1/3 justify-center">{m.icon} {m.label}</span>
                <span className="text-red-400 w-1/3 text-right truncate" title={labelB}>{labelB}</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex-1 flex justify-end items-center gap-3">
                  <span className="text-sm font-black text-blue-400">{probA}%</span>
                  <div className="h-2.5 bg-slate-800 rounded-full w-full max-w-[250px] flex justify-end overflow-hidden">
                    <div className="h-full bg-blue-500 rounded-full transition-all duration-1000" style={{ width: `${probA}%` }}></div>
                  </div>
                </div>
                <div className="flex-1 flex justify-start items-center gap-3">
                  <div className="h-2.5 bg-slate-800 rounded-full w-full max-w-[250px] overflow-hidden">
                    <div className="h-full bg-red-500 rounded-full transition-all duration-1000" style={{ width: `${probB}%` }}></div>
                  </div>
                  <span className="text-sm font-black text-red-400">{probB}%</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const ProbabilityLucarne: React.FC<{ probs: TeamDetailedProbs, side: 'A' | 'B', teamName: string }> = ({ probs, side, teamName }) => {
  const accentText = side === 'A' ? 'text-blue-400' : 'text-red-400';
  const borderColor = side === 'A' ? 'border-blue-500/30' : 'border-red-500/30';
  const bgColor = side === 'A' ? 'bg-blue-900/10' : 'bg-red-900/10';
  const progressColor = side === 'A' ? '#60a5fa' : '#f87171';

  const items = [
    { type: 'CORNERS', prop: probs.corners.label, val: probs.corners.probability, icon: <Flag size={18} /> },
    { type: 'TIRS', prop: probs.shots.label, val: probs.shots.probability, icon: <Target size={18} /> },
    { type: 'CADRÉS', prop: probs.sot.label, val: probs.sot.probability, icon: <Crosshair size={18} /> },
    { type: 'BUTS', prop: probs.goals.label, val: probs.goals.probability, icon: <Goal size={18} /> },
    { type: 'POSS.', prop: probs.possession?.label || '50%', val: probs.possession?.probability || 50, icon: <Activity size={18} /> },
    { type: 'FAUTES', prop: probs.fouls?.label || 'Over 10.5', val: probs.fouls?.probability || 50, icon: <Ban size={18} /> },
    { type: 'CARTONS', prop: probs.cards?.label || 'Over 3.5', val: probs.cards?.probability || 50, icon: <AlertTriangle size={18} /> },
  ];

  return (
    <div className={`flex-1 rounded-[1.5rem] md:rounded-[2rem] p-4 md:p-8 border ${borderColor} ${bgColor} backdrop-blur-md shadow-2xl flex flex-col h-full`}>
      <div className="flex items-center gap-4 mb-6 md:mb-8 border-b border-white/10 pb-4">
         <Sparkles size={20} className={accentText} />
         <h4 className={`text-sm md:text-base font-black uppercase tracking-widest ${accentText}`}>Lucarne : {teamName}</h4>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
        {items.map((item, i) => {
          const isHighProb = item.val >= 80 && ['CORNERS', 'TIRS', 'BUTS'].includes(item.type);
          return (
          <div key={i} className={`bg-slate-900/60 p-4 rounded-[1.5rem] border ${isHighProb ? 'border-orange-500/50 shadow-[0_0_15px_rgba(249,115,22,0.2)]' : 'border-white/5'} relative overflow-hidden flex items-center justify-between group hover:border-white/20 transition-all shadow-lg`}>
            {isHighProb && <div className="absolute top-0 right-0 bg-orange-500 text-white text-[8px] font-black px-1.5 py-0.5 rounded-bl-lg uppercase tracking-widest">🔥 &gt;80%</div>}
            <div className="flex flex-col gap-2 flex-1 mr-2">
               <div className={`p-2 w-fit rounded-lg ${side === 'A' ? 'bg-blue-500/10 text-blue-400' : 'bg-red-500/10 text-red-400'}`}>
                  {item.icon}
               </div>
               <div>
                   <div className="text-[9px] text-slate-500 font-black uppercase tracking-widest">{item.type}</div>
                   <div className="text-xs font-black text-white leading-tight uppercase tracking-tight mt-0.5">{item.prop}</div>
               </div>
            </div>
            <CircularProgress value={item.val} color={isHighProb ? '#f97316' : progressColor} size={55} strokeWidth={5} />
          </div>
        )})}
      </div>
    </div>
  );
};

const TeamStatsAverages: React.FC<{ matches: MatchStat[], teamName: string, side: 'A' | 'B' }> = ({ matches, teamName, side }) => {
  const avgs = React.useMemo(() => {
    if (!matches || matches.length === 0) return null;
    const totals = matches.reduce((acc, m) => ({
      possession: acc.possession + (Number(m.possession) || 0),
      corners: acc.corners + (Number(m.corners) || 0),
      shots: acc.shots + (Number(m.shots) || 0),
      shotsOnTarget: acc.shotsOnTarget + (Number(m.shotsOnTarget) || 0),
      goalsFor: acc.goalsFor + (Number(m.goalsFor) || 0),
      goalsAgainst: acc.goalsAgainst + (Number(m.goalsAgainst) || 0),
      xg: acc.xg + (Number(m.xg) || 0)
    }), { possession: 0, corners: 0, shots: 0, shotsOnTarget: 0, goalsFor: 0, goalsAgainst: 0, xg: 0 });

    const n = matches.length;
    return {
      possession: (totals.possession / n).toFixed(1),
      corners: (totals.corners / n).toFixed(1),
      shots: (totals.shots / n).toFixed(1),
      shotsOnTarget: (totals.shotsOnTarget / n).toFixed(1),
      goalsFor: (totals.goalsFor / n).toFixed(1),
      goalsAgainst: (totals.goalsAgainst / n).toFixed(1),
      xg: (totals.xg / n).toFixed(2)
    };
  }, [matches]);

  if (!avgs) return null;

  const accentBg = side === 'A' ? 'bg-blue-500/10' : 'bg-red-500/10';
  const borderColor = side === 'A' ? 'border-blue-500/20' : 'border-red-500/20';

  const statItems = [
    { label: 'Poss', value: `${avgs.possession}%`, icon: <Activity size={14} />, color: 'text-blue-300' },
    { label: 'Crn', value: avgs.corners, icon: <Flag size={14} /> },
    { label: 'Tirs', value: avgs.shots, icon: <Target size={14} /> },
    { label: 'Cad', value: avgs.shotsOnTarget, icon: <Crosshair size={14} /> },
    { label: 'G+', value: avgs.goalsFor, icon: <Goal size={14} />, color: 'text-green-400' },
    { label: 'G-', value: avgs.goalsAgainst, icon: <ShieldCheck size={14} />, color: 'text-red-400' },
    { label: 'xG', value: avgs.xg, icon: <Zap size={14} />, color: 'text-yellow-400' },
  ];

  return (
    <div className={`grid grid-cols-4 sm:grid-cols-7 gap-3 mb-6 p-4 rounded-2xl border ${borderColor} ${accentBg}`}>
      {statItems.map((s, i) => (
        <div key={i} className="flex flex-col items-center bg-black/20 p-3 rounded-xl border border-white/5">
          <div className="flex items-center gap-1 text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">
            {s.icon} {s.label}
          </div>
          <div className={`text-xl font-black font-mono ${s.color || 'text-white'}`}>{s.value}</div>
        </div>
      ))}
    </div>
  );
};

const Last5Table: React.FC<{ matches: MatchStat[], teamName: string }> = ({ matches, teamName }) => {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left border-collapse">
        <thead className="text-[13px] text-slate-300 uppercase bg-slate-800 border-b-2 border-slate-600">
          <tr>
            <th className="px-4 py-5 font-black text-center">Date</th>
            <th className="px-4 py-5 font-black">Adversaire</th>
            <th className="px-4 py-5 font-black text-center">Rés.</th>
            <th className="px-3 py-5 font-black text-center">Poss.</th>
            <th className="px-3 py-5 font-black text-center">Crn</th>
            <th className="px-3 py-5 font-black text-center">Tirs</th>
            <th className="px-3 py-5 font-black text-center">T-cadré</th>
            <th className="px-3 py-5 font-black text-center">G+</th>
            <th className="px-3 py-5 font-black text-center">xG</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-700 bg-slate-800/20">
          {matches.map((m, idx) => (
            <tr key={idx} className="hover:bg-slate-700/40 transition-colors">
              <td className="px-4 py-4 text-slate-400 text-center text-[13px] whitespace-nowrap">{m.date}</td>
              <td className="px-4 py-4 text-slate-200 font-bold text-sm">
                {m.opponent} <span className="text-[11px] text-slate-500 ml-1 uppercase">{m.isHome ? '(D)' : '(E)'}</span>
              </td>
              <td className={`px-4 py-4 text-center font-black text-sm whitespace-nowrap ${m.win ? 'text-green-400' : 'text-white'}`}>
                {m.result}
              </td>
              <td className="px-3 py-4 text-center font-mono font-bold text-blue-300">{m.possession ? `${m.possession}%` : '-'}</td>
              <td className="px-3 py-4 text-center font-mono font-bold text-slate-300">{m.corners}</td>
              <td className="px-3 py-4 text-center font-mono font-bold text-slate-300">{m.shots}</td>
              <td className="px-3 py-4 text-center font-mono font-bold text-slate-300">{m.shotsOnTarget}</td>
              <td className="px-3 py-4 text-center font-mono font-bold text-green-400">{m.goalsFor}</td>
              <td className="px-3 py-4 text-center font-mono font-bold text-yellow-500">{m.xg}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const TacticalAnalysis: React.FC<{ team: TeamSummary, side: 'A' | 'B' }> = ({ team, side }) => {
  const accentColor = side === 'A' ? 'text-blue-400' : 'text-red-400';
  const accentBg = side === 'A' ? 'bg-blue-900/10' : 'bg-red-900/10';
  const borderColor = side === 'A' ? 'border-blue-500/30' : 'border-red-500/30';

  return (
    <div className={`p-4 md:p-8 rounded-[1.5rem] md:rounded-[2rem] border ${borderColor} ${accentBg} backdrop-blur-md shadow-xl`}>
      <h3 className={`text-sm md:text-base font-black uppercase tracking-widest mb-6 ${accentColor} flex items-center gap-3`}>
        <Activity size={18} className="md:w-5 md:h-5" /> Profil Tactique : {team.name}
      </h3>
      <div className="space-y-6">
        <div>
          <h4 className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
            <CheckCircle2 size={14} /> Points Forts
          </h4>
          <ul className="space-y-2">
            {team.strengths.map((s, i) => (
              <li key={i} className="text-sm text-slate-300 font-bold bg-slate-900/40 p-3 rounded-xl border border-emerald-500/10 italic">"{s}"</li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-[10px] font-black text-rose-400 uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
            <AlertTriangle size={14} /> Faiblesses
          </h4>
          <ul className="space-y-2">
            {team.weaknesses.map((w, i) => (
              <li key={i} className="text-sm text-slate-300 font-bold bg-slate-900/40 p-3 rounded-xl border border-rose-500/10 italic">"{w}"</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

const ComparisonBar: React.FC<{ row: ComparisonRow }> = ({ row }) => {
  const valA = parseFloat(String(row.teamAValue).replace(/[^0-9.]/g, '')) || 0;
  const valB = parseFloat(String(row.teamBValue).replace(/[^0-9.]/g, '')) || 0;
  const total = valA + valB || 1;
  const pctA = (valA / total) * 100;

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-end px-1">
         <div className="flex flex-col">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{row.label}</span>
            <span className={`text-sm font-black ${row.advantage === 'A' ? 'text-blue-400' : 'text-white'}`}>{row.teamAValue}{row.unit}</span>
         </div>
         <div className="flex flex-col items-end">
            <span className={`text-sm font-black ${row.advantage === 'B' ? 'text-red-400' : 'text-white'}`}>{row.teamBValue}{row.unit}</span>
         </div>
      </div>
      <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden flex">
         <div className="h-full bg-blue-500 transition-all duration-1000 shadow-[0_0_8px_rgba(59,130,246,0.5)]" style={{ width: `${pctA}%` }}></div>
         <div className="h-full bg-red-500 transition-all duration-1000 shadow-[0_0_8px_rgba(239,68,68,0.5)]" style={{ width: `${100 - pctA}%` }}></div>
      </div>
    </div>
  );
};

const H2HSummaryCard: React.FC<{ matches: H2HMatch[], teamA: string, teamB: string, record: string }> = ({ matches, teamA, teamB, record }) => {
    const parseStat = (statStr: string) => {
        if (!statStr) return [0, 0];
        return statStr.split('-').map(s => parseFloat(s.replace(/[^0-9.]/g, '')) || 0);
    };

    const stats = React.useMemo(() => {
        let winsA = 0, winsB = 0, draws = 0;
        let goalsA = 0, goalsB = 0;

        matches.forEach(m => {
            const scores = parseStat(m.score);
            const isAHome = m.homeTeam === teamA;
            const scoreA = isAHome ? scores[0] : scores[1];
            const scoreB = isAHome ? scores[1] : scores[0];

            goalsA += scoreA;
            goalsB += scoreB;

            if (scoreA > scoreB) winsA++;
            else if (scoreB > scoreA) winsB++;
            else draws++;
        });

        const n = matches.length || 1;
        return {
            winsA, winsB, draws,
            avgGoalsA: (goalsA / n).toFixed(1),
            avgGoalsB: (goalsB / n).toFixed(1),
            totalMatches: matches.length
        };
    }, [matches, teamA, teamB]);

    if (matches.length === 0) return null;

    return (
        <div className="bg-slate-900/50 rounded-2xl p-6 border border-white/5 mb-8 shadow-xl">
            <h4 className="text-center text-slate-400 font-black uppercase text-xs tracking-[0.2em] mb-6">Bilan des Confrontations Directes</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Win/Draw/Loss Record */}
                <div className="col-span-1 md:col-span-2 flex items-center justify-between bg-black/20 p-4 rounded-xl border border-white/5">
                    <div className="flex flex-col items-center gap-1 w-1/3">
                        <span className="text-blue-400 font-black text-2xl">{stats.winsA}</span>
                        <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold text-center">Victoires<br/>{teamA}</span>
                    </div>
                    <div className="flex flex-col items-center gap-1 w-1/3 border-x border-white/10">
                        <span className="text-slate-300 font-black text-2xl">{stats.draws}</span>
                        <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold text-center">Matchs<br/>Nuls</span>
                    </div>
                    <div className="flex flex-col items-center gap-1 w-1/3">
                        <span className="text-red-400 font-black text-2xl">{stats.winsB}</span>
                        <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold text-center">Victoires<br/>{teamB}</span>
                    </div>
                </div>

                {/* Average Goals */}
                <div className="col-span-1 flex flex-col justify-center bg-black/20 p-4 rounded-xl border border-white/5">
                    <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold text-center mb-3">Buts Marqués (Moy.)</div>
                    <div className="flex justify-between items-center px-4">
                        <div className="flex flex-col items-center">
                            <span className="text-blue-400 font-black text-xl">{stats.avgGoalsA}</span>
                            <span className="text-[9px] text-slate-600 uppercase font-bold">{teamA}</span>
                        </div>
                        <span className="text-slate-600 font-black text-sm">vs</span>
                        <div className="flex flex-col items-center">
                            <span className="text-red-400 font-black text-xl">{stats.avgGoalsB}</span>
                            <span className="text-[9px] text-slate-600 uppercase font-bold">{teamB}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const H2HIndividualScanner: React.FC<{ matches: H2HMatch[], teamA: string, teamB: string }> = ({ matches, teamA, teamB }) => {
    const [filter, setFilter] = React.useState<'all' | 'A' | 'B' | 'Draw'>('all');
    const [sortOrder, setSortOrder] = React.useState<'desc' | 'asc'>('desc');

    const parseStat = (statStr: string) => {
        if (!statStr) return [0, 0];
        return statStr.split('-').map(s => parseFloat(s.replace(/[^0-9.]/g, '')) || 0);
    };

    const parseDate = (dateStr: string) => {
        // Try to parse DD/MM/YYYY
        const parts = dateStr.split('/');
        if (parts.length === 3) {
            return new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0])).getTime();
        }
        return new Date(dateStr).getTime();
    };

    const filteredMatches = React.useMemo(() => {
        let result = [...matches];

        if (filter !== 'all') {
            result = result.filter(m => {
                const scores = parseStat(m.score);
                const homeScore = scores[0];
                const awayScore = scores[1];
                
                if (filter === 'Draw') return homeScore === awayScore;
                
                const isAHome = m.homeTeam === teamA;
                // If A is Home: Win A means homeScore > awayScore
                // If A is Away: Win A means awayScore > homeScore
                const winner = homeScore > awayScore ? (isAHome ? 'A' : 'B') : (awayScore > homeScore ? (isAHome ? 'B' : 'A') : 'Draw');
                
                return winner === filter;
            });
        }

        result.sort((a, b) => {
            const dateA = parseDate(a.date);
            const dateB = parseDate(b.date);
            return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
        });

        return result;
    }, [matches, filter, sortOrder, teamA]);

    const avgs = React.useMemo(() => {
        if (!filteredMatches.length) return null;
        const sums = filteredMatches.reduce((acc, m) => {
            const crn = parseStat(m.corners);
            const tirs = parseStat(m.shots);
            const sot = parseStat(m.shotsOnTarget);
            const xg = parseStat(m.xg);
            const goals = parseStat(m.score);
            const poss = parseStat(m.possession || "50-50");
            const fouls = parseStat(m.fouls || "10-10");
            const cards = parseStat(m.cards || "2-2");
            
            // On ajuste en fonction de qui jouait à domicile dans l'historique
            const isAHome = m.homeTeam === teamA;
            acc.a.crn += isAHome ? crn[0] : crn[1];
            acc.b.crn += isAHome ? crn[1] : crn[0];
            acc.a.tirs += isAHome ? tirs[0] : tirs[1];
            acc.b.tirs += isAHome ? tirs[1] : tirs[0];
            acc.a.sot += isAHome ? sot[0] : sot[1];
            acc.b.sot += isAHome ? sot[1] : sot[0];
            acc.a.xg += isAHome ? xg[0] : xg[1];
            acc.b.xg += isAHome ? xg[1] : xg[0];
            acc.a.goals += isAHome ? goals[0] : goals[1];
            acc.b.goals += isAHome ? goals[1] : goals[0];
            acc.a.poss += isAHome ? poss[0] : poss[1];
            acc.b.poss += isAHome ? poss[1] : poss[0];
            acc.a.fouls += isAHome ? fouls[0] : fouls[1];
            acc.b.fouls += isAHome ? fouls[1] : fouls[0];
            acc.a.cards += isAHome ? cards[0] : cards[1];
            acc.b.cards += isAHome ? cards[1] : cards[0];
            return acc;
        }, { 
            a: { crn: 0, tirs: 0, sot: 0, xg: 0, goals: 0, poss: 0, fouls: 0, cards: 0 }, 
            b: { crn: 0, tirs: 0, sot: 0, xg: 0, goals: 0, poss: 0, fouls: 0, cards: 0 } 
        });

        const n = filteredMatches.length;
        return {
            a: { 
                crn: (sums.a.crn/n).toFixed(1), 
                tirs: (sums.a.tirs/n).toFixed(1), 
                sot: (sums.a.sot/n).toFixed(1), 
                xg: (sums.a.xg/n).toFixed(2), 
                goals: (sums.a.goals/n).toFixed(1),
                poss: (sums.a.poss/n).toFixed(0),
                fouls: (sums.a.fouls/n).toFixed(1),
                cards: (sums.a.cards/n).toFixed(1)
            },
            b: { 
                crn: (sums.b.crn/n).toFixed(1), 
                tirs: (sums.b.tirs/n).toFixed(1), 
                sot: (sums.b.sot/n).toFixed(1), 
                xg: (sums.b.xg/n).toFixed(2), 
                goals: (sums.b.goals/n).toFixed(1),
                poss: (sums.b.poss/n).toFixed(0),
                fouls: (sums.b.fouls/n).toFixed(1),
                cards: (sums.b.cards/n).toFixed(1)
            }
        };
    }, [filteredMatches, teamA, teamB]);

    return (
        <div className="space-y-8">
            {/* Filters */}
            <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-800/50 p-4 rounded-2xl border border-white/5">
                <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Filtre Résultat :</span>
                    <div className="flex gap-1">
                        <button 
                            onClick={() => setFilter('all')}
                            className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${filter === 'all' ? 'bg-indigo-500 text-white' : 'bg-slate-700 text-slate-400 hover:text-white'}`}
                        >
                            TOUT
                        </button>
                        <button 
                            onClick={() => setFilter('A')}
                            className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${filter === 'A' ? 'bg-blue-500 text-white' : 'bg-slate-700 text-slate-400 hover:text-blue-400'}`}
                        >
                            {teamA}
                        </button>
                        <button 
                            onClick={() => setFilter('B')}
                            className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${filter === 'B' ? 'bg-red-500 text-white' : 'bg-slate-700 text-slate-400 hover:text-red-400'}`}
                        >
                            {teamB}
                        </button>
                        <button 
                            onClick={() => setFilter('Draw')}
                            className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${filter === 'Draw' ? 'bg-slate-500 text-white' : 'bg-slate-700 text-slate-400 hover:text-white'}`}
                        >
                            NUL
                        </button>
                    </div>
                </div>
                
                <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Trier par :</span>
                    <button 
                        onClick={() => setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc')}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest bg-slate-700 text-slate-300 hover:text-white transition-all"
                    >
                        <Calendar size={12} />
                        DATE {sortOrder === 'desc' ? '▼' : '▲'}
                    </button>
                </div>
            </div>

            {/* Moyennes H2H Comparées */}
            {avgs && (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in">
                    {[
                        { label: 'G+', valA: avgs.a.goals, valB: avgs.b.goals, icon: <Goal size={14}/> },
                        { label: 'Poss.', valA: avgs.a.poss, valB: avgs.b.poss, icon: <Activity size={14}/>, unit: '%' },
                        { label: 'Corners', valA: avgs.a.crn, valB: avgs.b.crn, icon: <Flag size={14}/> },
                        { label: 'Tirs', valA: avgs.a.tirs, valB: avgs.b.tirs, icon: <Target size={14}/> },
                        { label: 'Cadrés', valA: avgs.a.sot, valB: avgs.b.sot, icon: <Crosshair size={14}/> },
                        { label: 'xG', valA: avgs.a.xg, valB: avgs.b.xg, icon: <Zap size={14}/> },
                        { label: 'Fautes', valA: avgs.a.fouls, valB: avgs.b.fouls, icon: <Ban size={14}/> },
                        { label: 'Cartons', valA: avgs.a.cards, valB: avgs.b.cards, icon: <AlertTriangle size={14}/> },
                    ].map((stat, i) => (
                        <div key={i} className="bg-slate-900/60 p-4 rounded-2xl border border-white/5 flex flex-col items-center shadow-xl">
                            <div className="flex items-center gap-2 text-[9px] font-black text-slate-500 uppercase tracking-widest mb-3">
                                {stat.icon} {stat.label}
                            </div>
                            <div className="flex items-center justify-between w-full px-2">
                                <span className="text-lg font-black text-blue-400 font-mono">{stat.valA}{stat.unit}</span>
                                <div className="h-1 flex-1 bg-slate-800 rounded-full overflow-hidden flex mx-2">
                                    <div className="h-full bg-blue-500" style={{ width: `${(parseFloat(stat.valA)/(parseFloat(stat.valA)+parseFloat(stat.valB) || 1))*100}%` }}></div>
                                    <div className="h-full bg-red-500" style={{ width: `${(parseFloat(stat.valB)/(parseFloat(stat.valA)+parseFloat(stat.valB) || 1))*100}%` }}></div>
                                </div>
                                <span className="text-lg font-black text-red-400 font-mono">{stat.valB}{stat.unit}</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Liste Détaillée des Matchs H2H avec décomposition par équipe */}
            <div className="bg-slate-900/40 rounded-3xl overflow-hidden border border-white/5 shadow-2xl">
                <table className="w-full text-sm text-center">
                    <thead className="bg-slate-800 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                        <tr>
                            <th className="px-4 py-4 text-left">Date</th>
                            <th className="px-6 py-4 text-left">Détails Match H2H</th>
                            <th className="px-4 py-4">Score</th>
                            <th className="px-4 py-4">Corners</th>
                            <th className="px-4 py-4">Tirs</th>
                            <th className="px-4 py-4">Cadrés</th>
                            <th className="px-4 py-4">xG</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {filteredMatches.length > 0 ? (
                            filteredMatches.map((m, i) => {
                                const scores = parseStat(m.score);
                                const crn = parseStat(m.corners);
                                const tirs = parseStat(m.shots);
                                const sot = parseStat(m.shotsOnTarget);
                                const xg = parseStat(m.xg);
                                const isAHome = m.homeTeam === teamA;

                                // Normalisation pour affichage (Team A à gauche, Team B à droite)
                                const dScores = isAHome ? scores : [scores[1], scores[0]];
                                const dCrn = isAHome ? crn : [crn[1], crn[0]];
                                const dTirs = isAHome ? tirs : [tirs[1], tirs[0]];
                                const dSot = isAHome ? sot : [sot[1], sot[0]];
                                const dXG = isAHome ? xg : [xg[1], xg[0]];

                                return (
                                    <tr key={i} className="hover:bg-white/5 transition-colors group">
                                        <td className="px-4 py-5 text-left whitespace-nowrap">
                                            <div className="text-[11px] text-slate-400 font-bold flex items-center gap-2 uppercase tracking-wider">
                                                <Calendar size={14} className="text-indigo-400"/> {m.date}
                                            </div>
                                        </td>
                                        <td className="px-6 py-5 text-left min-w-[200px]">
                                            <div className="font-black text-white text-[13px] uppercase tracking-tighter">
                                                <span className={isAHome ? "text-blue-400" : "text-slate-200"}>{m.homeTeam}</span>
                                                <span className="mx-2 text-slate-600">vs</span>
                                                <span className={!isAHome ? "text-blue-400" : "text-slate-200"}>{m.homeTeam === teamA ? teamB : teamA}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-5">
                                            <div className="bg-slate-950 px-3 py-1.5 rounded-lg border border-white/10 font-black text-white font-mono text-lg inline-flex items-center gap-2 shadow-inner">
                                                <span className="text-blue-400">{dScores[0]}</span>
                                                <span className="text-slate-600">-</span>
                                                <span className="text-red-400">{dScores[1]}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-5">
                                            <div className="flex flex-col items-center">
                                                <div className="flex items-center gap-2 font-mono font-black text-sm mb-1">
                                                    <span className="text-blue-400">{dCrn[0]}</span>
                                                    <span className="text-slate-600">|</span>
                                                    <span className="text-red-400">{dCrn[1]}</span>
                                                </div>
                                                <div className="w-12 h-0.5 bg-slate-800 rounded-full flex overflow-hidden">
                                                    <div className="bg-blue-500" style={{ width: `${(dCrn[0]/(dCrn[0]+dCrn[1] || 1))*100}%` }}></div>
                                                    <div className="bg-red-500" style={{ width: `${(dCrn[1]/(dCrn[0]+dCrn[1] || 1))*100}%` }}></div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-5">
                                            <div className="flex flex-col items-center">
                                                <div className="flex items-center gap-2 font-mono font-black text-sm mb-1">
                                                    <span className="text-blue-400">{dTirs[0]}</span>
                                                    <span className="text-slate-600">|</span>
                                                    <span className="text-red-400">{dTirs[1]}</span>
                                                </div>
                                                <div className="w-12 h-0.5 bg-slate-800 rounded-full flex overflow-hidden">
                                                    <div className="bg-blue-500" style={{ width: `${(dTirs[0]/(dTirs[0]+dTirs[1] || 1))*100}%` }}></div>
                                                    <div className="bg-red-500" style={{ width: `${(dTirs[1]/(dTirs[0]+dTirs[1] || 1))*100}%` }}></div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-5">
                                            <div className="flex flex-col items-center">
                                                <div className="flex items-center gap-2 font-mono font-black text-sm mb-1">
                                                    <span className="text-blue-400">{dSot[0]}</span>
                                                    <span className="text-slate-600">|</span>
                                                    <span className="text-red-400">{dSot[1]}</span>
                                                </div>
                                                <div className="w-12 h-0.5 bg-slate-800 rounded-full flex overflow-hidden">
                                                    <div className="bg-blue-500" style={{ width: `${(dSot[0]/(dSot[0]+dSot[1] || 1))*100}%` }}></div>
                                                    <div className="bg-red-500" style={{ width: `${(dSot[1]/(dSot[0]+dSot[1] || 1))*100}%` }}></div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-5">
                                            <div className="flex flex-col items-center">
                                                <div className="flex items-center gap-2 font-mono font-black text-xs mb-1">
                                                    <span className="text-blue-400">{dXG[0]}</span>
                                                    <span className="text-slate-600">|</span>
                                                    <span className="text-red-400">{dXG[1]}</span>
                                                </div>
                                                <div className="w-12 h-0.5 bg-slate-800 rounded-full flex overflow-hidden">
                                                    <div className="bg-blue-500" style={{ width: `${(dXG[0]/(dXG[0]+dXG[1] || 1))*100}%` }}></div>
                                                    <div className="bg-red-500" style={{ width: `${(dXG[1]/(dXG[0]+dXG[1] || 1))*100}%` }}></div>
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        ) : (
                            <tr>
                                <td colSpan={7} className="py-10 text-slate-500 font-bold italic">
                                    Aucun match ne correspond aux critères.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const AverageStatsComparison: React.FC<{ last5A: MatchStat[], last5B: MatchStat[], teamA: string, teamB: string }> = ({ last5A, last5B, teamA, teamB }) => {
  const calculateAverage = (matches: MatchStat[], key: keyof MatchStat) => {
    if (!matches || matches.length === 0) return 0;
    const sum = matches.reduce((acc, m) => acc + (Number(m[key]) || 0), 0);
    return parseFloat((sum / matches.length).toFixed(1));
  };

  const matchCount = Math.max(last5A?.length || 0, last5B?.length || 0);

  const stats = [
    { label: 'Buts Marqués', key: 'goalsFor', icon: <Goal size={14} /> },
    { label: 'Buts Encaissés', key: 'goalsAgainst', icon: <ShieldCheck size={14} /> },
    { label: 'Possession (%)', key: 'possession', icon: <Activity size={14} /> },
    { label: 'Tirs', key: 'shots', icon: <Target size={14} /> },
    { label: 'Tirs Cadrés', key: 'shotsOnTarget', icon: <Crosshair size={14} /> },
    { label: 'Corners', key: 'corners', icon: <Flag size={14} /> },
    { label: 'Fautes', key: 'fouls', icon: <Ban size={14} /> },
    { label: 'Cartons Jaunes', key: 'yellowCards', icon: <AlertTriangle size={14} /> },
  ];

  return (
    <div className="bg-slate-900/50 rounded-2xl p-6 border border-white/5 mb-8">
      <h4 className="text-center text-slate-400 font-black uppercase text-xs tracking-[0.2em] mb-6">Comparatif Moyennes ({matchCount} derniers matchs)</h4>
      <div className="space-y-6">
        {stats.map((stat, i) => {
          const avgA = calculateAverage(last5A, stat.key as keyof MatchStat);
          const avgB = calculateAverage(last5B, stat.key as keyof MatchStat);
          const total = avgA + avgB || 1;
          const pctA = (avgA / total) * 100;

          return (
            <div key={i} className="space-y-2">
              <div className="flex justify-between items-center text-xs font-black uppercase tracking-wider text-slate-300">
                <div className="flex items-center gap-2 w-16">
                   <span className={avgA > avgB ? 'text-blue-400' : 'text-slate-500'}>{avgA}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-500">
                  {stat.icon} {stat.label}
                </div>
                <div className="flex items-center gap-2 w-16 justify-end">
                   <span className={avgB > avgA ? 'text-red-400' : 'text-slate-500'}>{avgB}</span>
                </div>
              </div>
              <div className="flex h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div className="bg-blue-500 h-full transition-all duration-1000" style={{ width: `${pctA}%` }}></div>
                <div className="bg-red-500 h-full transition-all duration-1000" style={{ width: `${100 - pctA}%` }}></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const RecentFormBarChart: React.FC<{ last5A: MatchStat[], last5B: MatchStat[], teamA: string, teamB: string }> = ({ last5A, last5B, teamA, teamB }) => {
  const calcAvg = (matches: MatchStat[], key: keyof MatchStat) => {
     if (!matches || !matches.length) return 0;
     const sum = matches.reduce((acc, m) => acc + (Number(m[key]) || 0), 0);
     return parseFloat((sum / matches.length).toFixed(1));
  };

  const chartData = [
    { name: 'Buts', A: calcAvg(last5A, 'goalsFor'), B: calcAvg(last5B, 'goalsFor') },
    { name: 'Poss.', A: calcAvg(last5A, 'possession'), B: calcAvg(last5B, 'possession') },
    { name: 'Tirs', A: calcAvg(last5A, 'shots'), B: calcAvg(last5B, 'shots') },
    { name: 'T-cadré', A: calcAvg(last5A, 'shotsOnTarget'), B: calcAvg(last5B, 'shotsOnTarget') },
    { name: 'Corners', A: calcAvg(last5A, 'corners'), B: calcAvg(last5B, 'corners') },
  ];

  return (
    <div className="bg-slate-900/50 rounded-2xl p-6 border border-white/5 mb-8 shadow-xl">
      <h4 className="text-center text-slate-400 font-black uppercase text-xs tracking-[0.2em] mb-6">Comparatif Visuel (Moyennes)</h4>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} barGap={8}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
            <XAxis dataKey="name" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 700 }} tickLine={false} axisLine={false} />
            <YAxis stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} tickLine={false} axisLine={false} />
            <Tooltip 
              cursor={{ fill: 'rgba(255,255,255,0.05)' }}
              contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)' }}
              itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
              labelStyle={{ color: '#94a3b8', marginBottom: '5px', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em' }}
            />
            <Legend 
              verticalAlign="top" 
              height={36} 
              iconType="circle"
              wrapperStyle={{ fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em' }}
            />
            <Bar dataKey="A" name={teamA} fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={40} animationDuration={1500} />
            <Bar dataKey="B" name={teamB} fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={40} animationDuration={1500} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({ data }) => {
  const reliability = data.reliabilityScore ?? 0;
  const predictionScore = data.prediction?.score ?? "N/A";
  const predictionReasoning = data.prediction?.reasoning ?? "Analyse non disponible";
  
  const probData = [
    { name: data.teamASummary?.name || 'A', value: data.prediction?.probabilities?.homeWin ?? 0, color: '#3b82f6' },
    { name: 'Nul', value: data.prediction?.probabilities?.draw ?? 0, color: '#94a3b8' },
    { name: data.teamBSummary?.name || 'B', value: data.prediction?.probabilities?.awayWin ?? 0, color: '#ef4444' },
  ];

  const h2hMatches = React.useMemo(() => (data.h2h || []), [data.h2h]);

  return (
    <div className="max-w-7xl mx-auto space-y-12 animate-fade-in pb-20 pt-6">
      {/* GLOBAL RELIABILITY */}
      <div className="flex justify-center px-4">
         <div className="bg-slate-900/90 border border-slate-700 rounded-full px-6 md:px-10 py-3 md:py-4 flex items-center gap-4 md:gap-6 shadow-2xl backdrop-blur-md w-full max-w-md md:w-auto">
            <span className="text-[11px] md:text-[14px] font-black text-slate-500 uppercase tracking-[0.2em] md:tracking-[0.3em] shrink-0">Indice Oracle</span>
            <div className="flex-1 md:w-48 h-2 md:h-2.5 bg-slate-800 rounded-full overflow-hidden shadow-inner">
               <div className={`h-full ${reliability > 80 ? 'bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]' : 'bg-yellow-500 shadow-[0_0_15px_rgba(245,158,11,0.5)]'} transition-all duration-1000`} style={{ width: `${reliability}%` }}></div>
            </div>
            <span className={`text-base md:text-lg font-black ${reliability > 80 ? 'text-emerald-400' : 'text-yellow-400'} shrink-0`}>{reliability}%</span>
         </div>
      </div>

      {/* HEADER SUMMARY */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-0 md:gap-8 bg-brand-card rounded-[2rem] md:rounded-[3rem] border border-slate-700 shadow-2xl overflow-hidden relative mx-2 md:mx-0">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-500 via-slate-500 to-red-500"></div>
        <div className="p-6 md:p-10 text-center md:text-right border-b md:border-b-0 md:border-r border-slate-700 bg-gradient-to-br from-blue-900/10 to-transparent">
          <h2 className="text-2xl md:text-4xl font-black text-white uppercase tracking-tight mb-3 leading-none">{data.teamASummary?.name}</h2>
          <div className="flex justify-center md:justify-end gap-1.5 md:gap-2 my-4 md:my-5">
            {data.teamASummary?.form?.map((res, i) => <FormBadge key={i} result={res} />)}
          </div>
          <div className="text-blue-400 font-black text-xl md:text-2xl mb-2 md:mb-3 tracking-wide">{data.teamASummary?.position} <span className="text-slate-500 text-xs md:text-sm font-bold">({data.teamASummary?.points} PTS)</span></div>
        </div>
        <div className="p-6 md:p-8 flex flex-col items-center justify-center space-y-4 md:space-y-6 bg-slate-900/50">
           <LiveScoreBoard teamA={data.teamASummary?.name} teamB={data.teamBSummary?.name} />
           <div className="bg-yellow-500/10 px-4 md:px-6 py-3 md:py-4 rounded-xl md:rounded-2xl text-[12px] md:text-[14px] font-black text-yellow-400 border border-yellow-500/20 text-center uppercase tracking-[0.1em] md:tracking-[0.2em] shadow-inner">
              {data.teamASummary?.stakes}
           </div>
        </div>
        <div className="p-6 md:p-10 text-center md:text-left border-t md:border-t-0 md:border-l border-slate-700 bg-gradient-to-bl from-red-900/10 to-transparent">
          <h2 className="text-2xl md:text-4xl font-black text-white uppercase tracking-tight mb-3 leading-none">{data.teamBSummary?.name}</h2>
          <div className="flex justify-center md:justify-start gap-1.5 md:gap-2 my-4 md:my-5">
            {data.teamBSummary?.form?.map((res, i) => <FormBadge key={i} result={res} />)}
          </div>
          <div className="text-red-400 font-black text-xl md:text-2xl mb-2 md:mb-3 tracking-wide">{data.teamBSummary?.position} <span className="text-slate-500 text-xs md:text-sm font-bold">({data.teamBSummary?.points} PTS)</span></div>
        </div>
      </div>

      {/* LIVE STATS */}
      {data.liveStats && data.liveStats.status === 'LIVE' && (
        <div className="bg-brand-card rounded-[1.5rem] md:rounded-[2rem] border border-red-500/30 p-6 md:p-8 shadow-[0_0_30px_rgba(239,68,68,0.1)] mx-2 md:mx-0 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 blur-[50px] rounded-full pointer-events-none"></div>
          <div className="flex items-center gap-3 md:gap-4 mb-6 pb-4 border-b border-white/5">
            <Radio className="text-red-500 animate-pulse md:w-7 md:h-7" size={24} />
            <h3 className="font-black text-white uppercase tracking-[0.1em] md:tracking-[0.2em] text-base md:text-[18px]">Statistiques en Direct ({data.liveStats.minute}')</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
            {/* Home Live Stats */}
            <div className="space-y-4">
              <h4 className="text-blue-400 font-bold text-sm uppercase tracking-wider">{data.teamASummary?.name}</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-900/50 p-3 rounded-xl border border-slate-800">
                  <div className="text-xs text-slate-500 uppercase font-bold mb-1">Possession</div>
                  <div className="text-xl font-black text-white">{data.liveStats.homeStats?.possession}%</div>
                </div>
                <div className="bg-slate-900/50 p-3 rounded-xl border border-slate-800">
                  <div className="text-xs text-slate-500 uppercase font-bold mb-1">Tirs (Cadrés)</div>
                  <div className="text-xl font-black text-white">{data.liveStats.homeStats?.shots} ({data.liveStats.homeStats?.shotsOnTarget})</div>
                </div>
                <div className="bg-slate-900/50 p-3 rounded-xl border border-slate-800">
                  <div className="text-xs text-slate-500 uppercase font-bold mb-1">Corners</div>
                  <div className="text-xl font-black text-white">{data.liveStats.homeStats?.corners}</div>
                </div>
                <div className="bg-slate-900/50 p-3 rounded-xl border border-slate-800">
                  <div className="text-xs text-slate-500 uppercase font-bold mb-1">Fautes / Cartons</div>
                  <div className="text-xl font-black text-white">{data.liveStats.homeStats?.fouls} / <span className="text-yellow-500">{data.liveStats.homeStats?.yellowCards}</span> <span className="text-red-500">{data.liveStats.homeStats?.redCards}</span></div>
                </div>
              </div>
            </div>
            {/* Away Live Stats */}
            <div className="space-y-4">
              <h4 className="text-red-400 font-bold text-sm uppercase tracking-wider">{data.teamBSummary?.name}</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-900/50 p-3 rounded-xl border border-slate-800">
                  <div className="text-xs text-slate-500 uppercase font-bold mb-1">Possession</div>
                  <div className="text-xl font-black text-white">{data.liveStats.awayStats?.possession}%</div>
                </div>
                <div className="bg-slate-900/50 p-3 rounded-xl border border-slate-800">
                  <div className="text-xs text-slate-500 uppercase font-bold mb-1">Tirs (Cadrés)</div>
                  <div className="text-xl font-black text-white">{data.liveStats.awayStats?.shots} ({data.liveStats.awayStats?.shotsOnTarget})</div>
                </div>
                <div className="bg-slate-900/50 p-3 rounded-xl border border-slate-800">
                  <div className="text-xs text-slate-500 uppercase font-bold mb-1">Corners</div>
                  <div className="text-xl font-black text-white">{data.liveStats.awayStats?.corners}</div>
                </div>
                <div className="bg-slate-900/50 p-3 rounded-xl border border-slate-800">
                  <div className="text-xs text-slate-500 uppercase font-bold mb-1">Fautes / Cartons</div>
                  <div className="text-xl font-black text-white">{data.liveStats.awayStats?.fouls} / <span className="text-yellow-500">{data.liveStats.awayStats?.yellowCards}</span> <span className="text-red-500">{data.liveStats.awayStats?.redCards}</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PRE-MATCH STATS */}
      {data.preMatchStats && (
        <div className="bg-brand-card rounded-[1.5rem] md:rounded-[2rem] border border-slate-700 p-6 md:p-8 shadow-2xl mx-2 md:mx-0">
          <div className="flex items-center gap-3 md:gap-4 mb-6 pb-4 border-b border-white/5">
            <BarChart2 className="text-indigo-400 md:w-7 md:h-7" size={24} />
            <h3 className="font-black text-white uppercase tracking-[0.1em] md:tracking-[0.2em] text-base md:text-[18px]">Statistiques d'Avant-Match</h3>
          </div>
          
          <div className="mb-8 bg-slate-900/50 p-6 rounded-2xl border border-slate-800">
            <h4 className="text-xs text-slate-500 uppercase font-bold mb-4 text-center tracking-widest">Probabilités de Résultat</h4>
            <div className="flex h-6 rounded-full overflow-hidden shadow-inner mb-3">
              <div style={{ width: `${data.preMatchStats.homeWinProb}%` }} className="bg-blue-500 flex items-center justify-center text-[10px] font-black text-white">{data.preMatchStats.homeWinProb > 10 ? `${data.preMatchStats.homeWinProb}%` : ''}</div>
              <div style={{ width: `${data.preMatchStats.drawProb}%` }} className="bg-slate-500 flex items-center justify-center text-[10px] font-black text-white">{data.preMatchStats.drawProb > 10 ? `${data.preMatchStats.drawProb}%` : ''}</div>
              <div style={{ width: `${data.preMatchStats.awayWinProb}%` }} className="bg-red-500 flex items-center justify-center text-[10px] font-black text-white">{data.preMatchStats.awayWinProb > 10 ? `${data.preMatchStats.awayWinProb}%` : ''}</div>
            </div>
            <div className="flex justify-between text-xs font-bold px-2">
              <span className="text-blue-400">{data.teamASummary?.name}</span>
              <span className="text-slate-400">Nul</span>
              <span className="text-red-400">{data.teamBSummary?.name}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800 text-center">
              <div className="text-xs text-slate-500 uppercase font-bold mb-2">Plus de 2.5 Buts</div>
              <div className="text-2xl font-black text-emerald-400">{data.preMatchStats.over25Prob}%</div>
            </div>
            <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800 text-center">
              <div className="text-xs text-slate-500 uppercase font-bold mb-2">Les 2 Équipes Marquent</div>
              <div className="text-2xl font-black text-yellow-400">{data.preMatchStats.bttsProb}%</div>
            </div>
            <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800 text-center col-span-2 md:col-span-1">
              <div className="text-xs text-slate-500 uppercase font-bold mb-2">Expected Goals (xG)</div>
              <div className="flex justify-center items-center gap-4">
                <span className="text-xl font-black text-blue-400">{data.preMatchStats.expectedGoalsHome}</span>
                <span className="text-sm text-slate-600 font-bold">vs</span>
                <span className="text-xl font-black text-red-400">{data.preMatchStats.expectedGoalsAway}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MATCH SUMMARY */}
      {data.matchSummary && (
        <div className="bg-brand-card rounded-[1.5rem] md:rounded-[2rem] border border-slate-700 p-6 md:p-8 shadow-2xl mx-2 md:mx-0">
          <div className="flex items-center gap-3 md:gap-4 mb-4 md:mb-6 pb-4 border-b border-white/5">
            <Sparkles className="text-yellow-400 md:w-7 md:h-7" size={24} />
            <h3 className="font-black text-white uppercase tracking-[0.1em] md:tracking-[0.2em] text-base md:text-[18px]">Résumé du Match par l'IA</h3>
          </div>
          <p className="text-slate-300 leading-relaxed text-base md:text-lg italic">
            "{data.matchSummary}"
          </p>
        </div>
      )}

      {/* HIGH VALUE TIPS SECTION */}
      {data.tips && data.tips.some(tip => {
        const r = (tip.reason || '').toLowerCase();
        const m = (tip.market || '').toLowerCase();
        return r.includes('80%') || r.includes('90%') || m.includes('tir') || m.includes('corner') || m.includes('but') || m.includes('shot') || m.includes('goal');
      }) && (
        <div className="px-2 md:px-0">
          <div className="bg-gradient-to-br from-orange-600/20 to-amber-600/20 rounded-[2rem] p-6 md:p-10 border border-orange-500/30 shadow-[0_0_50px_rgba(249,115,22,0.15)] relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/10 blur-[80px] rounded-full pointer-events-none"></div>
            
            <div className="flex items-center gap-4 mb-10 relative z-10">
              <div className="bg-orange-500 p-4 rounded-2xl shadow-lg shadow-orange-500/40 animate-pulse">
                <Flame className="text-white w-8 h-8 md:w-10 md:h-10" />
              </div>
              <div>
                <h3 className="text-2xl md:text-4xl font-black text-white uppercase tracking-tight leading-none">Conseils Haute Valeur</h3>
                <p className="text-orange-300 text-xs md:text-sm font-black uppercase tracking-[0.3em] mt-2">Probabilité de succès &gt; 80% (Tirs, Corners, Buts)</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10">
              {data.tips.map((tip, i) => {
                const reason = tip.reason || '';
                const market = tip.market || '';
                const isHot = reason.includes('80%') || reason.includes('90%') || market.toLowerCase().includes('tir') || market.toLowerCase().includes('corner') || market.toLowerCase().includes('but') || market.toLowerCase().includes('shot') || market.toLowerCase().includes('goal');
                
                if (!isHot) return null;

                return (
                  <div key={i} className="bg-slate-950/80 backdrop-blur-xl border-2 border-orange-500/40 rounded-[2rem] p-6 shadow-2xl relative group hover:scale-[1.03] transition-all duration-500 hover:border-orange-400">
                    <div className="absolute -top-3 -right-3 bg-orange-500 text-white text-[10px] font-black px-3 py-1.5 rounded-full shadow-lg border-4 border-slate-950 uppercase tracking-widest z-20">
                      🔥 DATA CONFIRMÉE
                    </div>
                    
                    <div className="flex justify-between items-start mb-6">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black text-orange-400 uppercase tracking-widest mb-1">Marché Ciblé</span>
                        <span className="text-xl md:text-2xl font-black text-white uppercase tracking-tighter leading-none group-hover:text-orange-300 transition-colors">{market}</span>
                      </div>
                      <div className="bg-orange-500 text-black font-black px-4 py-2 rounded-xl text-xl shadow-lg shadow-orange-500/20">
                        @{tip.odds}
                      </div>
                    </div>

                    <div className="space-y-5">
                       <div className="flex items-center gap-3">
                          <div className="flex-1 h-3 bg-slate-900 rounded-full overflow-hidden p-0.5 border border-white/5">
                             <div className="h-full bg-gradient-to-r from-orange-600 to-orange-400 rounded-full shadow-[0_0_15px_rgba(249,115,22,0.6)]" style={{ width: '88%' }}></div>
                          </div>
                          <span className="text-orange-400 font-black text-sm font-mono">80%+</span>
                       </div>
                       
                       <div className="bg-orange-500/5 p-4 rounded-xl border border-orange-500/10">
                          <p className="text-sm text-orange-100/90 font-bold italic leading-relaxed">
                             "{reason}"
                          </p>
                       </div>

                       <div className="flex gap-1.5">
                          {[...Array(5)].map((_, c) => (
                              <div 
                                  key={c} 
                                  className={`w-2 h-2 rounded-full ${c < tip.confidence ? 'bg-orange-400 shadow-[0_0_8px_rgba(249,115,22,0.8)]' : 'bg-slate-800'}`}
                              />
                          ))}
                       </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* LUCARNE SECTION */}
      {data.lucarne && (
        <div className="space-y-8 animate-fade-in px-2 md:px-0">
          {/* Header Lucarne */}
          <div className="flex items-center justify-between bg-gradient-to-r from-indigo-900/50 to-purple-900/50 p-6 rounded-[2rem] border border-indigo-500/30 shadow-2xl relative overflow-hidden">
             <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/20 blur-[50px] rounded-full pointer-events-none"></div>
             <div className="flex items-center gap-4 z-10">
                <div className="bg-indigo-500 p-3 rounded-xl shadow-lg shadow-indigo-500/30">
                   <Target className="text-white w-8 h-8" />
                </div>
                <div>
                   <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tight">La Lucarne</h2>
                   <p className="text-indigo-200 text-sm font-bold uppercase tracking-widest">Analyse & Pronostics Détaillés</p>
                </div>
             </div>
             <div className="flex flex-col items-end z-10">
                <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest mb-1">Confiance Générale</span>
                <div className={`px-4 py-2 rounded-lg border ${
                  data.lucarne.generalConfidence === 'Forte' ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400' : 
                  data.lucarne.generalConfidence === 'Moyenne' ? 'bg-yellow-500/20 border-yellow-500 text-yellow-400' : 
                  'bg-red-500/20 border-red-500 text-red-400'
                } font-black uppercase tracking-widest text-sm shadow-lg backdrop-blur-md`}>
                   {data.lucarne.generalConfidence}
                </div>
             </div>
          </div>

          {/* Tableau des Options de Pari */}
          <div className="bg-slate-900/80 rounded-[2rem] border border-white/10 overflow-hidden shadow-2xl">
             <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                   <thead className="bg-slate-950 text-[11px] font-black text-slate-400 uppercase tracking-[0.1em]">
                      <tr>
                         <th className="px-6 py-5">Match</th>
                         <th className="px-4 py-5">Option</th>
                         <th className="px-4 py-5 text-center">Probabilité</th>
                         <th className="px-4 py-5">Confiance & Capacité</th>
                         <th className="px-4 py-5">Analyse Synthétique</th>
                         <th className="px-4 py-5 text-center">Recommandation</th>
                         <th className="px-4 py-5 text-center">Cote</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-800">
                      {data.lucarne.betOptions.map((opt, idx) => (
                         <tr key={idx} className="hover:bg-white/5 transition-colors group">
                            <td className="px-6 py-4 font-bold text-white text-sm">{opt.match}</td>
                            <td className="px-4 py-4">
                               <span className="bg-slate-800 px-3 py-1 rounded-lg border border-white/10 font-mono font-bold text-indigo-300 text-xs">
                                  {opt.option}
                               </span>
                            </td>
                            <td className="px-4 py-4 text-center">
                               <div className="flex flex-col items-center gap-1">
                                  <span className={`font-black text-lg ${opt.probability >= 70 ? 'text-emerald-400' : 'text-slate-300'}`}>
                                     {opt.probability}%
                                  </span>
                                  <div className="w-16 h-1 bg-slate-800 rounded-full overflow-hidden">
                                     <div className={`h-full ${opt.probability >= 70 ? 'bg-emerald-500' : 'bg-slate-500'}`} style={{ width: `${opt.probability}%` }}></div>
                                  </div>
                               </div>
                            </td>
                            <td className="px-4 py-4">
                               <div className="flex flex-col gap-1">
                                  <span className={`text-[10px] uppercase font-black tracking-wider w-fit px-2 py-0.5 rounded ${
                                     opt.confidence === 'Forte' ? 'bg-emerald-500/10 text-emerald-400' : 
                                     opt.confidence === 'Moyenne' ? 'bg-yellow-500/10 text-yellow-400' : 
                                     'bg-red-500/10 text-red-400'
                                  }`}>
                                     {opt.confidence}
                                  </span>
                                  <span className="text-xs text-slate-400 leading-tight max-w-[200px]">{opt.goalCapacity}</span>
                               </div>
                            </td>
                            <td className="px-4 py-4 text-xs text-slate-300 italic max-w-[250px] leading-relaxed">
                               "{opt.analysis}"
                            </td>
                            <td className="px-4 py-4 text-center">
                               {(opt.recommendation || '').includes('Oui') ? (
                                  <span className="inline-flex items-center gap-1 bg-emerald-500/20 text-emerald-400 px-3 py-1.5 rounded-lg border border-emerald-500/30 font-black uppercase text-xs tracking-wider shadow-[0_0_10px_rgba(16,185,129,0.2)] animate-pulse">
                                     OUI 🔥
                                  </span>
                               ) : (
                                  <span className="text-slate-600 font-bold text-xs uppercase">Non</span>
                               )}
                            </td>
                            <td className="px-4 py-4 text-center font-mono font-bold text-yellow-400">
                               {opt.odds}
                            </td>
                         </tr>
                      ))}
                   </tbody>
                </table>
             </div>
          </div>

          {/* Analyse Détaillée Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
             <div className="bg-slate-900/60 rounded-[2rem] p-6 md:p-8 border border-white/5 space-y-6">
                <h3 className="text-lg font-black text-white uppercase tracking-widest flex items-center gap-3">
                   <Activity className="text-blue-400" /> Analyse Approfondie
                </h3>
                
                <div className="space-y-4">
                   {[
                      { label: "Forme Récente", content: data.lucarne.detailedAnalysis.form, icon: <TrendingUp size={16} /> },
                      { label: "Attaque / Défense", content: data.lucarne.detailedAnalysis.attackDefense, icon: <ShieldCheck size={16} /> },
                      { label: "Domicile / Extérieur", content: data.lucarne.detailedAnalysis.homeAway, icon: <History size={16} /> },
                      { label: "Stats Clés", content: data.lucarne.detailedAnalysis.keyStats, icon: <Target size={16} /> },
                   ].map((item, i) => (
                      <div key={i} className="bg-black/20 p-4 rounded-xl border border-white/5">
                         <h4 className="text-[11px] font-black text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                            {item.icon} {item.label}
                         </h4>
                         <p className="text-sm text-slate-300 leading-relaxed font-medium">{item.content}</p>
                      </div>
                   ))}
                </div>
             </div>

             <div className="space-y-6">
                <div className="bg-slate-900/60 rounded-[2rem] p-6 md:p-8 border border-white/5 space-y-6">
                   <h3 className="text-lg font-black text-white uppercase tracking-widest flex items-center gap-3">
                      <Zap className="text-yellow-400" /> Contexte & Scénarios
                   </h3>
                   
                   <div className="space-y-4">
                      <div className="bg-black/20 p-4 rounded-xl border border-white/5">
                         <h4 className="text-[11px] font-black text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                            <AlertTriangle size={16} /> Absences & Suspensions
                         </h4>
                         <p className="text-sm text-red-300 leading-relaxed font-medium">{data.lucarne.detailedAnalysis.absences}</p>
                      </div>
                      
                      <div className="bg-black/20 p-4 rounded-xl border border-white/5">
                         <h4 className="text-[11px] font-black text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                            <Flag size={16} /> Facteurs Contextuels
                         </h4>
                         <p className="text-sm text-slate-300 leading-relaxed font-medium">{data.lucarne.detailedAnalysis.context}</p>
                      </div>

                      <div className="bg-gradient-to-br from-indigo-900/20 to-purple-900/20 p-4 rounded-xl border border-indigo-500/20">
                         <h4 className="text-[11px] font-black text-indigo-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                            <Crosshair size={16} /> Scénarios Probables
                         </h4>
                         <div className="flex flex-wrap gap-2">
                            {data.lucarne.detailedAnalysis.scenarios.map((sc, i) => (
                               <span key={i} className="bg-indigo-500/20 text-indigo-200 px-3 py-1.5 rounded-lg text-xs font-bold border border-indigo-500/30">
                                  {sc}
                               </span>
                            ))}
                         </div>
                      </div>
                   </div>
                </div>

                <div className="bg-slate-950/50 rounded-[2rem] p-6 border border-white/5">
                   <h4 className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2">Méthodologie</h4>
                   <p className="text-xs text-slate-500 leading-relaxed italic">
                      {data.lucarne.methodology}
                   </p>
                </div>
             </div>
          </div>
        </div>
      )}

      {/* HISTORICAL TRENDS */}
      {data.historicalTrends && data.historicalTrends.length > 0 && (
        <div className="bg-brand-card rounded-[1.5rem] md:rounded-[2rem] border border-slate-700 p-6 md:p-8 shadow-2xl mx-2 md:mx-0">
          <div className="flex items-center gap-3 md:gap-4 mb-6 pb-4 border-b border-white/5">
            <History className="text-purple-400 md:w-7 md:h-7" size={24} />
            <h3 className="font-black text-white uppercase tracking-[0.1em] md:tracking-[0.2em] text-base md:text-[18px]">Tendances Historiques</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {data.historicalTrends.map((trend, i) => (
              <div key={i} className="bg-slate-900/50 p-5 rounded-2xl border border-slate-800 flex flex-col justify-between">
                <p className="text-slate-300 text-sm font-medium leading-relaxed mb-4">"{trend.description}"</p>
                <div className="flex items-center justify-between mt-auto">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700">
                      <span className="text-xs font-black text-slate-400">{trend.matchesAnalyzed}</span>
                    </div>
                    <span className="text-[10px] uppercase text-slate-500 font-bold tracking-wider">Matchs</span>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-black text-purple-400">{trend.winRate}%</span>
                    <div className="text-[10px] uppercase text-slate-500 font-bold tracking-wider">Taux de Réussite</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PROBABILITY LUCARNE */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 px-2 md:px-0">
        <ProbabilityLucarne probs={data.detailedProbsA} side="A" teamName={data.teamASummary.name} />
        <ProbabilityLucarne probs={data.detailedProbsB} side="B" teamName={data.teamBSummary.name} />
      </div>

      {/* MARKET PROBABILITIES CHART */}
      <div className="px-2 md:px-0 mt-8">
        <MarketProbabilitiesChart 
          probsA={data.detailedProbsA} 
          probsB={data.detailedProbsB} 
          teamA={data.teamASummary.name} 
          teamB={data.teamBSummary.name} 
        />
      </div>

      {/* TACTICAL ANALYSIS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 px-2 md:px-0">
        <TacticalAnalysis team={data.teamASummary} side="A" />
        <TacticalAnalysis team={data.teamBSummary} side="B" />
      </div>

      {/* SCANNER FORME 5 DERNIERS MATCHS */}
      <div className="space-y-6 md:space-y-10 px-2 md:px-0">
        <div className="bg-brand-card rounded-[1.5rem] md:rounded-[2rem] border border-slate-700 shadow-2xl overflow-hidden p-6 md:p-8">
           <div className="flex items-center gap-3 md:gap-4 mb-6 md:mb-8 pb-4 border-b border-white/5">
             <IconLineChart className="text-blue-400 md:w-8 md:h-8" size={24} />
             <h3 className="font-black text-white uppercase tracking-[0.1em] md:tracking-[0.2em] text-base md:text-[18px]">Scanner Forme : Performances Récentes</h3>
           </div>
           
           <AverageStatsComparison 
             last5A={data.last5A || []} 
             last5B={data.last5B || []} 
             teamA={data.teamASummary.name} 
             teamB={data.teamBSummary.name} 
           />

           <RecentFormBarChart 
             last5A={data.last5A || []} 
             last5B={data.last5B || []} 
             teamA={data.teamASummary.name} 
             teamB={data.teamBSummary.name} 
           />

           <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
             <div>
                <h4 className="text-blue-400 font-black uppercase text-sm mb-4 tracking-widest">{data.teamASummary.name}</h4>
                <TeamStatsAverages matches={data.last5A} teamName={data.teamASummary.name} side="A" />
                <div className="bg-slate-800/20 rounded-xl overflow-hidden shadow-inner">
                   <Last5Table matches={data.last5A || []} teamName={data.teamASummary?.name} />
                </div>
             </div>
             <div>
                <h4 className="text-red-400 font-black uppercase text-sm mb-4 tracking-widest">{data.teamBSummary.name}</h4>
                <TeamStatsAverages matches={data.last5B} teamName={data.teamBSummary.name} side="B" />
                <div className="bg-slate-800/20 rounded-xl overflow-hidden shadow-inner">
                   <Last5Table matches={data.last5B || []} teamName={data.teamBSummary?.name} />
                </div>
             </div>
           </div>
        </div>
      </div>

      {/* SCANNER H2H DÉTAILLÉ AVEC DÉCOMPOSITION INDIVIDUELLE */}
      <div className="bg-brand-card rounded-[1.5rem] md:rounded-[2rem] border border-slate-700 shadow-2xl overflow-hidden p-6 md:p-8 mx-2 md:mx-0">
          <div className="flex flex-col md:flex-row items-center justify-between mb-8 pb-6 border-b border-white/5 gap-6">
              <div className="flex items-center gap-4">
                  <div className="p-2 md:p-3 bg-purple-500/20 rounded-xl md:rounded-2xl shadow-lg border border-purple-500/30">
                    <History className="text-purple-400 md:w-8 md:h-8" size={24} />
                  </div>
                  <div>
                      <h3 className="font-black text-white uppercase tracking-[0.1em] md:tracking-[0.2em] text-base md:text-[18px]">Scanner H2H : Breakdown Individuel</h3>
                      <p className="text-slate-500 text-[10px] md:text-xs font-bold uppercase tracking-widest mt-1">Comparatif statistique direct sur les 5 derniers duels</p>
                  </div>
              </div>
              <div className="bg-purple-600 text-white px-6 py-2.5 rounded-full font-black text-xs uppercase tracking-widest shadow-[0_0_15px_rgba(147,51,234,0.5)] border border-purple-400/30 w-full md:w-auto text-center">
                  Bilan: {data.h2hSummary?.record}
              </div>
          </div>

          <H2HSummaryCard 
            matches={h2hMatches} 
            teamA={data.teamASummary.name} 
            teamB={data.teamBSummary.name} 
            record={data.h2hSummary?.record || ''} 
          />

          <H2HIndividualScanner 
            matches={h2hMatches} 
            teamA={data.teamASummary.name} 
            teamB={data.teamBSummary.name} 
          />

          <div className="mt-10 bg-indigo-950/40 p-8 rounded-[2rem] border border-indigo-500/20 shadow-inner relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none group-hover:scale-110 transition-transform duration-700">
                <TrendingUp size={80} className="text-indigo-400" />
              </div>
              <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-indigo-500/20 rounded-lg">
                    <TrendingUp size={20} className="text-indigo-400" />
                  </div>
                  <span className="text-[12px] font-black text-white uppercase tracking-widest">Analyse des Tendances Oracle H2H</span>
              </div>
              <p className="text-slate-300 italic font-bold leading-relaxed text-lg border-l-4 border-indigo-500 pl-6 py-2 bg-indigo-500/5 rounded-r-2xl">
                  "{data.h2hSummary?.trend}"
              </p>
          </div>
      </div>

      {/* VALUE BETS SECTION */}
      {data.safeBets && data.safeBets.length > 0 && (
        <div className="bg-brand-card rounded-[1.5rem] md:rounded-[2rem] border border-slate-700 p-6 md:p-8 shadow-2xl mx-2 md:mx-0">
          <div className="flex items-center gap-3 md:gap-4 mb-6 md:mb-8 pb-4 border-b border-white/5">
            <TrendingUp className="text-emerald-400 md:w-7 md:h-7" size={24} />
            <h3 className="font-black text-white uppercase tracking-[0.1em] md:tracking-[0.2em] text-base md:text-[18px]">Value Bets Identifiés par l'IA</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.safeBets.map((bet, i) => (
              <div key={i} className="bg-slate-900/50 border border-emerald-500/20 rounded-2xl p-6 relative group hover:bg-slate-800/50 transition-all border-l-4 border-l-emerald-500">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-1">Sélection</span>
                    <span className="text-xl font-black text-white uppercase tracking-tighter">{bet.selection}</span>
                  </div>
                  <div className="bg-emerald-500 text-black font-black px-3 py-1 rounded-lg text-lg shadow-lg shadow-emerald-500/20">
                    @{bet.odds}
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500" style={{ width: `${bet.probability}%` }}></div>
                    </div>
                    <span className="text-emerald-400 font-black text-xs font-mono">{bet.probability}%</span>
                  </div>
                  <p className="text-xs text-slate-300 font-bold italic leading-relaxed">
                    "{bet.reason}"
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DATA DUEL & PREDICTIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-10 px-2 md:px-0">
         <div className="lg:col-span-4 bg-brand-card rounded-[1.5rem] md:rounded-[2rem] border border-slate-700 p-6 md:p-8 shadow-2xl h-full">
            <h3 className="font-black text-white mb-8 md:mb-10 flex items-center gap-3 md:gap-4 uppercase tracking-[0.2em] md:tracking-[0.3em] pb-6 border-b border-slate-700 text-[12px] md:text-[14px]">
                <Target size={24} className="text-yellow-500 md:w-7 md:h-7" /> Duel de Données Global
            </h3>
            <div className="space-y-6">
                {data.comparison?.map((row, i) => (
                    <ComparisonBar key={i} row={row} />
                ))}
            </div>
         </div>

         <div className="lg:col-span-8 flex flex-col gap-6 md:gap-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 h-full">
                <div className="bg-brand-card rounded-[2rem] md:rounded-[2.5rem] border border-slate-700 p-8 md:p-10 flex flex-col items-center justify-between text-center shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-indigo-500/30"></div>
                    <div className="w-full">
                        <h3 className="text-slate-400 uppercase text-[12px] md:text-[14px] font-black tracking-[0.2em] md:tracking-[0.4em] mb-6 md:mb-8">Score Exact Oracle</h3>
                        <div className="text-6xl md:text-8xl font-black text-white tracking-tighter mb-6 italic drop-shadow-[0_15px_35px_rgba(255,255,255,0.2)]">{predictionScore}</div>
                        
                        {/* 1X2 Probabilities Visualization */}
                        <div className="w-full mb-6 md:mb-8 px-2 md:px-4">
                            <div className="flex justify-between text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">
                                <span className="truncate max-w-[80px]">{data.teamASummary?.name}</span>
                                <span>Nul</span>
                                <span className="truncate max-w-[80px]">{data.teamBSummary?.name}</span>
                            </div>
                            <div className="flex h-2.5 md:h-3 w-full rounded-full overflow-hidden bg-slate-800 shadow-inner">
                                <div className="h-full bg-blue-500 transition-all duration-1000" style={{ width: `${data.prediction?.probabilities?.homeWin || 0}%` }} title={`Victoire ${data.teamASummary?.name}: ${data.prediction?.probabilities?.homeWin}%`}></div>
                                <div className="h-full bg-slate-500 transition-all duration-1000" style={{ width: `${data.prediction?.probabilities?.draw || 0}%` }} title={`Match Nul: ${data.prediction?.probabilities?.draw}%`}></div>
                                <div className="h-full bg-red-500 transition-all duration-1000" style={{ width: `${data.prediction?.probabilities?.awayWin || 0}%` }} title={`Victoire ${data.teamBSummary?.name}: ${data.prediction?.probabilities?.awayWin}%`}></div>
                            </div>
                            <div className="flex justify-between text-[11px] md:text-xs font-black font-mono text-white mt-2">
                                <span className="text-blue-400">{data.prediction?.probabilities?.homeWin}%</span>
                                <span className="text-slate-400">{data.prediction?.probabilities?.draw}%</span>
                                <span className="text-red-400">{data.prediction?.probabilities?.awayWin}%</span>
                            </div>
                        </div>

                        <div className="bg-slate-900/90 border border-indigo-500/40 rounded-[1.5rem] md:rounded-[2rem] p-4 md:p-6 mt-4 flex items-center justify-between shadow-2xl border-l-8 border-l-indigo-600">
                           <div className="flex items-center gap-3 md:gap-4">
                              <Ban size={24} className="text-indigo-400 md:w-7 md:h-7" />
                              <span className="text-[12px] md:text-[14px] font-black text-indigo-300 uppercase tracking-[0.2em] md:tracking-[0.3em]">Pas de Nul (12)</span>
                           </div>
                           <div className="text-2xl md:text-4xl font-black text-white font-mono tracking-tighter">{(data.prediction?.probabilities?.noDraw || 0).toFixed(1)}%</div>
                        </div>
                        <div className="text-left mt-8 md:mt-10 mb-4 px-4 md:px-6">
                            <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                                <Activity size={14} className="text-blue-400" />
                                Modèle de Prédiction Avancé
                            </h4>
                            <p className="text-xs md:text-sm text-slate-300 leading-relaxed italic font-bold opacity-90 border-t border-white/5 pt-4">
                                "{predictionReasoning}"
                            </p>
                        </div>
                    </div>
                </div>

                <div className="bg-brand-card rounded-[2.5rem] border border-slate-700 p-8 shadow-2xl">
                    <h3 className="font-black text-emerald-400 mb-8 uppercase tracking-[0.3em] flex items-center gap-4 text-[14px]">
                        <CheckCircle2 className="text-emerald-400" size={24} /> Autres Conseils & Opportunités
                    </h3>
                    <div className="space-y-4">
                        {data.tips?.map((tip, i) => {
                            const reason = tip.reason || '';
                            const market = tip.market || '';
                            const isHot = reason.includes('80%') || reason.includes('90%') || market.toLowerCase().includes('tir') || market.toLowerCase().includes('corner') || market.toLowerCase().includes('but') || market.toLowerCase().includes('shot') || market.toLowerCase().includes('goal');
                            
                            if (isHot) return null;

                            return (
                            <div key={i} className="bg-black/40 border border-emerald-500/20 border-l-emerald-500 rounded-2xl p-5 group hover:bg-black/60 transition-all border-l-4 shadow-xl relative overflow-hidden">
                                <div className="flex items-center justify-between mb-2 mt-1">
                                    <span className="text-white font-black text-lg uppercase tracking-tighter">{market}</span>
                                    <div className="flex items-center gap-3">
                                        <div className="flex gap-1" title={`Confiance: ${tip.confidence}/5`}>
                                            {[...Array(5)].map((_, c) => (
                                                <div 
                                                    key={c} 
                                                    className={`w-1.5 h-1.5 rounded-full ${c < tip.confidence ? 'bg-emerald-400 shadow-[0_0_5px_rgba(52,211,153,0.8)]' : 'bg-slate-800'}`}
                                                />
                                            ))}
                                        </div>
                                        <span className="text-xs bg-emerald-500 text-black font-black px-3 py-1 rounded-lg">@{tip.odds}</span>
                                    </div>
                                </div>
                                <p className="text-xs text-emerald-100/70 font-bold italic">"{reason}"</p>
                            </div>
                        )})}
                        {data.tips?.every(tip => {
                             const r = (tip.reason || '').toLowerCase();
                             const m = (tip.market || '').toLowerCase();
                             return r.includes('80%') || r.includes('90%') || m.includes('tir') || m.includes('corner') || m.includes('but') || m.includes('shot') || m.includes('goal');
                        }) && (
                            <div className="text-center py-10 text-slate-500 italic font-bold">
                                Tous les conseils sont dans la section Haute Valeur.
                            </div>
                        )}
                    </div>
                </div>
            </div>
         </div>
      </div>
    </div>
  );
};

export default AnalysisDisplay;
