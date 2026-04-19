import { memo, useRef } from 'react';
import { motion, useMotionValue, useTransform, useSpring } from 'framer-motion';
import { Activity, Shield, Cpu, Bell, BellOff, Star } from 'lucide-react';
import { useMatchStore, type Match } from '../store';
import LiveBadge from './LiveBadge';
import CountdownTimer from './CountdownTimer';
import ShareButtons from './ShareButtons';

const THEMES: Record<string, { accent: string; glow: string; border: string }> = {
  'Premier League':    { accent: 'text-elite-purple', glow: 'glow-elite-purple', border: 'border-white/[0.08]' },
  'La Liga':           { accent: 'text-elite-red',    glow: 'glow-elite-red',    border: 'border-white/[0.08]' },
  'Champions League':  { accent: 'text-elite-blue',   glow: 'glow-elite-blue',   border: 'border-white/[0.08]' },
  'Serie A':           { accent: 'text-elite-emerald', glow: 'glow-elite-emerald', border: 'border-white/[0.08]' },
};

const DEFAULT_THEME = { accent: 'text-white/40', glow: '', border: 'border-white/05' };

function getTeamInitials(name: string) {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
}

interface MatchCardProps { match: Match; index: number; onSelect: (m: Match) => void; }

const MatchCard = memo(({ match, index, onSelect }: MatchCardProps) => {
  const { toggleWatchlist, watchlist, toggleFavorite, favorites } = useMatchStore();
  const theme = THEMES[match.competition] ?? DEFAULT_THEME;
  const matchName = `${match.home_team} vs ${match.away_team}`;
  const isWatched = watchlist.includes(match.api_id);
  const isFav = favorites.teams.includes(match.api_id); // Simple mapping for demo

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: index * 0.05 }}
      onClick={() => onSelect(match)}
      className="glass-elite rounded-3xl p-5 group cursor-pointer border-white/5 hover:border-white/20 transition-all duration-500 relative overflow-hidden"
    >
      {/* Indicator for Live Match */}
      {match.status === 'LIVE' && (
        <div className="absolute top-0 left-0 w-1 h-full bg-blue-500 shadow-[2px_0_12px_rgba(59,130,246,0.5)]" />
      )}

      <div className="flex items-center justify-between gap-6">
        {/* Teams & Score Module */}
        <div className="flex-1 space-y-4">
          <div className="flex items-center justify-between group/team">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/5 flex items-center justify-center text-xs font-black text-white/40 group-hover/team:text-white transition-colors">
                {match.home_team[0]}
              </div>
              <span className="text-sm font-bold text-white/90 group-hover:text-white transition-colors">
                {match.home_team}
              </span>
            </div>
            {match.status !== 'UPCOMING' && (
              <span className="text-lg font-black font-display tabular-nums">
                {match.home_score}
              </span>
            )}
          </div>

          <div className="flex items-center justify-between group/team">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/5 flex items-center justify-center text-xs font-black text-white/40 group-hover/team:text-white transition-colors">
                {match.away_team[0]}
              </div>
              <span className="text-sm font-bold text-white/90 group-hover:text-white transition-colors">
                {match.away_team}
              </span>
            </div>
            {match.status !== 'UPCOMING' && (
              <span className="text-lg font-black font-display tabular-nums">
                {match.away_score}
              </span>
            )}
          </div>
        </div>

        {/* State & Control Module */}
        <div className="flex flex-col items-end gap-3 min-w-[100px]">
          <div className="flex items-center gap-1.5">
            {match.status === 'LIVE' ? (
              <div className="px-2 py-0.5 rounded-md bg-blue-500/10 border border-blue-500/40">
                <span className="text-[9px] font-black text-blue-400 animate-pulse tracking-widest">LIVE</span>
              </div>
            ) : (
              <div className="flex flex-col items-end">
                <span className="text-[9px] font-black text-white/40 uppercase tracking-tighter">
                  {new Date(match.kickoff_time).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                </span>
                <span className="text-[11px] font-black text-luxury-data">
                  {match.status === 'UPCOMING' ? new Date(match.kickoff_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'FT'}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={(e) => { e.stopPropagation(); toggleFavorite('teams', match.api_id); }}
              className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all duration-300 ${
                isFav ? 'text-blue-400 bg-blue-400/10' : 'text-white/10 hover:text-white/30'
              }`}
            >
              <Star className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); toggleWatchlist(match.api_id, match.competition, matchName); }}
              className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all duration-300 ${
                isWatched ? 'text-elite-red bg-elite-red/10' : 'text-white/10 hover:text-white/30'
              }`}
            >
              <Bell className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Mini Competition Label */}
      <div className="mt-4 pt-3 border-t border-white/[0.03] flex items-center justify-between text-[8px] font-black tracking-widest text-white/10 opacity-60 group-hover:opacity-100 transition-opacity">
        <span>{match.competition.toUpperCase()}</span>
        <span>ID: {match.api_id}</span>
      </div>
    </motion.div>
  );
});

export default MatchCard;
