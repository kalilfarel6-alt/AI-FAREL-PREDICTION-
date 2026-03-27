import React from 'react';
import { BetSlipAnalysis } from '../types';
import { CheckCircle, AlertTriangle, XCircle, TrendingUp, ShieldCheck, AlertOctagon } from 'lucide-react';

interface BetSlipAnalysisDisplayProps {
  data: BetSlipAnalysis;
}

const BetSlipAnalysisDisplay: React.FC<BetSlipAnalysisDisplayProps> = ({ data }) => {
  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'Low': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      case 'Medium': return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20';
      case 'High': return 'text-red-400 bg-red-500/10 border-red-500/20';
      default: return 'text-slate-400';
    }
  };

  const getRecommendationIcon = (rec: string) => {
    switch (rec) {
      case 'Keep': return <CheckCircle className="text-emerald-400" size={20} />;
      case 'Remove': return <XCircle className="text-red-400" size={20} />;
      case 'Replace': return <AlertTriangle className="text-amber-400" size={20} />;
      default: return null;
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-slide-up">
      {/* Header Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700 shadow-lg backdrop-blur-sm flex flex-col items-center text-center">
          <div className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-2">Note Globale</div>
          <div className={`text-4xl font-black ${data.rating >= 7 ? 'text-emerald-400' : data.rating >= 5 ? 'text-yellow-400' : 'text-red-400'}`}>
            {data.rating}/10
          </div>
        </div>
        <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700 shadow-lg backdrop-blur-sm flex flex-col items-center text-center">
          <div className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-2">Probabilité Ticket</div>
          <div className="text-4xl font-black text-blue-400">
            {data.overallProbability}%
          </div>
        </div>
        <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700 shadow-lg backdrop-blur-sm flex flex-col items-center text-center">
          <div className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-2">Cote Totale</div>
          <div className="text-4xl font-black text-white">
            {data.totalOdds.toFixed(2)}
          </div>
        </div>
      </div>

      {/* Verdict */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-6 rounded-2xl border border-slate-700 shadow-lg">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-indigo-500/20 rounded-xl">
            <ShieldCheck className="text-indigo-400" size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white mb-2">Verdict de l'Oracle</h3>
            <p className="text-slate-300 leading-relaxed italic">"{data.verdict}"</p>
          </div>
        </div>
      </div>

      {/* Detailed Items */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-white px-2">Détail des Sélections</h3>
        {data.items.map((item, index) => (
          <div key={index} className="bg-slate-800/40 border border-slate-700 rounded-xl p-5 hover:border-slate-600 transition-all">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4 border-b border-slate-700/50 pb-4">
              <div>
                <h4 className="text-lg font-black text-white">{item.match}</h4>
                <div className="text-indigo-400 font-bold">{item.selection}</div>
              </div>
              <div className="flex items-center gap-3">
                 {item.predictedScore && (
                    <div className="px-3 py-1 bg-slate-900 rounded-lg border border-slate-700 text-xs font-black text-white shadow-inner">
                        Score: <span className="text-yellow-400">{item.predictedScore}</span>
                    </div>
                 )}
                 <div className={`px-3 py-1 rounded-lg text-xs font-black uppercase tracking-wider border ${getRiskColor(item.riskLevel)}`}>
                    Risque {item.riskLevel}
                 </div>
                 <div className="flex items-center gap-2 px-3 py-1 bg-slate-900 rounded-lg border border-slate-700">
                    <TrendingUp size={14} className="text-blue-400" />
                    <span className="text-white font-bold">{item.probability}%</span>
                 </div>
              </div>
            </div>

            <div className="flex items-start gap-4">
               <div className="shrink-0 mt-1">
                  {getRecommendationIcon(item.recommendation)}
               </div>
               <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs font-black uppercase ${item.recommendation === 'Keep' ? 'text-emerald-400' : item.recommendation === 'Remove' ? 'text-red-400' : 'text-amber-400'}`}>
                      {item.recommendation === 'Keep' ? 'Validé' : item.recommendation === 'Remove' ? 'À Éviter' : 'Alternative Suggérée'}
                    </span>
                  </div>
                  <p className="text-slate-400 text-sm leading-relaxed mb-2">
                    {item.reasoning}
                  </p>
                  {item.alternative && (
                    <div className="mt-3 p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg flex items-center gap-3">
                      <AlertOctagon className="text-amber-400 shrink-0" size={18} />
                      <div className="text-sm">
                        <span className="text-amber-400 font-bold uppercase text-xs mr-2">Alternative :</span>
                        <span className="text-slate-200 font-medium">{item.alternative}</span>
                      </div>
                    </div>
                  )}
               </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BetSlipAnalysisDisplay;
