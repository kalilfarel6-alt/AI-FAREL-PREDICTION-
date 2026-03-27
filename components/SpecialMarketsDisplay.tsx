import React, { useState, useMemo } from 'react';
import { CouponData, CouponBet } from '../types';
import { 
  Target, Flag, Goal, Activity, 
  Copy, Check, Clock, Filter, 
  ChevronDown, ChevronUp, Search, Zap,
  TrendingUp, ShieldAlert, Crosshair,
  Flame, Sparkles, Ban
} from 'lucide-react';

interface SpecialMarketsDisplayProps {
  data: CouponData;
}

const SpecialMarketsDisplay: React.FC<SpecialMarketsDisplayProps> = ({ data }) => {
  const [filterType, setFilterType] = useState<string>('All');
  const [filterConfidence, setFilterConfidence] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'odds' | 'probability'>('probability');
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const marketIcons: Record<string, any> = {
    'BTTS': <Flame size={20} className="text-orange-500" />,
    'Corners': <Flag size={20} className="text-cyan-400" />,
    'Shots': <Crosshair size={20} className="text-amber-400" />,
    'Goals': <Sparkles size={20} className="text-emerald-400" />,
    'NoDraw': <Ban size={20} className="text-indigo-400" />,
    'Default': <Activity size={20} className="text-slate-400" />
  };

  const filteredBets = useMemo(() => {
    if (!data?.bets) return [];
    let result = data.bets;
    
    if (filterType !== 'All') {
      result = result.filter(b => b.marketType === filterType);
    }

    if (filterConfidence !== 'All') {
      result = result.filter(b => b.confidence === filterConfidence);
    }

    // Sorting
    result = [...result].sort((a, b) => {
      if (sortBy === 'odds') {
        return (b.odds || 0) - (a.odds || 0); // Descending odds
      } else {
        return (b.probability || 0) - (a.probability || 0); // Descending probability
      }
    });

    return result;
  }, [data.bets, filterType, filterConfidence, sortBy]);

  const handleCopy = () => {
    if (!data?.bets) return;
    const text = `🎯 PROBET EXPERT - ULTRA STATS (${data.date || 'Aujourd\'hui'})\n` + 
      data.bets.map(b => `• [${b.marketType}] ${b.match}: ${b.selection} @${b.odds}`).join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full max-w-6xl mx-auto animate-slide-up pb-20 px-4">
      {/* Hero Header */}
      <div className="relative rounded-[3rem] overflow-hidden mb-12 shadow-[0_50px_100px_rgba(0,0,0,0.6)] border border-slate-700/50">
        <div className="absolute inset-0 bg-gradient-to-br from-[#1a2340] via-[#0a0e17] to-[#1e1b4b]"></div>
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-15"></div>
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-600/10 blur-[120px] rounded-full -mr-64 -mt-64"></div>
        
        <div className="relative p-10 md:p-16 flex flex-col md:flex-row items-center justify-between gap-10">
          <div className="text-center md:text-left">
            <div className="inline-flex items-center gap-3 px-5 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 mb-8">
              <Zap size={18} className="text-indigo-400 fill-indigo-400" />
              <span className="text-[12px] font-black text-indigo-400 uppercase tracking-[0.4em]">Engine Oracle v5.0</span>
            </div>
            <h2 className="text-5xl md:text-6xl font-black text-white italic tracking-tighter uppercase mb-6 leading-none drop-shadow-2xl">
              Ticket <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">Oracle</span>
            </h2>
            <p className="text-slate-300 text-base font-bold max-w-xl leading-relaxed opacity-90">
              Analyse prédictive focalisée sur les marchés de volume : <span className="text-orange-400">BTTS</span>, <span className="text-cyan-400">Corners</span>, <span className="text-amber-400">Tirs</span> et <span className="text-indigo-400">Pas de Nul (12)</span>.
            </p>
          </div>
          
          <div className="bg-slate-900/70 backdrop-blur-2xl p-10 rounded-[2.5rem] border border-white/10 shadow-inner min-w-[280px] text-center">
             <span className="text-[12px] font-black text-slate-500 uppercase tracking-[0.3em] block mb-3">Cote Oracle</span>
             <div className="text-6xl font-black text-white font-mono tracking-tighter mb-4">
                {Number(data?.totalOdds || 0).toFixed(2)}
             </div>
             <div className="text-[12px] bg-emerald-500/20 text-emerald-400 font-black px-5 py-2 rounded-full border border-emerald-500/30 inline-block uppercase tracking-widest">
                FIABILITÉ DATA: 88%
             </div>
          </div>
        </div>

        {/* Filter Navigation */}
        <div className="relative bg-black/50 backdrop-blur-md border-t border-slate-700/50 p-6 flex flex-col gap-6">
            {/* Market Type Filters */}
            <div className="flex flex-wrap gap-4 justify-center">
              {[
                { id: 'All', label: 'Tout le scanner', icon: <Activity size={16} /> },
                { id: 'BTTS', label: 'BTTS / No BTTS', icon: <Flame size={16} /> },
                { id: 'Corners', label: 'Corners Pro', icon: <Flag size={16} /> },
                { id: 'Shots', label: 'Volume de Tirs', icon: <Target size={16} /> },
                { id: 'Goals', label: 'Buts', icon: <Sparkles size={16} /> },
                { id: 'NoDraw', label: 'Pas de Nul (12)', icon: <Ban size={16} /> }
              ].map(t => (
                <button 
                  key={t.id}
                  onClick={() => setFilterType(t.id)}
                  className={`flex items-center gap-3 px-8 py-3.5 rounded-2xl text-[12px] font-black uppercase tracking-widest transition-all duration-500 ${filterType === t.id ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-600/40 translate-y-[-4px]' : 'bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-700'}`}
                >
                  {t.icon} {t.label}
                </button>
              ))}
            </div>

            {/* Confidence & Sort Filters */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 border-t border-white/5 pt-6">
                
                {/* Confidence */}
                <div className="flex flex-wrap gap-3 justify-center">
                   <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest self-center mr-2">Niveau de Confiance :</span>
                   {['All', 'High', 'Medium', 'Risky'].map(conf => (
                     <button
                        key={conf}
                        onClick={() => setFilterConfidence(conf)}
                        className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${filterConfidence === conf ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/20' : 'bg-slate-800 text-slate-500 hover:text-slate-300'}`}
                     >
                        {conf === 'All' ? 'TOUT' : conf}
                     </button>
                   ))}
                </div>

                {/* Sorting */}
                <div className="flex items-center gap-3">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Trier par :</span>
                    <div className="flex bg-slate-800 p-1 rounded-xl">
                        <button 
                            onClick={() => setSortBy('probability')}
                            className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${sortBy === 'probability' ? 'bg-indigo-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                        >
                            Probabilité
                        </button>
                        <button 
                            onClick={() => setSortBy('odds')}
                            className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${sortBy === 'odds' ? 'bg-indigo-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                        >
                            Cote
                        </button>
                    </div>
                </div>
            </div>
        </div>
      </div>

      {/* Grid of Results */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredBets.map((bet, idx) => (
          <div 
            key={idx}
            className={`group relative bg-[#141b2e]/60 backdrop-blur-xl border border-slate-700/50 hover:border-indigo-500/50 rounded-[2rem] transition-all duration-500 overflow-hidden shadow-xl ${expandedIndex === idx ? 'ring-4 ring-indigo-500/20 bg-[#1a2340]' : ''}`}
          >
            {/* Market Type Accent */}
            <div className={`absolute top-0 left-0 w-2 h-full ${bet.marketType === 'BTTS' ? 'bg-orange-500' : bet.marketType === 'Corners' ? 'bg-cyan-500' : bet.marketType === 'Shots' ? 'bg-amber-500' : bet.marketType === 'NoDraw' ? 'bg-indigo-500' : 'bg-emerald-500'}`}></div>

            <div className="p-8">
              <div className="flex justify-between items-start mb-8">
                <div className="flex items-center gap-5">
                  <div className="p-4 bg-slate-900 rounded-2xl border border-slate-700 shadow-2xl group-hover:scale-110 transition-transform">
                    {marketIcons[bet.marketType || 'Default']}
                  </div>
                  <div>
                    <span className="text-[12px] font-black text-slate-500 uppercase tracking-[0.3em] block mb-1.5">{bet.league}</span>
                    <h4 className="text-white font-black text-base leading-tight max-w-[160px] truncate uppercase tracking-tight">{bet.match}</h4>
                  </div>
                </div>
                <div className="bg-slate-900 px-4 py-2.5 rounded-xl border border-slate-700 text-indigo-400 font-black font-mono text-lg shadow-2xl">
                  {Number(bet.odds || 0).toFixed(2)}
                </div>
              </div>

              <div className="flex items-center justify-between bg-slate-800/40 p-5 rounded-2xl border border-slate-700/30 mb-6 shadow-inner">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Pronostic</span>
                    <span className="text-sm font-black text-white uppercase tracking-tighter border-b border-indigo-500/30 inline-block">{bet.selection}</span>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Indice Conf.</span>
                    <span className={`text-[12px] font-black uppercase tracking-widest ${bet.confidence === 'High' ? 'text-emerald-400' : 'text-yellow-400'}`}>{bet.confidence}</span>
                  </div>
              </div>

              <button 
                onClick={() => setExpandedIndex(expandedIndex === idx ? null : idx)}
                className="w-full py-4 bg-slate-800/50 hover:bg-slate-700/50 rounded-2xl text-[12px] font-black text-slate-300 hover:text-white uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-3 shadow-lg"
              >
                {expandedIndex === idx ? (
                  <>FERMER <ChevronUp size={18} /></>
                ) : (
                  <>DÉCRYPTAGE IA <ChevronDown size={18} /></>
                )}
              </button>

              {expandedIndex === idx && (
                <div className="mt-6 pt-6 border-t border-slate-700/50 animate-fade-in">
                  <div className="flex items-start gap-4 bg-slate-900/60 p-6 rounded-2xl border border-slate-700/30 shadow-2xl">
                    <TrendingUp size={22} className="text-indigo-400 mt-1 shrink-0" />
                    <p className="text-sm text-slate-200 leading-relaxed font-bold italic opacity-90">
                      "{bet.analysis}"
                    </p>
                  </div>
                  <div className="mt-6 flex justify-between items-center px-2">
                    <span className="text-[12px] text-slate-500 font-black flex items-center gap-2 uppercase tracking-widest">
                      <Clock size={12} /> {bet.time}
                    </span>
                    <div className="flex gap-1.5">
                       {[...Array(3)].map((_, i) => (
                         <div key={i} className={`w-2.5 h-2.5 rounded-full ${i < (bet.confidence === 'High' ? 3 : 2) ? 'bg-indigo-500 shadow-[0_0_8px_rgba(90,122,255,0.6)]' : 'bg-slate-700'}`}></div>
                       ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {filteredBets.length === 0 && (
        <div className="text-center py-40 bg-slate-900/30 rounded-[4rem] border-4 border-dashed border-slate-800/50">
          <Activity size={60} className="text-slate-700 mx-auto mb-8 opacity-20" />
          <h3 className="text-2xl font-black text-slate-500 uppercase tracking-[0.4em]">ZONE VIDE</h3>
          <p className="text-slate-600 text-base mt-4 font-bold">L'algorithme n'a détecté aucune anomalie statistique pour ce filtre.</p>
        </div>
      )}

      {/* Primary Action Button */}
      <div className="mt-20 flex flex-col items-center">
         <button 
           onClick={handleCopy}
           className={`group relative flex items-center gap-5 px-16 py-8 rounded-[2rem] font-black text-base uppercase tracking-[0.3em] transition-all duration-500 shadow-[0_30px_60px_rgba(0,0,0,0.4)] active:scale-95 ${copied ? 'bg-emerald-600 text-white shadow-emerald-500/30' : 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-indigo-500/30'}`}
         >
           <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity rounded-[2rem]"></div>
           {copied ? <Check size={28} className="animate-bounce" /> : <Copy size={28} className="group-hover:rotate-12 transition-transform" />}
           {copied ? 'TICKET COPIÉ !' : 'COPIER LE TICKET ORACLE'}
         </button>
         
         <div className="mt-16 p-10 bg-slate-900/50 backdrop-blur-3xl border border-slate-700/50 rounded-[3rem] flex flex-col md:flex-row items-center gap-8 max-w-3xl text-center md:text-left shadow-2xl transition-all hover:bg-slate-900/70">
            <div className="shrink-0 w-20 h-20 bg-red-500/10 rounded-3xl items-center justify-center border border-red-500/20 flex">
              <ShieldAlert className="text-red-500" size={36} />
            </div>
            <div>
               <h5 className="text-red-400 font-black text-sm uppercase tracking-[0.3em] mb-3">AVERTISSEMENT DE VARIANCE</h5>
               <p className="text-[12px] text-slate-400 leading-relaxed font-black uppercase tracking-[0.1em] opacity-80">
                Les marchés de volume (tirs, corners) présentent une volatilité intrinsèque élevée. Ce ticket est optimisé via le Big Data mais n'élimine pas le facteur chance. Jouez de manière responsable.
               </p>
            </div>
         </div>
      </div>
    </div>
  );
};

export default SpecialMarketsDisplay;