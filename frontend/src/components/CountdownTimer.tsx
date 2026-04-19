import { useState, useEffect, memo } from 'react';
import { motion } from 'framer-motion';

interface Props { kickoffTime: string; }

function pad(n:number){ return String(n).padStart(2,'0'); }

const CountdownTimer = memo(({ kickoffTime }: Props) => {
  const [secs, setSecs] = useState(0);

  useEffect(() => {
    const tick = () => {
      const diff = Math.max(0, Math.floor((new Date(kickoffTime).getTime() - Date.now()) / 1000));
      setSecs(diff);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [kickoffTime]);

  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;

  const total = Math.max(1, Math.floor((new Date(kickoffTime).getTime() - Date.now() + 7200000) / 1000));
  const pct   = Math.max(0, Math.min(1, secs / total));
  const R = 22;
  const circ = 2 * Math.PI * R;

  return (
    <div className="flex flex-col items-center gap-2 group">
      {/* Physical Telemetry Ring - Compact */}
      <div className="relative w-12 h-12 md:w-14 md:h-14 group-hover:scale-105 transition-all duration-700">
        <svg width="100%" height="100%" viewBox="0 0 48 48" className="-rotate-90">
          <circle cx="24" cy="24" r={R} fill="none" className="stroke-white/[0.02]" strokeWidth="2.5" />
          <motion.circle
            cx="24" cy="24" r={R} fill="none"
            stroke="url(#luxury_timer_grad)" strokeWidth="3.5" strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={circ * (1 - pct)}
            transition={{ duration: 1, ease: 'linear' }}
            initial={{ strokeDashoffset: circ }}
            animate={{ strokeDashoffset: circ * (1 - pct) }}
          />
          <defs>
            <linearGradient id="luxury_timer_grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#818CF8" />
              <stop offset="100%" stopColor="#C084FC" />
            </linearGradient>
          </defs>
        </svg>
        
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-[9px] md:text-[10px] font-black text-white font-display tracking-tight leading-none group-hover:text-purple-300 transition-colors">
            {h > 0 ? `${h}H${pad(m)}` : `${pad(m)}:${pad(s)}`}
          </span>
        </div>
      </div>
      <span className="text-[7px] font-black text-white/10 uppercase tracking-[0.2em] font-display select-none">
        STREAM_TICK
      </span>
    </div>
  );
});

export default CountdownTimer;
