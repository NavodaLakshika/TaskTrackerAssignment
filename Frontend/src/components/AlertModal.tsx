import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, HelpCircle } from 'lucide-react';

interface AlertModalProps {
  isOpen: boolean;
  type: 'success' | 'error' | 'confirm';
  title: string;
  message: string;
  onClose: () => void;
  onConfirm?: () => void;
  theme?: 'light' | 'dark';
  accentColor?: string;
}

const AlertModal: React.FC<AlertModalProps> = ({ isOpen, type, title, message, onClose, onConfirm, theme = 'dark', accentColor = '#6a35c9' }) => {
  const isDark = theme === 'dark';

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          />
          
          {/* Modal */}
          <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: "spring", bounce: 0.4, duration: 0.5 }}
              className={`p-8 rounded-sm shadow-2xl w-full max-w-[320px] mx-4 flex flex-col items-center pointer-events-auto border ${isDark ? 'bg-[#333333] border-gray-600' : 'bg-[#f4f4f4] border-gray-300'}`}
            >
              <div className="mb-6">
                {type === 'error' && <X className="w-14 h-14 text-red-500" strokeWidth={2} />}
                {type === 'success' && <Check className="w-14 h-14 text-green-500" strokeWidth={2} />}
                {type === 'confirm' && <HelpCircle className="w-14 h-14 text-blue-500" strokeWidth={2} />}
              </div>
              
              <h3 className="text-2xl font-light mb-4" style={{ color: accentColor }}>{title}</h3>
              <p className={`text-center text-xs uppercase tracking-widest font-bold mb-8 leading-relaxed ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{message}</p>
              
              {type === 'confirm' ? (
                <div className="flex w-full gap-3">
                  <button 
                    onClick={onClose}
                    className={`flex-1 py-2 font-bold text-sm tracking-wide rounded-sm shadow-md transition-colors border ${isDark ? 'border-gray-600 text-gray-300 hover:bg-white/5' : 'border-gray-300 text-gray-700 hover:bg-black/5'}`}
                  >
                    CANCEL
                  </button>
                  <button 
                    onClick={onConfirm}
                    style={{ backgroundColor: accentColor }}
                    className="flex-1 py-2 text-white font-bold text-sm tracking-wide rounded-sm shadow-md transition-colors hover:opacity-90"
                  >
                    OK
                  </button>
                </div>
              ) : (
                <button 
                  onClick={onClose}
                  style={{ backgroundColor: accentColor }}
                  className="w-full py-2 text-white font-bold text-sm tracking-wide rounded-sm shadow-md transition-colors hover:opacity-90"
                >
                  OK
                </button>
              )}
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

export default AlertModal;
