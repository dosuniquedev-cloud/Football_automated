import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface StatBarProps {
  label: string;
  homeValue: string | number | null;
  awayValue: string | number | null;
}

export default function StatBar({ label, homeValue, awayValue }: StatBarProps) {
  // Convert 70% strings to numbers if needed
  const hNum = typeof homeValue === 'string' ? parseFloat(homeValue) : (homeValue || 0);
  const aNum = typeof awayValue === 'string' ? parseFloat(awayValue) : (awayValue || 0);
  
  const total = (hNum + aNum) || 1;
  const homePercent = (hNum / total) * 100;

  return (
    <div className="space-y-3 group">
      <div className="flex items-center justify-between text-[10px] font-black tracking-widest text-white/40 group-hover:text-white/60 transition-colors">
        <span className="text-sm font-display text-white italic">{homeValue}</span>
        <span>{label}</span>
        <span className="text-sm font-display text-white italic">{awayValue}</span>
      </div>
      
      <div className="h-2 rounded-full bg-white/5 overflow-hidden flex">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${homePercent}%` }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="h-full bg-blue-500 shadow-[4px_0_12px_rgba(59,130,246,0.5)]"
        />
        <motion.div
           initial={{ opacity: 0 }}
           animate={{ opacity: 1 }}
           className="h-full bg-white/20 flex-1"
        />
      </div>
    </div>
  );
}
