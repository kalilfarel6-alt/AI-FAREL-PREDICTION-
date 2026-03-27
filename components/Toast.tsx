
import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, CheckCircle, Info, X } from 'lucide-react';

export type ToastType = 'error' | 'success' | 'info';

interface ToastProps {
  message: string;
  type: ToastType;
  onClose: () => void;
  duration?: number;
}

const Toast: React.FC<ToastProps> = ({ message, type, onClose, duration = 5000 }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [onClose, duration]);

  const icons = {
    error: <AlertCircle className="text-red-400" size={20} />,
    success: <CheckCircle className="text-emerald-400" size={20} />,
    info: <Info className="text-blue-400" size={20} />,
  };

  const colors = {
    error: 'bg-red-900/40 border-red-500/30 text-red-100',
    success: 'bg-emerald-900/40 border-emerald-500/30 text-emerald-100',
    info: 'bg-blue-900/40 border-blue-500/30 text-blue-100',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.9 }}
      className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] flex items-center gap-3 px-5 py-3 rounded-xl border backdrop-blur-md shadow-2xl min-w-[300px] max-w-[90vw] ${colors[type]}`}
    >
      <div className="shrink-0">{icons[type]}</div>
      <p className="text-sm font-medium flex-1">{message}</p>
      <button 
        onClick={onClose}
        className="shrink-0 p-1 hover:bg-white/10 rounded-lg transition-colors"
      >
        <X size={16} />
      </button>
    </motion.div>
  );
};

export default Toast;
