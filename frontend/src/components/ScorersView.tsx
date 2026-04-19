import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMatchStore } from '../store';
import { Target, Star, ChevronUp } from 'lucide-react';

const LEAGUES = [
  { id: 39, name: 'Premier League' },
  { id: 140, name: 'La Liga' },
  { id: 135, name: 'Serie A' },
  { id: 78, name: 'Bundesliga' },
  { id: 323, name: 'ISL' },
];

export default function ScorersView() {
  const { scorers, fetchScorers, loading } = useMatchStore();
  const [selectedLeague, setSelectedLeague] = useState(LEAGUES[0]);

  useEffect(() => {
    fetchScorers(selectedLeague.id);
  }, [selectedLeague]);

  return (
    <div className="space-y-12">
      {/* League Selection Strip */}
      <div className="flex flex-wrap items-center justify-center gap-4">
        {LEAGUES.map((league) => (
          <button
            key={league.id}
            onClick={() => setSelectedLeague(league)}
            className={`px-6 py-2.5 rounded-2xl text-[10px] font-black tracking-widest transition-all duration-500 border ${
              selectedLeague.id === league.id 
                ? 'bg-white text-black border-white' 
                : 'text-white/40 border-white/10 hover:border-white/30'
            }`}
          >
            {league.name.toUpperCase()}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {scorers.slice(0, 15).map((entry: any, i: number) => {
            const player = entry.player;
            const stats = entry.statistics[0];
            
            return (
              <motion.div
                key={player.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                className="glass-elite rounded-[32px] p-6 border-white/5 flex items-center justify-between group hover:border-white/20 transition-all duration-500"
              >
                <div className="flex items-center gap-5">
                  <div className="relative">
                    <div className="w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/5 overflow-hidden p-1">
                      <img 
                        src={player.photo} 
                        alt={player.name} 
                        className="w-full h-full object-cover rounded-xl filter grayscale group-hover:grayscale-0 transition-all duration-700" 
                      />
                    </div>
                    <div className="absolute -top-2 -left-2 w-6 h-6 rounded-lg bg-black/80 border border-white/10 flex items-center justify-center text-[10px] font-black italic">
                      {i + 1}
                    </div>
                  </div>
                  
                  <div className="flex flex-col">
                    <span className="text-white font-bold tracking-tight text-lg group-hover:text-white transition-colors">
                      {player.name}
                    </span>
                    <div className="flex items-center gap-2 mt-1">
                      <img src={stats.team.logo} className="w-4 h-4 object-contain opacity-40 group-hover:opacity-100 transition-opacity" alt="" />
                      <span className="text-luxury-data text-[9px] !tracking-tight">
                        {stats.team.name.toUpperCase()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-right flex flex-col items-end gap-1">
                  <div className="flex items-center gap-2">
                    <Target className="w-3 h-3 text-elite-red" />
                    <span className="text-3xl font-black font-display text-white">
                      {stats.goals.total}
                    </span>
                  </div>
                  <span className="text-luxury-data !opacity-30 text-[8px]">GOALS SCORED</span>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {loading && scorers.length === 0 && (
         <div className="py-32 flex flex-col items-center gap-4 opacity-20">
            <div className="w-8 h-8 rounded-full border-2 border-t-white border-white/10 animate-spin" />
            <span className="text-luxury-data">DECODING TELEMETRY</span>
         </div>
      )}
    </div>
  );
}
