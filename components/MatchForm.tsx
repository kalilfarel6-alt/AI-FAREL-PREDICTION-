
import React, { useState } from 'react';
import { MatchInput } from '../types';
import { Sparkles, RefreshCw, Trophy, Target } from 'lucide-react';
import Skeleton from './Skeleton';

interface MatchFormProps {
  onAnalyze: (input: MatchInput) => void;
  onAnalyzeTeam: (team: string) => void;
  isLoading: boolean;
  suggestions: string[];
  isFetchingSuggestions: boolean;
  onRefreshSuggestions: () => void;
}

const MatchForm: React.FC<MatchFormProps> = ({ 
  onAnalyze, 
  onAnalyzeTeam,
  isLoading, 
  suggestions, 
  isFetchingSuggestions, 
  onRefreshSuggestions 
}) => {
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<'match' | 'team'>('match');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      if (mode === 'match') {
        onAnalyze({ query });
      } else {
        onAnalyzeTeam(query);
      }
    }
  };

  const handleSuggestionClick = (matchName: string) => {
    setQuery(matchName);
    if (mode === 'match') {
      onAnalyze({ query: matchName });
    } else {
      // If in team mode, clicking a match suggestion might be confusing, 
      // but let's assume they want the first team or just switch mode
      const teams = matchName.split(/vs| - /i);
      if (teams.length > 0) {
        const team = teams[0].trim();
        setQuery(team);
        onAnalyzeTeam(team);
      }
    }
  };

  return (
    <div className="w-full max-w-[800px] mx-auto mb-16 animate-fade-in">
      {/* Mode Toggle */}
      <div className="flex justify-center mb-8">
        <div className="bg-[#141b2e] p-1.5 rounded-2xl border border-[#2a3560] flex gap-2 shadow-xl">
          <button
            onClick={() => setMode('match')}
            className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
              mode === 'match' 
                ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20' 
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            Analyse de Match
          </button>
          <button
            onClick={() => setMode('team')}
            className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
              mode === 'team' 
                ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20' 
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            Stats d'Équipe
          </button>
        </div>
      </div>

      {/* Search Container */}
      <div className="relative mb-12">
        <div className="absolute -top-7 left-8 flex items-center gap-3">
           <Target size={18} className="text-brand-accent animate-pulse" />
           <span className="text-[12px] font-black text-brand-accent uppercase tracking-[0.3em]">
             {mode === 'match' ? 'Scanner Oracle - Session du Jour' : 'Base de Données - Statistiques Avancées'}
           </span>
        </div>
        
        <form onSubmit={handleSubmit} className="flex flex-col md:flex-row bg-[#141b2e] border border-[#2a3560] rounded-[40px] md:rounded-[60px] overflow-hidden shadow-[0_30px_70px_rgba(0,0,0,0.6)] transition-all duration-500 hover:border-[#5a7aff] focus-within:border-[#5a7aff] focus-within:ring-2 ring-[#5a7aff]/20">
          <div className="flex-1 relative">
             <i className="fa-solid fa-magnifying-glass absolute left-8 top-1/2 -translate-y-1/2 text-[#6b7aa3] text-xl pointer-events-none hidden md:block"></i>
             <input 
               type="text" 
               value={query}
               onChange={(e) => setQuery(e.target.value)}
               className="w-full bg-transparent border-none py-[25px] px-[30px] md:pl-[80px] text-[1.2rem] font-bold text-white outline-none placeholder-[#4b5a83] text-center md:text-left"
               placeholder={mode === 'match' ? "Nom du match (ex: PSG vs Real...)" : "Nom de l'équipe (ex: Real Madrid...)"}
               disabled={isLoading}
             />
          </div>
          <button 
            type="submit"
            disabled={isLoading || !query.trim()}
            className="bg-gradient-to-r from-[#5a7aff] to-[#7a5aff] text-white border-none py-5 md:py-0 px-12 text-[1.1rem] font-black uppercase tracking-[0.2em] cursor-pointer transition-all duration-500 hover:brightness-125 active:scale-95 disabled:opacity-30 disabled:grayscale disabled:cursor-not-allowed shadow-2xl"
          >
            {isLoading ? (
              <div className="flex items-center gap-3">
                <RefreshCw size={22} className="animate-spin" />
                DÉCRYPTAGE...
              </div>
            ) : 'LANCER'}
          </button>
        </form>
      </div>

      {/* Suggested Matches Section */}
      <div className="bg-[#1a2340]/50 backdrop-blur-xl rounded-[1.5rem] md:rounded-[2.5rem] p-6 md:p-10 border border-[#2a3560]/50 relative overflow-hidden shadow-inner mx-2 md:mx-0">
        <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none">
          <Sparkles size={80} className="text-yellow-400 md:w-[100px] md:h-[100px]" />
        </div>

        <div className="flex items-center justify-between mb-6 md:mb-8">
          <div className="flex items-center gap-3 md:gap-4">
            <Trophy size={20} className="text-yellow-500 shadow-lg md:w-6 md:h-6" />
            <h3 className="text-[11px] md:text-[14px] font-black text-white uppercase tracking-[0.2em] md:tracking-[0.3em]">Affiches Réelles du {new Date().toLocaleDateString('fr-FR')}</h3>
          </div>
          <button 
            onClick={onRefreshSuggestions}
            disabled={isFetchingSuggestions}
            className="p-2 md:p-3 rounded-xl md:rounded-2xl hover:bg-white/10 text-[#6b7aa3] hover:text-white transition-all active:rotate-180 duration-700 shadow-lg"
            title="Rafraîchir"
          >
            <RefreshCw size={16} className={`md:w-[18px] md:h-[18px] ${isFetchingSuggestions ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <div className="max-h-[300px] md:max-h-[400px] overflow-y-auto pr-2 md:pr-4 scrollbar-thin scrollbar-thumb-slate-700">
          {isFetchingSuggestions && suggestions.length === 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
               <Skeleton className="h-14 md:h-16 rounded-xl md:rounded-2xl" count={8} />
            </div>
          ) : suggestions.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4 pb-4">
              {suggestions.map((match, i) => {
                let championship = '';
                let matchName = match;
                const matchMatch = match.match(/^\[(.*?)\]\s*(.*)$/);
                if (matchMatch) {
                  championship = matchMatch[1];
                  matchName = matchMatch[2];
                }

                return (
                  <button
                    key={i}
                    onClick={() => handleSuggestionClick(matchName)}
                    disabled={isLoading}
                    className="group flex flex-col justify-center bg-slate-800/20 hover:bg-[#5a7aff]/15 border border-slate-700/50 hover:border-[#5a7aff]/60 p-4 md:p-5 rounded-xl md:rounded-[1.5rem] transition-all duration-300 text-left disabled:opacity-50 shadow-sm hover:shadow-2xl hover:translate-y-[-5px] relative"
                  >
                    {championship && (
                      <span className="text-[9px] md:text-[10px] font-black text-[#5a7aff] uppercase tracking-[0.2em] mb-1">
                        {championship}
                      </span>
                    )}
                    <div className="flex items-center justify-between w-full">
                      <span className="text-[12px] md:text-[14px] font-black text-slate-300 group-hover:text-white truncate pr-4 uppercase tracking-tighter">{matchName}</span>
                      <Sparkles size={14} className="text-yellow-500/0 group-hover:text-yellow-500 transition-all shrink-0 md:w-4 md:h-4" />
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12 md:py-16 text-slate-500 text-xs md:text-sm font-black italic uppercase tracking-[0.2em] md:tracking-[0.3em] opacity-30">
              AUCUN MATCH DÉTECTÉ POUR CE JOUR.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MatchForm;
