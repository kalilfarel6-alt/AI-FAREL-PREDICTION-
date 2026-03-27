import React, { useState } from 'react';
import { Plus, Trash2, Search, PlayCircle, X, ChevronDown } from 'lucide-react';
import { BetSlipItem } from '../types';

interface BetSlipAnalysisFormProps {
  onAnalyze: (bets: BetSlipItem[]) => void;
  isLoading: boolean;
}

const PREDEFINED_OPTIONS = [
  "Victoire Domicile (1)",
  "Match Nul (X)",
  "Victoire Extérieur (2)",
  "Double Chance 1X",
  "Double Chance X2",
  "Double Chance 12",
  "Plus de 1.5 Buts",
  "Moins de 1.5 Buts",
  "Plus de 2.5 Buts",
  "Moins de 2.5 Buts",
  "Plus de 3.5 Buts",
  "Moins de 3.5 Buts",
  "Les 2 équipes marquent (Oui)",
  "Les 2 équipes marquent (Non)",
  "Score Exact",
  "Mi-temps / Fin de match"
];

const BetSlipAnalysisForm: React.FC<BetSlipAnalysisFormProps> = ({ onAnalyze, isLoading }) => {
  const [bets, setBets] = useState<BetSlipItem[]>([
    { match: '', selection: '', odds: undefined }
  ]);
  const [customModes, setCustomModes] = useState<Record<number, boolean>>({});
  const [error, setError] = useState<string | null>(null);

  const handleAddRow = () => {
    setBets([...bets, { match: '', selection: '', odds: undefined }]);
    setError(null);
  };

  const handleRemoveRow = (index: number) => {
    if (bets.length > 1) {
      setBets(bets.filter((_, i) => i !== index));
      
      // Shift custom modes
      const newModes: Record<number, boolean> = {};
      Object.keys(customModes).forEach(key => {
        const k = parseInt(key);
        if (k < index) newModes[k] = customModes[k];
        if (k > index) newModes[k - 1] = customModes[k];
      });
      setCustomModes(newModes);

      setError(null);
    }
  };

  const handleChange = (index: number, field: keyof BetSlipItem, value: string) => {
    const newBets = [...bets];
    if (field === 'odds') {
      newBets[index][field] = value ? parseFloat(value) : undefined;
    } else {
      // @ts-ignore
      newBets[index][field] = value;
    }
    setBets(newBets);
    if (error) setError(null);
  };

  const toggleCustomMode = (index: number, isCustom: boolean) => {
    setCustomModes(prev => ({ ...prev, [index]: isCustom }));
    handleChange(index, 'selection', '');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const invalidBet = bets.find(b => !b.match.trim() || !b.selection.trim() || !b.odds);
    
    if (invalidBet) {
      setError("Veuillez remplir tous les champs (Match, Sélection, Cote) pour chaque pari avant d'analyser.");
      return;
    }

    onAnalyze(bets);
  };

  return (
    <div className="w-full max-w-2xl mx-auto bg-slate-800/50 p-6 rounded-2xl border border-slate-700 shadow-xl backdrop-blur-sm animate-fade-in">
      <div className="flex items-center gap-3 mb-6 border-b border-slate-700 pb-4">
        <div className="p-2 bg-indigo-500/20 rounded-lg">
          <Search className="text-indigo-400" size={24} />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Analyseur de Ticket</h2>
          <p className="text-slate-400 text-sm">Vérifiez la fiabilité de vos combinés avant de parier.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl text-sm font-bold flex items-center gap-2 animate-shake">
            <span className="text-lg">⚠️</span> {error}
          </div>
        )}
        {bets.map((bet, index) => (
          <div key={index} className="flex gap-3 items-start animate-slide-up" style={{ animationDelay: `${index * 50}ms` }}>
            <div className="flex-1 space-y-1">
              {index === 0 && <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Match</label>}
              <input
                type="text"
                placeholder="Ex: PSG vs OM"
                value={bet.match}
                onChange={(e) => handleChange(index, 'match', e.target.value)}
                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all"
                required
              />
            </div>
            <div className="flex-1 space-y-1">
              {index === 0 && <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Sélection</label>}
              {customModes[index] ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Ex: Over 2.5 Buts"
                    value={bet.selection}
                    onChange={(e) => handleChange(index, 'selection', e.target.value)}
                    className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all"
                    required
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => toggleCustomMode(index, false)}
                    className="p-3 bg-slate-700 hover:bg-slate-600 text-white rounded-xl transition-colors"
                    title="Retour à la liste"
                  >
                    <X size={20} />
                  </button>
                </div>
              ) : (
                <div className="relative">
                  <select
                    value={bet.selection}
                    onChange={(e) => {
                      if (e.target.value === 'custom') {
                        toggleCustomMode(index, true);
                      } else {
                        handleChange(index, 'selection', e.target.value);
                      }
                    }}
                    className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 pr-10 text-white placeholder-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all appearance-none"
                    required
                  >
                    <option value="">Sélectionner...</option>
                    {PREDEFINED_OPTIONS.map((opt) => (
                      <option key={opt} value={opt} className="bg-slate-800 text-white">
                        {opt}
                      </option>
                    ))}
                    <option value="custom" className="bg-slate-800 text-indigo-400 font-bold">
                      + Autre (Saisir manuellement)
                    </option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                </div>
              )}
            </div>
            <div className="w-24 space-y-1">
              {index === 0 && <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Cote</label>}
              <input
                type="number"
                step="0.01"
                placeholder="1.50"
                value={bet.odds || ''}
                onChange={(e) => handleChange(index, 'odds', e.target.value)}
                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all text-center font-mono"
              />
            </div>
            <div className={`pt-${index === 0 ? '7' : '1'}`}>
               <button
                type="button"
                onClick={() => handleRemoveRow(index)}
                className="p-3 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-colors"
                disabled={bets.length === 1}
              >
                <Trash2 size={20} />
              </button>
            </div>
          </div>
        ))}

        <div className="pt-4 flex gap-4">
          <button
            type="button"
            onClick={handleAddRow}
            className="flex items-center gap-2 px-4 py-3 rounded-xl font-bold text-sm bg-slate-700 text-slate-300 hover:bg-slate-600 hover:text-white transition-all border border-slate-600"
          >
            <Plus size={18} /> Ajouter un Match
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-black text-sm uppercase tracking-widest bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white shadow-lg shadow-indigo-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Analyse en cours...
              </>
            ) : (
              <>
                <PlayCircle size={20} /> Analyser le Ticket
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default BetSlipAnalysisForm;
