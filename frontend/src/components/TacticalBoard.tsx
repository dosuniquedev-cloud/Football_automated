import { motion } from 'framer-motion';

interface Player {
  player: {
    id: number;
    name: string;
    number: number;
    pos: string;
    grid: string;
  }
}

interface TeamLineup {
  team: { name: string; logo: string };
  formation: string;
  startXI: Player[];
}

export default function TacticalBoard({ lineups }: { lineups: TeamLineup[] }) {
  if (!lineups || lineups.length < 2) return null;

  return (
    <div className="space-y-12">
      <div className="flex items-center justify-between text-[11px] font-black tracking-widest text-white opacity-40 italic">
        <span>{lineups[0].formation} FORMATION</span>
        <span>TACTICAL BOARD</span>
        <span>{lineups[1].formation} FORMATION</span>
      </div>

      <div className="relative aspect-[3/4] w-full max-w-md mx-auto rounded-3xl overflow-hidden border-2 border-white/5 bg-emerald-900/20">
        {/* Pitch Markings */}
        <div className="absolute inset-4 border border-white/10 rounded-xl" />
        <div className="absolute top-1/2 left-0 right-0 h-px bg-white/10" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 rounded-full border border-white/10" />
        
        {/* Goal Areas */}
        <div className="absolute top-4 left-1/4 right-1/4 h-20 border-b border-white/10" />
        <div className="absolute bottom-4 left-1/4 right-1/4 h-20 border-t border-white/10" />

        {/* Players (Home and Away) */}
        <div className="absolute inset-0 p-8 pt-16">
          {lineups.map((lineup, teamIdx) => (
            <div key={teamIdx} className="absolute inset-x-0 h-1/2" style={{ top: teamIdx === 0 ? '50%' : '0%' }}>
              {lineup.startXI.map((p) => {
                const [row, col] = (p.player.grid || "1:1").split(':').map(Number);
                // Map grid (usually 1-5 rows and 1-5 columns) to percentages
                // Team 0 (Home) starts from Row 1 at its goal (bottom half)
                // Team 1 (Away) starts from Row 1 at its goal (top half)
                const yPos = teamIdx === 0 
                  ? (row / 5) * 80  // Home: Row 1 is near center, Row 5 is near goal... Wait, API usually has Row 1 as GK.
                  : 100 - (row / 5) * 80;
                
                // For simplicity in this layout:
                // Home: Row 1 (GK) -> bottom, Row 5 (ST) -> center
                // Away: Row 1 (GK) -> top, Row 5 (ST) -> center
                const actualY = teamIdx === 0 ? (100 - (row / 6) * 100) : (row / 6) * 100;
                const actualX = (col / 5) * 80 + 10;

                return (
                  <motion.div
                    key={p.player.id}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1 z-10"
                    style={{ left: `${actualX}%`, top: `${actualY}%` }}
                  >
                    <div className={`w-7 h-7 rounded-full border-2 border-white flex items-center justify-center text-[9px] font-black text-white shadow-xl ${teamIdx === 0 ? 'bg-blue-600' : 'bg-red-600'}`}>
                      {p.player.number}
                    </div>
                    <span className="text-[7px] font-black text-white/60 truncate w-12 text-center bg-black/40 rounded-sm px-0.5">
                      {p.player.name.split(' ').pop()?.toUpperCase()}
                    </span>
                  </motion.div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8">
        {lineups.map((lineup, i) => (
          <div key={i} className="space-y-4">
            <div className="flex items-center gap-3">
              <img src={lineup.team.logo} className="w-6 h-6 object-contain" alt="" />
              <span className="text-xs font-black text-white italic underline decoration-blue-500/50 underline-offset-4">{lineup.team.name.toUpperCase()}</span>
            </div>
            <div className="space-y-2">
               {lineup.startXI.map(p => (
                 <div key={p.player.id} className="flex items-center justify-between text-[10px]">
                    <span className="text-white/40 font-bold w-4">{p.player.number}</span>
                    <span className="flex-1 text-white font-medium">{p.player.name}</span>
                    <span className="text-luxury-data !opacity-30">{p.player.pos}</span>
                 </div>
               ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
