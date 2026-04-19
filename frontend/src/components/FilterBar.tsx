import { motion, AnimatePresence } from 'framer-motion';
import { useMatchStore, type FilterType } from '../store';

const TABS: { label: string; value: FilterType }[] = [
  { label: 'ALLNODES',   value: 'ALL' },
  { label: 'LIVE_FEED',  value: 'LIVE' },
  { label: 'UPCOMING',   value: 'UPCOMING' },
  { label: 'HISTORY',    value: 'FINISHED' },
];

export default function FilterBar() {
  const { activeFilter, setFilter, liveMatches, upcomingMatches, finishedMatches } = useMatchStore();
  
  const counts: Record<FilterType, number> = {
    ALL:      liveMatches.length + upcomingMatches.length + finishedMatches.length,
    LIVE:     liveMatches.length,
    UPCOMING: upcomingMatches.length,
    FINISHED: finishedMatches.length,
  };

  return (
    <div className="flex bg-black/40 p-1.5 rounded-[20px] border border-white/[0.05] shadow-inner select-none">
      {TABS.map((tab) => {
        const active = activeFilter === tab.value;
        const count = counts[tab.value];
        
        return (
          <motion.button
            key={tab.value}
            onClick={() => setFilter(tab.value)}
            className={`relative px-5 py-2.5 rounded-[14px] flex items-center gap-3 group transition-all duration-500`}
          >
            {active && (
              <motion.div
                layoutId="luxury-active-bg"
                className="absolute inset-0 bg-white/[0.08] shadow-[inset_0_1px_1px_rgba(255,255,255,0.1),0_8px_16px_rgba(0,0,0,0.4)] rounded-[14px] border border-white/10"
                transition={{ type: 'spring', stiffness: 250, damping: 25 }}
              />
            )}
            
            <div className="relative z-10 flex items-center gap-3">
              <span className={`text-[9px] font-black tracking-[0.2em] transition-colors duration-500 ${active ? 'text-white' : 'text-white/30 group-hover:text-white/60'}`}>
                {tab.label}
              </span>
              
              <AnimatePresence>
                {count > 0 && (
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    className={`h-4 min-w-[16px] px-1.5 flex items-center justify-center rounded-full text-[8px] font-black transition-colors duration-500 ${active ? 'bg-white text-black' : 'bg-white/10 text-white/40'}`}
                  >
                    {count}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}
