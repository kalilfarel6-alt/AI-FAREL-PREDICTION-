import React from 'react';
import { RefreshCw, Calendar, Sparkles, Trophy } from 'lucide-react';
import Skeleton from './Skeleton';

interface UpcomingMatchesDisplayProps {
  matches: string[];
  isLoading: boolean;
  onRefresh: () => void;
  dateMode: 'today' | 'tomorrow';
  error: string | null;
  onAnalyze: (query: string) => void;
}

const UpcomingMatchesDisplay: React.FC<UpcomingMatchesDisplayProps> = ({
  matches,
  isLoading,
  onRefresh,
  dateMode,
  error,
  onAnalyze
}) => {
  return (
    <div className="w-full max-w-4xl mx-auto animate-fade-in mt-8">
      <div className="bg-[#1a2340]/50 backdrop-blur-xl rounded-[1.5rem] md:rounded-[2.5rem] p-6 md:p-10 border border-[#2a3560]/50 relative overflow-hidden shadow-inner mx-2 md:mx-0">
        <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none">
          <Calendar size={80} className="text-indigo-400 md:w-[100px] md:h-[100px]" />
        </div>

        <div className="flex items-center justify-between mb-6 md:mb-8">
          <div className="flex items-center gap-3 md:gap-4">
            <Trophy size={20} className="text-indigo-500 shadow-lg md:w-6 md:h-6" />
            <h3 className="text-[11px] md:text-[14px] font-black text-white uppercase tracking-[0.2em] md:tracking-[0.3em]">
              Affiches Réelles ({dateMode === 'today' ? "Aujourd'hui" : "Demain"})
            </h3>
          </div>
          <button 
            onClick={onRefresh}
            disabled={isLoading}
            className="p-2 md:p-3 rounded-xl md:rounded-2xl hover:bg-white/10 text-[#6b7aa3] hover:text-white transition-all active:rotate-180 duration-700 shadow-lg"
            title="Rafraîchir"
          >
            <RefreshCw size={16} className={`md:w-[18px] md:h-[18px] ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-900/30 border border-red-500/30 text-red-200 rounded-lg text-center backdrop-blur-sm">
            <span className="text-sm">{error}</span>
          </div>
        )}

        <div className="max-h-[500px] overflow-y-auto pr-2 md:pr-4 scrollbar-thin scrollbar-thumb-slate-700">
          {isLoading && matches.length === 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
               <Skeleton className="h-14 md:h-16 rounded-xl md:rounded-2xl" count={10} />
            </div>
          ) : matches.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4 pb-4">
              {matches.map((match, i) => {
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
                    onClick={() => onAnalyze(matchName)}
                    disabled={isLoading}
                    className="group flex flex-col justify-center bg-slate-800/20 hover:bg-indigo-500/15 border border-slate-700/50 hover:border-indigo-500/60 p-4 md:p-5 rounded-xl md:rounded-[1.5rem] transition-all duration-300 text-left disabled:opacity-50 shadow-sm hover:shadow-2xl hover:translate-y-[-5px] relative"
                  >
                    {championship && (
                      <span className="text-[9px] md:text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-1">
                        {championship}
                      </span>
                    )}
                    <div className="flex items-center justify-between w-full">
                      <span className="text-[12px] md:text-[14px] font-black text-slate-300 group-hover:text-white truncate pr-4 uppercase tracking-tighter">{matchName}</span>
                      <Sparkles size={14} className="text-indigo-500/0 group-hover:text-indigo-500 transition-all shrink-0 md:w-4 md:h-4" />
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

export default UpcomingMatchesDisplay;
