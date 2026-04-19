import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Activity, Shield, Users, MessageSquare, BarChart3, Target, Calendar } from 'lucide-react';
import axios from 'axios';
import { type Match } from '../store';
import StatBar from './StatBar';
import TacticalBoard from './TacticalBoard';

interface MatchCenterProps {
  match: Match;
  onClose: () => void;
}

const TABS = [
  { id: 'overview', label: 'OVERVIEW', icon: Activity },
  { id: 'stats', label: 'STATS', icon: BarChart3 },
  { id: 'lineups', label: 'LINEUPS', icon: Users },
  { id: 'commentary', label: 'TIMELINE', icon: MessageSquare },
];

export default function MatchCenter({ match, onClose }: MatchCenterProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [details, setDetails] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const res = await axios.get(`http://localhost:8001/api/match/${match.api_id}/details`);
        setDetails(res.data);
      } catch (err) {
        // Silenced network error for cleaner match telemetry experience
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [match.api_id]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/90 backdrop-blur-xl"
    >
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        className="relative w-full max-w-2xl h-[95vh] sm:h-[85vh] bg-bg-deep rounded-t-[40px] sm:rounded-[40px] border-t sm:border border-white/10 shadow-[0_-24px_48px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden"
      >
        {/* Header Unit */}
        <div className="p-8 border-b border-white/5 bg-gradient-to-b from-white/[0.02] to-transparent">
          <button 
            onClick={onClose}
            className="absolute top-6 right-8 w-10 h-10 rounded-full bg-white/5 border border-white/5 flex items-center justify-center hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5 text-white/40" />
          </button>

          <div className="flex flex-col items-center gap-6 mt-4 pb-2">
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10">
              <Calendar className="w-3 h-3 text-luxury-data" />
              <span className="text-[9px] font-black tracking-widest text-luxury-data uppercase">
                {new Date(match.kickoff_time).toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              </span>
            </div>

            <div className="flex items-center justify-center gap-10 md:gap-16 w-full">
              <div className="flex flex-col items-center gap-4 flex-1">
                <div className="w-20 h-20 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-center">
                  <img src={`https://media.api-sports.io/football/teams/${match.id}.png`} className="w-12 h-12 object-contain" alt="" />
                </div>
                <h2 className="text-sm font-black text-white text-center tracking-tight leading-tight uppercase">{match.home_team}</h2>
              </div>

              <div className="flex flex-col items-center gap-2">
                <div className="flex items-center gap-6">
                  <span className="text-5xl md:text-6xl font-black italic text-white tabular-nums">
                    {match.home_score ?? 0}
                  </span>
                  <div className="w-px h-10 bg-white/10" />
                  <span className="text-5xl md:text-6xl font-black italic text-white tabular-nums">
                    {match.away_score ?? 0}
                  </span>
                </div>
                <div className="px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20">
                   <span className="text-[9px] font-black text-blue-400 tracking-widest uppercase">{match.status}</span>
                </div>
              </div>

              <div className="flex flex-col items-center gap-4 flex-1">
                <div className="w-20 h-20 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-center">
                   <img src={`https://media.api-sports.io/football/teams/${match.id}.png`} className="w-12 h-12 object-contain shadow-2xl" alt="" />
                </div>
                <h2 className="text-sm font-black text-white text-center tracking-tight leading-tight uppercase">{match.away_team}</h2>
              </div>
            </div>
          </div>
        </div>

        {/* Tactical Navigation */}
        <div className="flex items-center justify-around px-4 border-b border-white/5">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative py-6 px-4 flex items-center gap-3 transition-all duration-300 ${
                  isActive ? 'text-white' : 'text-white/20 hover:text-white/40'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-[10px] font-black tracking-widest">{tab.label}</span>
                {isActive && (
                  <motion.div 
                    layoutId="tab-underline"
                    className="absolute bottom-0 left-0 right-0 h-1 bg-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.6)]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Dynamic Content Reservoir */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <AnimatePresence mode="wait">
            {loading ? (
              <div className="h-full flex flex-col items-center justify-center gap-4 opacity-20">
                <div className="w-10 h-10 border-2 border-t-white border-white/5 rounded-full animate-spin" />
                <span className="text-[10px] font-black tracking-[0.3em]">SYNCHRONIZING TELEMETRY</span>
              </div>
            ) : (
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-10"
              >
                {!details && (
                   <div className="h-[40vh] flex flex-col items-center justify-center gap-4 opacity-20">
                      <Target className="w-12 h-12 text-white/40" />
                      <span className="text-[10px] font-black tracking-[0.3em]">TELEMETRY UNAVAILABLE</span>
                   </div>
                )}

                {activeTab === 'overview' && details && (
                    <div className="space-y-12">
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                         {/* 1. Real Predictions Data */}
                          <div className="space-y-6">
                             <div className="flex flex-col gap-1">
                                <h3 className="text-[10px] font-black text-white/30 tracking-[0.2em]">WIN PROBABILITY (%)</h3>
                                <p className="text-[8px] text-white/10 font-bold uppercase">Real-time betting algorithms predicting match outcome</p>
                             </div>
                            {details.predictions?.predictions?.percent ? (
                              <>
                                <div className="flex h-3 rounded-full bg-white/5 overflow-hidden">
                                   <div className="h-full bg-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.5)]" style={{ width: details.predictions.predictions.percent.home }} />
                                   <div className="h-full bg-white/20" style={{ width: details.predictions.predictions.percent.draw }} />
                                   <div className="h-full bg-luxury-red" style={{ width: details.predictions.predictions.percent.away }} />
                                </div>
                                <div className="flex justify-between text-[11px] font-bold">
                                   <span className="text-blue-400">HOME {details.predictions.predictions.percent.home}</span>
                                   <span className="text-white/40">DRAW {details.predictions.predictions.percent.draw}</span>
                                   <span className="text-luxury-red">AWAY {details.predictions.predictions.percent.away}</span>
                                </div>
                              </>
                            ) : (
                              <div className="text-[10px] text-white/20 italic">ODDS DATA UNAVAILABLE</div>
                            )}
                         </div>

                        {/* 2. Real xG Data */}
                        <div className="space-y-4">
                           <div className="flex flex-col gap-1">
                              <h3 className="text-[10px] font-black text-white/30 tracking-[0.2em]">EXPECTED GOALS (xG)</h3>
                              <p className="text-[8px] text-white/10 font-bold uppercase">Metric measuring the quality of goalscoring chances</p>
                           </div>
                           <div className="flex items-center justify-between">
                              <span className="text-3xl font-black font-display italic text-blue-500">
                                {details.statistics?.[0]?.statistics.find((s: any) => s.type === "expected_goals")?.value || '0.00'}
                              </span>
                              <div className="flex-1 mx-6 h-px bg-white/10" />
                              <span className="text-3xl font-black font-display italic text-luxury-red">
                                {details.statistics?.[1]?.statistics.find((s: any) => s.type === "expected_goals")?.value || '0.00'}
                              </span>
                           </div>
                        </div>
                      </div>

                       <div className="space-y-6">
                          <div className="flex flex-col gap-1">
                             <h3 className="text-[10px] font-black text-white/30 tracking-[0.2em]">LIVE TIMELINE (MINS)</h3>
                             <p className="text-[8px] text-white/10 font-bold uppercase">Chronological broadcast of match critical incidents</p>
                          </div>
                         <div className="space-y-4">
                            {details.events?.map((e: any, i: number) => (
                               <div key={i} className="flex gap-6 items-start">
                                  <span className="text-[11px] font-black text-blue-500 w-8">{e.time.elapsed}'</span>
                                  <div className="flex flex-col">
                                     <span className="text-sm font-bold text-white">{e.type.toUpperCase()} - {e.detail}</span>
                                     <span className="text-[10px] text-white/30 font-bold">{e.player.name} ({e.team.name})</span>
                                  </div>
                               </div>
                            ))}
                         </div>
                      </div>
                   </div>
                )}

                {activeTab === 'stats' && details && (
                  <div className="space-y-8">
                    {details.statistics?.[0]?.statistics.map((stat: any, i: number) => {
                       const homeVal = stat.value || 0;
                       const awayVal = details.statistics?.[1]?.statistics?.[i]?.value || 0;
                       return (
                         <StatBar 
                          key={stat.type}
                          label={stat.type.toUpperCase()}
                          homeValue={homeVal}
                          awayValue={awayVal}
                         />
                       );
                    })}
                  </div>
                )}

                {activeTab === 'lineups' && details && (
                  <TacticalBoard lineups={details.lineups} />
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
}
