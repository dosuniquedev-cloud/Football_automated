import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import type { Match } from '../store';
import MatchCard from './MatchCard';

const META: Record<string, { marker: string; icon: string; accent: string; secondary: string }> = {
  'Premier League':   { marker: 'bg-elite-purple', icon: '⚡', accent: 'text-elite-purple', secondary: 'border-white/10' },
  'La Liga':          { marker: 'bg-elite-red',    icon: '🔥', accent: 'text-elite-red',    secondary: 'border-white/10' },
  'Champions League': { marker: 'bg-elite-blue',   icon: '🏆', accent: 'text-elite-blue',   secondary: 'border-white/10' },
  'Serie A':          { marker: 'bg-emerald-500',  icon: '🛡️', accent: 'text-emerald-500',  secondary: 'border-white/10' },
};

const DEFAULT = { marker: 'bg-white/20', icon: '⚽', accent: 'text-white/40', secondary: 'border-white/5' };

interface LeagueSectionProps { name: string; matches: Match[]; liveIds?: Set<string>; }

export default function LeagueSection({ name, matches, liveIds }: LeagueSectionProps) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-150px' });
  const m = META[name] ?? DEFAULT;

  return (
    <motion.section
      ref={ref}
      initial={{ opacity: 0 }}
      animate={inView ? { opacity: 1 } : {}}
      className="relative space-y-12"
    >
      {/* Editorial Navigation Header */}
      <div className="sticky top-[108px] z-30 pt-4 group">
        <div className="flex items-center justify-between border-b border-white/[0.03] pb-4 px-2">
          <div className="flex items-center gap-6">
            <div className="flex flex-col">
              <div className="flex items-center gap-3 mb-1">
                <span className="text-luxury-data">{m.icon} BROADCAST_NODE</span>
                <span className={`w-1 h-3 rounded-full ${m.marker} shadow-[0_0_8px_currentColor]`} />
              </div>
              <h2 className="text-luxury-headline text-3xl md:text-4xl text-white tracking-[-0.04em] group-hover:tracking-normal transition-all duration-700 select-none">
                {name}
              </h2>
            </div>
          </div>
          
          <div className="flex flex-col items-end gap-1 select-none">
             <span className="text-luxury-data !opacity-20 lowercase">telemetry distribution</span>
             <div className="flex items-center gap-3">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={inView ? { width: 120 } : {}}
                  transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                  className="h-[1px] bg-white/10"
                />
                <span className="text-[10px] font-black text-white/50">{matches.length.toString().padStart(2, '0')}</span>
             </div>
          </div>
        </div>
      </div>

      {/* Synchronized Result Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {matches.map((match, i) => (
          <MatchCard 
            key={match.id} 
            match={match} 
            index={i} 
            isLive={liveIds?.has(match.id)} 
          />
        ))}
      </div>
    </motion.section>
  );
}
