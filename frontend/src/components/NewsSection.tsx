import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useMatchStore } from '../store';
import { Clock, ChevronRight } from 'lucide-react';

export default function NewsSection() {
  const { news, fetchNews, loading } = useMatchStore();

  useEffect(() => {
    fetchNews();
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-black text-white tracking-tight italic">LATEST NEWS</h2>
        <button className="text-luxury-data text-[10px] opacity-40 hover:opacity-100 transition-opacity flex items-center gap-2">
          VIEW ALL <ChevronRight className="w-3 h-3" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {news.map((item: any, i: number) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="glass-elite rounded-[32px] overflow-hidden group cursor-pointer border-white/5 hover:border-white/20 transition-all duration-500"
          >
            <div className="relative h-64 overflow-hidden">
              <img 
                src={item.image} 
                alt={item.title} 
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-bg-deep via-transparent to-transparent opacity-60" />
              <div className="absolute bottom-4 left-6">
                <span className="px-3 py-1 rounded-full bg-blue-500/20 text-blue-400 text-[9px] font-black uppercase tracking-widest border border-blue-500/30 backdrop-blur-md">
                  {item.category}
                </span>
              </div>
            </div>
            
            <div className="p-8 space-y-4">
              <div className="flex items-center gap-3 text-luxury-data !opacity-40 text-[10px]">
                <Clock className="w-3 h-3" />
                <span>{item.time.toUpperCase()}</span>
              </div>
              <h3 className="text-xl font-bold text-white leading-tight group-hover:text-blue-400 transition-colors">
                {item.title}
              </h3>
              <p className="text-luxury-data !opacity-60 text-sm leading-relaxed line-clamp-2">
                {item.summary}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      {loading && news.length === 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2].map(i => (
            <div key={i} className="glass-elite rounded-[32px] h-[450px] animate-pulse border-white/5" />
          ))}
        </div>
      )}
    </div>
  );
}
