import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface CustomCalendarProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (dateString: string) => void;
  currentDate?: string; // YYYY-MM-DD
}

const CustomCalendar: React.FC<CustomCalendarProps> = ({ isOpen, onClose, onSelect, currentDate }) => {
  const [viewDate, setViewDate] = useState(() => {
    return currentDate && !isNaN(new Date(currentDate).getTime()) 
      ? new Date(currentDate) 
      : new Date();
  });

  if (!isOpen) return null;

  const handlePrevMonth = (e: React.MouseEvent) => {
    e.stopPropagation();
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
  };

  const handleNextMonth = (e: React.MouseEvent) => {
    e.stopPropagation();
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
  };

  const daysInMonth = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1).getDay();

  const days = [];
  // Empty slots before 1st of month
  for (let i = 0; i < firstDayOfMonth; i++) {
    days.push(<div key={`empty-${i}`} className="w-8 h-8" />);
  }
  // Days of month
  const todayDate = new Date();

  for (let i = 1; i <= daysInMonth; i++) {
    const isSelected = currentDate && 
      new Date(currentDate).getFullYear() === viewDate.getFullYear() && 
      new Date(currentDate).getMonth() === viewDate.getMonth() && 
      new Date(currentDate).getDate() === i;

    const isToday = todayDate.getFullYear() === viewDate.getFullYear() && 
                    todayDate.getMonth() === viewDate.getMonth() && 
                    todayDate.getDate() === i;
      
    const dateStr = `${viewDate.getFullYear()}-${String(viewDate.getMonth() + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      
    days.push(
      <button
        key={i}
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onSelect(dateStr);
        }}
        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs transition-colors ${
          isSelected 
            ? 'bg-[#00bfff] text-white font-bold shadow-[0_0_10px_rgba(0,191,255,0.5)]' 
            : isToday
            ? 'border border-[#00bfff] text-[#00bfff] font-bold hover:bg-[#00bfff]/20'
            : 'text-gray-300 hover:bg-white/10 hover:text-white'
        }`}
      >
        {i}
      </button>
    );
  }

  const monthNames = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  return (
    <AnimatePresence>
      <div 
        className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-[#2a2a2a] p-5 rounded-lg shadow-2xl border border-gray-600/50 w-80"
        >
          <div className="flex justify-between items-center mb-6 text-white">
            <button type="button" onClick={handlePrevMonth} className="p-2 hover:bg-white/10 rounded-full transition-colors"><ChevronLeft size={20}/></button>
            <h3 className="font-bold tracking-widest text-[#00bfff] uppercase">{monthNames[viewDate.getMonth()]} {viewDate.getFullYear()}</h3>
            <button type="button" onClick={handleNextMonth} className="p-2 hover:bg-white/10 rounded-full transition-colors"><ChevronRight size={20}/></button>
          </div>
          
          <div className="grid grid-cols-7 gap-2 mb-3 text-center text-[10px] font-bold text-gray-500 uppercase tracking-widest border-b border-gray-600/30 pb-2">
            <div>Su</div><div>Mo</div><div>Tu</div><div>We</div><div>Th</div><div>Fr</div><div>Sa</div>
          </div>
          
          <div className="grid grid-cols-7 gap-y-3 gap-x-2 place-items-center">
            {days}
          </div>
          
          <div className="mt-4 pt-4 border-t border-gray-600/30 flex justify-center">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                const t = new Date();
                onSelect(`${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`);
              }}
              className="text-xs font-bold text-[#00bfff] uppercase tracking-widest hover:text-white transition-colors"
            >
              Select Today
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default CustomCalendar;
