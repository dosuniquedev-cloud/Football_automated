import { motion, AnimatePresence } from 'framer-motion';
import { useMatchStore } from '../store';

const T_STYLES: Record<string, { bg: string; icon: string; accent: string }> = {
  success: { bg: 'border-emerald-500/20', accent: 'text-emerald-400', icon: '⚡' },
  error:   { bg: 'border-red-500/20',     accent: 'text-red-400',     icon: '⚠️' },
  info:    { bg: 'border-blue-500/20',    accent: 'text-blue-400',    icon: '📡' },
};

export default function ToastContainer() {
  const { toasts, removeToast } = useMatchStore();

  return (
    <div className="fixed top-8 right-8 z-[9999] flex flex-col gap-4 w-full max-w-[380px]">
      <AnimatePresence>
        {toasts.map((t) => {
          const s = T_STYLES[t.type] || T_STYLES.info;
          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: 100, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.3 } }}
              className={`glass-elite p-6 rounded-[24px] flex flex-col gap-4 shadow-2xl border ${s.bg}`}
            >
              <div className="flex items-start justify-between gap-6">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-white/[0.03] flex items-center justify-center text-lg">{s.icon}</div>
                  <div className="flex flex-col">
                    <span className={`text-luxury-data !opacity-100 ${s.accent}`}>SYSTEM_NOTIFICATION</span>
                    <p className="text-[11px] font-bold text-white/80 leading-relaxed font-sans mt-1">
                      {t.message}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => removeToast(t.id)}
                  className="text-white/10 hover:text-white transition-colors p-2"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                  </svg>
                </button>
              </div>
              
              {/* Discrete Luxury Lifecycle Indicator */}
              <div className="relative h-[1px] bg-white/[0.03] rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: '100%' }}
                  animate={{ width: '0%' }}
                  transition={{ duration: 4, ease: 'linear' }}
                  className={`absolute inset-0 bg-current ${s.accent}`}
                />
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
