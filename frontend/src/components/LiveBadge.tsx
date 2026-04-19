import { motion } from 'framer-motion';

interface Props { status: 'UPCOMING' | 'LIVE' | 'FINISHED'; }

export default function LiveBadge({ status }: Props) {
  const configs = {
    LIVE:     { label:'LIVE_FEED', dot:'bg-elite-red', shadow:'shadow-[0_0_8px_#ef4444]', accent:'text-elite-red' },
    UPCOMING: { label:'SIGNAL_READY', dot:'bg-elite-amber', shadow:'shadow-[0_0_8px_#fbbf24]', accent:'text-elite-amber' },
    FINISHED: { label:'END_DATA', dot:'bg-elite-emerald', shadow:'shadow-[0_0_8px_#10b981]', accent:'text-elite-emerald' },
  };

  const cfg = configs[status as keyof typeof configs] || configs.UPCOMING;

  return (
    <div className="flex items-center gap-2 bg-black/40 border border-white/[0.03] pl-2 pr-3 py-1 rounded-full backdrop-blur-md select-none">
      <motion.div
        className={`w-1 h-2.5 rounded-full ${cfg.dot} ${cfg.shadow} flex-shrink-0`}
        animate={{ opacity:[1, 0.4, 1] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      />
      <span className={`text-[7px] font-black tracking-[0.2em] uppercase ${cfg.accent} font-display opacity-90`}>
        {cfg.label}
      </span>
    </div>
  );
}
