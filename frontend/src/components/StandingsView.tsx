import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMatchStore } from '../store';
import { ChevronRight, Award } from 'lucide-react';

const LEAGUES = [
  { id: 39, name: 'Premier League', color: 'bg-premier-grad' },
  { id: 140, name: 'La Liga', color: 'bg-laliga-grad' },
  { id: 135, name: 'Serie A', color: 'bg-seriea-grad' },
  { id: 78, name: 'Bundesliga', color: 'bg-amber-500' },
  { id: 323, name: 'ISL', color: 'bg-elite-blue' },
];

export default function StandingsView() {
  const { standings, fetchStandings, loading } = useMatchStore();
  const [selectedLeague, setSelectedLeague] = useState(LEAGUES[0]);

  useEffect(() => {
    fetchStandings(selectedLeague.id);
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

      {/* Standings Table Architecture */}
      <div className="glass-elite rounded-[32px] overflow-hidden border-white/5">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 bg-white/[0.02]">
                <th className="px-8 py-6 text-luxury-data !opacity-40">RANK</th>
                <th className="px-8 py-6 text-luxury-data !opacity-40">TEAM</th>
                <th className="px-6 py-6 text-luxury-data !opacity-40 text-center" title="Matches Played">PL</th>
                <th className="px-6 py-6 text-luxury-data !opacity-40 text-center" title="Goal Difference">GD</th>
                <th className="px-8 py-6 text-luxury-data !opacity-40 text-right" title="Total Points">PTS</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence mode="wait">
                {standings.map((team: any, i: number) => (
                  <motion.tr
                    key={team.team.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="group border-b border-white/5 hover:bg-white/[0.03] transition-colors"
                  >
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-3">
                        <span className={`text-sm font-black ${i < 4 ? 'text-white' : 'text-white/30'}`}>
                          {i + 1}
                        </span>
                        {i < 4 && <div className="w-1 h-1 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]" />}
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-white/[0.03] p-2 border border-white/5 flex items-center justify-center group-hover:bg-white/[0.07] transition-all">
                          <img src={team.team.logo} alt={team.team.name} className="w-full h-full object-contain filter grayscale group-hover:grayscale-0 transition-all duration-700" />
                        </div>
                        <span className="text-sm font-bold tracking-tight text-white/90 group-hover:text-white transition-colors">
                          {team.team.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-center text-sm font-mono text-white/40">
                      {team.all.played}
                    </td>
                    <td className="px-6 py-5 text-center text-sm font-mono text-white/40">
                      {team.goalsDiff > 0 ? `+${team.goalsDiff}` : team.goalsDiff}
                    </td>
                    <td className="px-8 py-5 text-right">
                      <span className="text-lg font-black font-display text-white">
                        {team.points}
                      </span>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
          
          {loading && standings.length === 0 && (
             <div className="py-32 flex flex-col items-center gap-4 opacity-20">
                <div className="w-8 h-8 rounded-full border-2 border-t-white border-white/10 animate-spin" />
                <span className="text-luxury-data">AWAITING BROADCAST</span>
             </div>
          )}
        </div>
      </div>
    </div>
  );
}
