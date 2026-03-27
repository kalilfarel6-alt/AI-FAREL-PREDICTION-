
import React, { useState, useMemo } from 'react';
import { CouponData, CouponBet } from '../types';
import { 
  Ticket, Copy, Share2, ShieldCheck, 
  Calendar, Clock, Info, Zap, 
  ChevronDown, Filter, ArrowUpDown, 
  Check, ChevronUp, Trophy, Search, Target
} from 'lucide-react';

interface CouponDisplayProps {
  data: CouponData;
}

type SortOption = 'odds-desc' | 'odds-asc' | 'confidence' | 'time' | 'selection' | 'prob-desc' | 'prob-asc';

const CouponDisplay: React.FC<CouponDisplayProps> = ({ data }) => {
  const [filterLeague, setFilterLeague] = useState<string>('All');
  const [filterConfidence, setFilterConfidence] = useState<string>('All');
  const [sortBy, setSortBy] = useState<SortOption>('time');
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [showAllAnalyses, setShowAllAnalyses] = useState(false);
  const [copied, setCopied] = useState(false);

  // Extract unique leagues for the filter
  const leagues = useMemo(() => {
    const uniqueLeagues = new Set(data.bets.map(b => b.league));
    return ['All', ...Array.from(uniqueLeagues)].sort();
  }, [data.bets]);

  // Filter and Sort bets
  const processedBets = useMemo(() => {
    let result = [...data.bets];
    
    if (filterLeague !== 'All') {
      result = result.filter(b => b.league === filterLeague);
    }

    if (filterConfidence !== 'All') {
      result = result.filter(b => b.confidence?.toLowerCase() === filterConfidence.toLowerCase());
    }

    result.sort((a, b) => {
      switch (sortBy) {
        case 'odds-desc': return b.odds - a.odds;
        case 'odds-asc': return a.odds - b.odds;
        case 'prob-desc': return (b.probability || 0) - (a.probability || 0);
        case 'prob-asc': return (a.probability || 0) - (b.probability || 0);
        case 'confidence': {
          const rank: Record<string, number> = { 'high': 3, 'medium': 2, 'risky': 1 };
          return (rank[b.confidence?.toLowerCase()] || 0) - (rank[a.confidence?.toLowerCase()] || 0);
        }
        case 'selection': return a.selection.localeCompare(b.selection);
        case 'time': return a.time.localeCompare(b.time);
        default: return 0;
      }
    });

    return result;
  }, [data.bets, filterLeague, filterConfidence, sortBy]);

  const handleCopyTicket = () => {
    const ticketText = `🎫 PROBET AI - ${data.title || 'COMBINÉ MATCHS'}\n📅 Date: ${data.date}\n📈 Cote Totale: ${data.totalOdds}\n💰 Gain Potentiel: ${data.potentialPayout}\n\n` + 
      data.bets.map((b, i) => `${i+1}. [${b.league}] ${b.match} (${b.time}) -> ${b.selection} @${b.odds}`).join('\n') +
      `\n\nOptimisé par ProBet Oracle.`;
    
    navigator.clipboard.writeText(ticketText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const toggleExpand = (index: number) => {
    setExpandedIndex(expandedIndex === index ? null : index);
  };

  return (
    <div className="w-full max-w-2xl mx-auto animate-slide-up pb-20 px-4">
      
      {/* Header Status */}
      <div className="flex items-center justify-between bg-gradient-to-r from-blue-700 to-indigo-800 rounded-t-3xl p-4 md:p-5 px-6 md:px-8 shadow-2xl border-b border-white/10">
          <div className="flex items-center gap-2 md:gap-3">
            <Zap size={20} className="text-yellow-400 animate-pulse fill-yellow-400 md:w-6 md:h-6" />
            <span className="text-white font-black text-sm md:text-base uppercase tracking-[0.1em] md:tracking-[0.2em]">Matchs du Jour</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[10px] md:text-[12px] font-black text-blue-100 uppercase bg-blue-900/40 px-3 md:px-4 py-1.5 md:py-2 rounded-full border border-blue-400/30 tracking-widest">
              {data.date}
            </span>
          </div>
      </div>

      {/* Control Bar (Filters & Sorting) */}
      <div className="bg-slate-900 border-x border-slate-700 p-4 px-6 md:px-8 flex flex-wrap items-center justify-between gap-3 md:gap-5">
          <div className="flex items-center gap-2 md:gap-3 flex-1 min-w-[140px] md:min-w-[180px]">
            <Filter size={16} className="text-slate-500 md:w-[18px] md:h-[18px]" />
            <select 
              value={filterLeague}
              onChange={(e) => setFilterLeague(e.target.value)}
              className="bg-slate-800 text-slate-300 text-[10px] md:text-[12px] font-black uppercase tracking-widest rounded-xl border border-slate-700 px-3 md:px-4 py-2.5 md:py-3 outline-none focus:border-blue-500 transition-colors w-full cursor-pointer"
            >
              {leagues.map(l => <option key={l} value={l}>{l === 'All' ? 'Tous les Championnats' : l}</option>)}
            </select>
          </div>

          <div className="flex items-center gap-2 md:gap-3 flex-1 min-w-[140px] md:min-w-[180px]">
            <ShieldCheck size={16} className="text-slate-500 md:w-[18px] md:h-[18px]" />
            <select 
              value={filterConfidence}
              onChange={(e) => setFilterConfidence(e.target.value)}
              className="bg-slate-800 text-slate-300 text-[10px] md:text-[12px] font-black uppercase tracking-widest rounded-xl border border-slate-700 px-3 md:px-4 py-2.5 md:py-3 outline-none focus:border-blue-500 transition-colors w-full cursor-pointer"
            >
              <option value="All">Toutes Confiances</option>
              <option value="High">Confiance High</option>
              <option value="Medium">Confiance Medium</option>
              <option value="Risky">Confiance Risky</option>
            </select>
          </div>
          
          <div className="flex items-center gap-2 md:gap-3 flex-1 min-w-[140px] md:min-w-[180px]">
            <ArrowUpDown size={16} className="text-slate-500 md:w-[18px] md:h-[18px]" />
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="bg-slate-800 text-slate-300 text-[10px] md:text-[12px] font-black uppercase tracking-widest rounded-xl border border-slate-700 px-3 md:px-4 py-2.5 md:py-3 outline-none focus:border-blue-500 transition-colors w-full cursor-pointer"
            >
              <option value="time">Trier par Heure</option>
              <option value="odds-desc">Cotes Maximales</option>
              <option value="odds-asc">Cotes Minimales</option>
              <option value="prob-desc">Probabilité (Haute)</option>
              <option value="prob-asc">Probabilité (Basse)</option>
              <option value="confidence">Fiabilité Maximale</option>
            </select>
          </div>

          <button 
            onClick={() => setShowAllAnalyses(!showAllAnalyses)}
            className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-black text-[10px] md:text-[11px] uppercase tracking-widest transition-all duration-300 flex-1 min-w-[140px] md:min-w-[180px] border ${showAllAnalyses ? 'bg-indigo-600 text-white border-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.4)]' : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700 hover:text-white'}`}
          >
            <Info size={16} /> {showAllAnalyses ? 'Masquer Analyses' : 'Afficher Analyses'}
          </button>
      </div>

      {/* Strategy Info */}
      <div className="bg-emerald-950/40 border-x border-emerald-500/30 p-4 md:p-6 flex items-start gap-4 md:gap-5 backdrop-blur-xl shadow-inner">
        <div className="bg-emerald-500/20 p-2 md:p-3 rounded-xl border border-emerald-500/30 shadow-lg">
          <ShieldCheck className="text-emerald-400 shrink-0 md:w-7 md:h-7" size={20} />
        </div>
        <div className="flex-1">
          <h4 className="text-emerald-400 font-black text-[10px] md:text-[12px] uppercase tracking-[0.1em] md:tracking-[0.2em] mb-1 md:mb-2">Analyse Strategique Oracle</h4>
          <p className="text-emerald-100/70 text-xs md:text-sm leading-relaxed font-bold italic">
            "{data.strategy}"
          </p>
        </div>
      </div>

      {/* The Ticket Design */}
      <div className="bg-white text-slate-900 rounded-b-3xl overflow-hidden shadow-[0_40px_100px_rgba(0,0,0,0.6)] relative border-x border-b border-slate-200 mx-1 sm:mx-0">
        
        {/* Side Perforations (Left & Right) */}
        <div className="absolute top-0 bottom-0 -left-1.5 md:-left-2 w-3 md:w-4 flex flex-col justify-evenly py-8 md:py-12 z-20 pointer-events-none">
            {[...Array(8)].map((_, i) => (
                <div key={`l-${i}`} className="w-3 md:w-4 h-3 md:h-4 rounded-full bg-[#0f172a] mb-6 md:mb-8"></div>
            ))}
        </div>
        <div className="absolute top-0 bottom-0 -right-1.5 md:-right-2 w-3 md:w-4 flex flex-col justify-evenly py-8 md:py-12 z-20 pointer-events-none">
            {[...Array(8)].map((_, i) => (
                <div key={`r-${i}`} className="w-3 md:w-4 h-3 md:h-4 rounded-full bg-[#0f172a] mb-6 md:mb-8"></div>
            ))}
        </div>

        {/* Top Decorative Perforation */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-3 md:h-4 bg-slate-900 flex justify-between px-4 z-10">
            {[...Array(20)].map((_, i) => (
                <div key={i} className="w-0.5 md:w-1 h-0.5 md:h-1 rounded-full bg-slate-600/50 mt-1 md:mt-1.5"></div>
            ))}
        </div>

        {/* Ticket Header Content */}
        <div className="bg-slate-900 text-white pt-10 md:pt-12 pb-8 md:pb-10 px-6 md:px-8 text-center border-b-4 border-dashed border-slate-800 relative">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-800 to-transparent opacity-60"></div>
          <div className="relative z-10">
            <h2 className="text-2xl md:text-4xl font-black uppercase tracking-tighter italic mb-2 text-transparent bg-clip-text bg-gradient-to-b from-white to-slate-400 drop-shadow-2xl">
              {data.title || "TICKET EXPERT"}
            </h2>
            <div className="flex justify-center items-center gap-3 md:gap-4 text-slate-400 text-[10px] md:text-[12px] mt-3 md:mt-4 font-black tracking-widest">
              <span className="bg-slate-800 px-2.5 md:px-3 py-1 md:py-1.5 rounded-lg border border-slate-700">DATA SCANNER v4.0</span>
              <span className="w-1 md:w-1.5 h-1 md:h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
              <span>VÉRIFIÉ À 100%</span>
            </div>
          </div>
        </div>

        {/* Bets List */}
        <div className="p-4 md:p-6 pb-2 relative max-h-[500px] md:max-h-[600px] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-300 scroll-smooth bg-slate-50/50">
          {processedBets.length > 0 ? (
            processedBets.map((bet, index) => {
              const isExpanded = expandedIndex === index || showAllAnalyses;
              return (
                <div 
                  key={index} 
                  onClick={() => !showAllAnalyses && toggleExpand(index)}
                  className={`group flex flex-col p-5 mb-4 border-2 rounded-2xl transition-all duration-300 cursor-pointer relative overflow-hidden ${
                    isExpanded 
                      ? 'bg-white border-indigo-500 shadow-[0_10px_30px_rgba(99,102,241,0.15)] scale-[1.01] z-10' 
                      : 'bg-white border-slate-200 hover:border-indigo-300 hover:shadow-lg hover:-translate-y-0.5'
                  }`}
                >
                  {/* Decorative "cut" marks on the card sides */}
                  <div className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 bg-slate-50 rounded-full border border-slate-200"></div>
                  <div className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 bg-slate-50 rounded-full border border-slate-200"></div>

                  <div className="flex justify-between items-start pl-2">
                    <div className="flex flex-col min-w-0 flex-1 pr-6">
                        <div className="flex items-center gap-3 mb-2 flex-wrap">
                          <span className="text-[11px] font-black text-indigo-700 uppercase tracking-[0.2em] bg-indigo-50 px-2.5 py-1 rounded border border-indigo-100/50">
                            {bet.league}
                          </span>
                          <span className="text-[11px] font-black text-slate-400 flex items-center gap-1.5">
                            <Clock size={12} /> {bet.time}
                          </span>
                          <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded border ${
                            bet.confidence?.toLowerCase() === 'high' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' :
                            bet.confidence?.toLowerCase() === 'medium' ? 'bg-yellow-100 text-yellow-700 border-yellow-200' :
                            bet.confidence?.toLowerCase() === 'risky' ? 'bg-red-100 text-red-700 border-red-200' :
                            'bg-slate-100 text-slate-700 border-slate-200'
                          }`}>
                            {bet.confidence || 'Medium'}
                          </span>
                        </div>
                        <span className="font-black text-lg text-slate-900 truncate tracking-tight group-hover:text-indigo-900 transition-colors">{bet.match}</span>
                    </div>
                    <div className={`bg-slate-50 text-slate-900 font-mono font-black text-xl px-5 py-2 rounded-xl border-2 transition-all duration-300 ${isExpanded ? 'border-indigo-500 text-indigo-600 bg-indigo-50' : 'border-slate-200 group-hover:border-indigo-200'}`}>
                        {Number(bet.odds || 0).toFixed(2)}
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between mt-4 pl-2">
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-slate-700 font-black uppercase tracking-widest border-b-2 border-slate-100 pb-0.5 group-hover:border-indigo-100 transition-colors">
                          {bet.selection}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                       {isExpanded ? <ChevronUp size={20} className="text-indigo-600" /> : <ChevronDown size={20} className="text-slate-300 group-hover:text-indigo-500" />}
                    </div>
                  </div>

                  {/* Expanded Analysis */}
                  {isExpanded && (
                    <div className="mt-5 p-6 bg-slate-900 text-white rounded-3xl shadow-2xl animate-fade-in border-2 border-indigo-500/40 relative overflow-hidden">
                       <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                          <Search size={60} />
                       </div>
                       <div className="flex items-start gap-4 relative z-10">
                          <div className="bg-indigo-600/30 p-3 rounded-2xl shadow-inner">
                            {/* Fixed: Added missing Target import from lucide-react */}
                            <Target size={24} className="text-indigo-400" />
                          </div>
                          <div>
                            <h5 className="text-[12px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-2">DÉCRYPTAGE TACTIQUE</h5>
                            <p className="text-sm text-slate-200 leading-relaxed font-bold italic opacity-90">
                              "{bet.analysis}"
                            </p>
                            <div className="mt-4 flex items-center gap-3">
                               <span className={`text-[10px] px-4 py-1.5 rounded-full font-black uppercase border tracking-widest ${
                                 bet.confidence?.toLowerCase() === 'high' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' :
                                 bet.confidence?.toLowerCase() === 'medium' ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' :
                                 bet.confidence?.toLowerCase() === 'risky' ? 'bg-red-500/20 text-red-400 border-red-500/30' :
                                 'bg-slate-500/20 text-slate-400 border-slate-500/30'
                               }`}>
                                 INDICE DE CONFIANCE: {bet.confidence || 'Medium'}
                               </span>
                            </div>
                          </div>
                       </div>
                    </div>
                  )}
                </div>
              )
            })
          ) : (
            <div className="text-center py-32 text-slate-300 font-black italic tracking-widest px-10 text-xl opacity-20 uppercase">
               SCANNER VIDE POUR CETTE ZONE.
            </div>
          )}
        </div>

        {/* Ticket Footer */}
        <div className="bg-slate-50 p-6 md:p-8 border-t-4 border-dashed border-slate-200">
           <div className="space-y-4 md:space-y-5 mb-6 md:mb-8">
             <div className="flex justify-between items-center">
                <span className="text-slate-500 font-black uppercase text-[10px] md:text-[12px] tracking-[0.2em] md:tracking-[0.3em]">Cote Totale</span>
                <span className="text-slate-900 font-black text-2xl md:text-4xl font-mono tracking-tighter">
                  {Number(data.totalOdds || 0).toFixed(2)}
                </span>
             </div>
             <div className="flex justify-between items-center bg-emerald-100/60 p-4 md:p-6 rounded-2xl md:rounded-3xl border-2 border-emerald-200 shadow-inner">
                <div className="flex flex-col">
                  <span className="text-emerald-900 font-black uppercase text-[10px] md:text-[12px] tracking-[0.1em] md:tracking-[0.2em] mb-1">Gain Potentiel</span>
                  <span className="text-[9px] md:text-[10px] text-emerald-600 uppercase font-black italic">(Mise 10€)</span>
                </div>
                <span className="text-emerald-700 font-black text-3xl md:text-5xl font-mono drop-shadow-xl">
                  {data.potentialPayout}
                </span>
             </div>
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
              <button 
                onClick={handleCopyTicket}
                className={`group flex items-center justify-center gap-2 md:gap-3 py-4 md:py-5 rounded-xl md:rounded-2xl font-black text-sm md:text-base uppercase tracking-[0.1em] md:tracking-[0.2em] transition-all duration-300 active:scale-95 shadow-2xl ${copied ? 'bg-emerald-600 text-white' : 'bg-slate-900 text-white hover:bg-slate-800'}`}
              >
                 {copied ? <Check size={20} className="md:w-6 md:h-6" /> : <Copy size={20} className="group-hover:rotate-12 transition-transform md:w-6 md:h-6" />}
                 {copied ? 'COPIÉ !' : 'COPIER'}
              </button>
              <button className="group flex items-center justify-center gap-2 md:gap-3 bg-indigo-600 text-white py-4 md:py-5 rounded-xl md:rounded-2xl font-black text-sm md:text-base uppercase tracking-[0.1em] md:tracking-[0.2em] hover:bg-indigo-700 transition-all active:scale-95 shadow-2xl shadow-indigo-600/40">
                 <Share2 size={20} className="group-hover:scale-110 transition-transform md:w-6 md:h-6" /> PARTAGER
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};

export default CouponDisplay;
