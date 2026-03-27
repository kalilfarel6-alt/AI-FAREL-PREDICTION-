
import React, { useState } from 'react';
import { HistoryItem, HistoryItemType } from '../types';
import { Clock, Trash2, Search, Ticket, ExternalLink, Calendar, ChevronRight, Target, BarChart2 } from 'lucide-react';

interface HistoryDisplayProps {
  items: HistoryItem[];
  onSelectItem: (item: HistoryItem) => void;
  onDeleteItem: (id: string) => void;
  onClearAll: () => void;
}

const HistoryDisplay: React.FC<HistoryDisplayProps> = ({ items, onSelectItem, onDeleteItem, onClearAll }) => {
  const [filter, setFilter] = useState<HistoryItemType | 'all'>('all');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [clearAllConfirm, setClearAllConfirm] = useState(false);

  const filteredItems = items
    .filter(item => filter === 'all' || item.type === filter)
    .sort((a, b) => b.timestamp - a.timestamp);

  const formatDate = (ts: number) => {
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    }).format(ts);
  };

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
        <div className="w-20 h-20 bg-slate-800/50 rounded-full flex items-center justify-center mb-6 border border-slate-700">
          <Clock className="text-slate-500" size={32} />
        </div>
        <h3 className="text-xl font-bold text-white mb-2">Aucun historique</h3>
        <p className="text-slate-400 max-w-xs">Vos analyses et coupons apparaîtront ici une fois générés.</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto animate-slide-up">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 px-2 md:px-0">
        <div className="flex bg-slate-800 p-1 rounded-xl border border-slate-700 overflow-x-auto no-scrollbar">
          <button 
            onClick={() => setFilter('all')}
            className={`px-3 md:px-4 py-2 rounded-lg text-[10px] md:text-xs font-black transition-all whitespace-nowrap ${filter === 'all' ? 'bg-indigo-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
          >
            TOUT
          </button>
          <button 
            onClick={() => setFilter('analysis')}
            className={`flex items-center gap-1.5 md:gap-2 px-3 md:px-4 py-2 rounded-lg text-[10px] md:text-xs font-black transition-all whitespace-nowrap ${filter === 'analysis' ? 'bg-indigo-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
          >
            <Search size={12} className="md:w-[14px] md:h-[14px]" /> ANALYSES
          </button>
          <button 
            onClick={() => setFilter('coupon')}
            className={`flex items-center gap-1.5 md:gap-2 px-3 md:px-4 py-2 rounded-lg text-[10px] md:text-xs font-black transition-all whitespace-nowrap ${filter === 'coupon' ? 'bg-indigo-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
          >
            <Ticket size={12} className="md:w-[14px] md:h-[14px]" /> COUPONS
          </button>
          <button 
            onClick={() => setFilter('shotsAndCorners')}
            className={`flex items-center gap-1.5 md:gap-2 px-3 md:px-4 py-2 rounded-lg text-[10px] md:text-xs font-black transition-all whitespace-nowrap ${filter === 'shotsAndCorners' ? 'bg-orange-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
          >
            <Target size={12} className="md:w-[14px] md:h-[14px]" /> TIRS & CORNERS
          </button>
          <button 
            onClick={() => setFilter('teamStats')}
            className={`flex items-center gap-1.5 md:gap-2 px-3 md:px-4 py-2 rounded-lg text-[10px] md:text-xs font-black transition-all whitespace-nowrap ${filter === 'teamStats' ? 'bg-indigo-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
          >
            <BarChart2 size={12} className="md:w-[14px] md:h-[14px]" /> STATS ÉQUIPE
          </button>
        </div>
        
        <button 
          onClick={() => setClearAllConfirm(true)}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-[10px] md:text-xs font-black bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500 hover:text-white transition-all uppercase tracking-widest shadow-lg w-full md:w-auto"
        >
          <Trash2 size={14} /> SUPPRIMER L'HISTORIQUE
        </button>
      </div>

      <div className="space-y-3 px-2 md:px-0">
        {filteredItems.map((item) => (
          <div 
            key={item.id}
            className="group relative bg-slate-800/40 hover:bg-slate-800/80 border border-slate-700/50 hover:border-indigo-500/50 rounded-2xl transition-all duration-300 overflow-hidden"
          >
            <div className="flex items-center p-3 md:p-4">
              {/* Type Icon */}
              <div className={`shrink-0 w-10 h-10 md:w-12 md:h-12 rounded-lg md:rounded-xl flex items-center justify-center mr-3 md:mr-4 ${item.type === 'analysis' ? 'bg-indigo-500/10 text-indigo-400' : item.type === 'shotsAndCorners' ? 'bg-orange-500/10 text-orange-400' : item.type === 'teamStats' ? 'bg-indigo-600/10 text-indigo-500' : 'bg-amber-500/10 text-amber-400'}`}>
                {item.type === 'analysis' ? <Search size={20} className="md:w-6 md:h-6" /> : item.type === 'shotsAndCorners' ? <Target size={20} className="md:w-6 md:h-6" /> : item.type === 'teamStats' ? <BarChart2 size={20} className="md:w-6 md:h-6" /> : <Ticket size={20} className="md:w-6 md:h-6" />}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0 mr-2 md:mr-4">
                <div className="flex items-center gap-2 mb-0.5 md:mb-1">
                  <span className={`text-[8px] md:text-[9px] font-black uppercase tracking-widest px-1.5 md:px-2 py-0.5 rounded ${item.type === 'analysis' ? 'bg-indigo-500/20 text-indigo-400' : item.type === 'shotsAndCorners' ? 'bg-orange-500/20 text-orange-400' : item.type === 'teamStats' ? 'bg-indigo-500/20 text-indigo-400' : 'bg-amber-500/20 text-amber-400'}`}>
                    {item.type === 'analysis' ? 'Analyse' : item.type === 'shotsAndCorners' ? 'Tirs & Corners' : item.type === 'teamStats' ? 'Stats Équipe' : 'Coupon'}
                  </span>
                  <span className="text-[9px] md:text-[10px] text-slate-500 font-medium flex items-center gap-1">
                    <Calendar size={10} /> {formatDate(item.timestamp)}
                  </span>
                </div>
                <h4 className="text-sm md:text-base text-white font-bold truncate group-hover:text-indigo-300 transition-colors">{item.title}</h4>
                <p className="text-slate-400 text-[10px] md:text-xs truncate opacity-70">{item.subtitle}</p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1.5 md:gap-2">
                <button 
                  onClick={() => onSelectItem(item)}
                  className="w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500 hover:text-white transition-all shadow-sm"
                  title="Consulter"
                >
                  <ExternalLink size={16} className="md:w-[18px] md:h-[18px]" />
                </button>
                <button 
                  onClick={() => setDeleteConfirmId(item.id)}
                  className="w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-all shadow-sm"
                  title="Supprimer"
                >
                  <Trash2 size={16} className="md:w-[18px] md:h-[18px]" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {filteredItems.length === 0 && (
        <div className="text-center py-20 text-slate-500 font-medium">
          Aucun élément ne correspond à ce filtre.
        </div>
      )}

      {/* Clear All Confirmation Modal */}
      {clearAllConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-sm w-full shadow-2xl animate-scale-in">
            <h3 className="text-lg font-bold text-white mb-2">Supprimer tout l'historique ?</h3>
            <p className="text-slate-400 text-sm mb-6">
              Cette action va effacer définitivement toutes vos analyses et coupons sauvegardés.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setClearAllConfirm(false)}
                className="flex-1 px-4 py-2 rounded-xl text-slate-300 font-bold bg-slate-800 hover:bg-slate-700 transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={() => {
                  onClearAll();
                  setClearAllConfirm(false);
                }}
                className="flex-1 px-4 py-2 rounded-xl text-white font-bold bg-red-600 hover:bg-red-500 transition-colors shadow-lg shadow-red-900/20"
              >
                Tout Supprimer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 max-w-sm w-full shadow-2xl animate-scale-in">
            <h3 className="text-lg font-bold text-white mb-2">Confirmer la suppression</h3>
            <p className="text-slate-400 text-sm mb-6">
              Êtes-vous sûr de vouloir supprimer cet élément de votre historique ? Cette action est irréversible.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="flex-1 px-4 py-2 rounded-xl text-slate-300 font-bold bg-slate-800 hover:bg-slate-700 transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={() => {
                  if (deleteConfirmId) {
                    onDeleteItem(deleteConfirmId);
                    setDeleteConfirmId(null);
                  }
                }}
                className="flex-1 px-4 py-2 rounded-xl text-white font-bold bg-red-600 hover:bg-red-500 transition-colors shadow-lg shadow-red-900/20"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HistoryDisplay;
