import { motion } from 'framer-motion';

export default function LoaderSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: 8 }).map((_, i) => (
        <motion.div
          key={i}
          animate={{ opacity: [0.4, 0.7, 0.4] }}
          transition={{ duration: 2, repeat: Infinity, delay: i * 0.1 }}
          className="glass-main rounded-3xl p-6 h-[400px] flex flex-col justify-between"
        >
          {/* Header Skeleton */}
          <div className="flex justify-between items-center">
            <div className="space-y-1">
              <div className="h-2 w-20 bg-white/10 rounded-full" />
              <div className="h-2 w-12 bg-white/5 rounded-full" />
            </div>
            <div className="h-8 w-24 bg-white/10 rounded-xl" />
          </div>

          {/* Teams Skeleton */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1 flex flex-col items-center gap-4">
              <div className="w-20 h-20 rounded-2xl bg-white/10" />
              <div className="h-2 w-16 bg-white/5 rounded-full" />
            </div>
            
            <div className="flex flex-col items-center gap-4">
              <div className="w-28 h-16 bg-white/5 rounded-3xl" />
              <div className="h-2 w-16 bg-white/5 rounded-full" />
            </div>

            <div className="flex-1 flex flex-col items-center gap-4">
              <div className="w-20 h-20 rounded-2xl bg-white/10" />
              <div className="h-2 w-16 bg-white/5 rounded-full" />
            </div>
          </div>

          {/* Footer Skeleton */}
          <div className="pt-6 border-t border-white/5 flex items-center justify-between">
            <div className="space-y-1">
              <div className="h-2 w-12 bg-white/5 rounded-full" />
              <div className="h-2 w-20 bg-white/10 rounded-full" />
            </div>
            <div className="flex gap-2">
              <div className="w-10 h-10 rounded-full bg-white/10" />
              <div className="w-10 h-10 rounded-full bg-white/10" />
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
