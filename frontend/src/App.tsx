import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, LayoutGroup } from 'framer-motion';
import { Activity } from 'lucide-react';
import { useMatchStore, type Match } from './store';
import HeroSection from './components/HeroSection';
import LeagueSection from './components/LeagueSection';
import MatchCard from './components/MatchCard';
import NewsSection from './components/NewsSection';
import MatchCenter from './components/MatchCenter';
import FilterBar from './components/FilterBar';
import LoaderSkeleton from './components/LoaderSkeleton';
import ToastContainer from './components/ToastContainer';
import Navbar from './components/Navbar';
import StandingsView from './components/StandingsView';
import ScorersView from './components/ScorersView';

// --- Ambient Physics Components ---

const AmbientParticles = () => {
  const particles = useMemo(() => Array.from({ length: 20 }).map((_, i) => ({
    id: i,
    size: Math.random() * 2 + 1,
    x: Math.random() * 100,
    y: Math.random() * 100,
    duration: Math.random() * 20 + 20,
    delay: Math.random() * -20,
  })), []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {particles.map(p => (
        <motion.div
          key={p.id}
          className="absolute rounded-full bg-white/[0.03] blur-[1px]"
          style={{ width: p.size, height: p.size, left: `${p.x}%`, top: `${p.y}%` }}
          animate={{
            y: [0, -200, 0],
            x: [0, 50, 0],
            opacity: [0, 0.5, 0],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            delay: p.delay,
            ease: "linear"
          }}
        />
      ))}
    </div>
  );
};

const LightRing = ({ color, size, duration, delay }: { color: string, size: string, duration: number, delay: number }) => (
  <motion.div
    className={`absolute rounded-full mix-blend-screen opacity-[0.08] blur-[120px] ${color}`}
    style={{ width: size, height: size }}
    animate={{
      x: ["-20%", "20%", "-20%"],
      y: ["-20%", "20%", "-20%"],
      scale: [1, 1.2, 1],
    }}
    transition={{
      duration,
      repeat: Infinity,
      delay,
      ease: "easeInOut"
    }}
  />
);

function groupByLeague(matches: Match[]): Record<string, Match[]> {
  return matches.reduce((acc, m) => {
    (acc[m.competition] = acc[m.competition] || []).push(m);
    return acc;
  }, {} as Record<string, Match[]>);
}

export default function App() {
  const { upcomingMatches, liveMatches, finishedMatches, loading, fetchMatches, fetchWatchlist, fetchNews, activeFilter, favorites } = useMatchStore();
  const [scrolled, setScrolled] = useState(false);
  const [activeTab, setActiveTab] = useState('matches');
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);

  useEffect(() => {
    fetchMatches();
    fetchWatchlist();
    fetchNews();
    const id = setInterval(fetchMatches, 30000);
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => {
      clearInterval(id);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const allMatches = useMemo(() => {
    let base = [...liveMatches, ...upcomingMatches, ...finishedMatches];
    
    // 1. Tab Filtering
    if (activeTab === 'favorites') {
      base = base.filter(m => favorites.teams.includes(m.api_id));
    }
    
    // 2. Status Filtering (if in Matches tab)
    if (activeTab === 'matches' || activeTab === 'favorites') {
      if (activeFilter === 'LIVE') base = base.filter(m => m.status === 'LIVE');
      if (activeFilter === 'UPCOMING') base = base.filter(m => m.status === 'UPCOMING');
      if (activeFilter === 'FINISHED') base = base.filter(m => m.status === 'FINISHED');
    }
    
    return base;
  }, [activeTab, activeFilter, liveMatches, upcomingMatches, finishedMatches, favorites]);

  const byLeague = useMemo(() => groupByLeague(allMatches), [allMatches]);
  const leagues  = Object.keys(byLeague);

  return (
    <div className="relative min-h-screen bg-bg-deep overflow-x-hidden selection:bg-blue-500/30">
      {/* Premium Ambient Architecture */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <LightRing color="bg-blue-600" size="100vw" duration={40} delay={0} />
        <LightRing color="bg-indigo-900" size="80vw" duration={50} delay={-20} />
        <AmbientParticles />
      </div>

      <div className="relative z-10">
        {activeTab === 'matches' && <HeroSection />}

        <main className={`max-w-4xl mx-auto px-4 pb-48 ${activeTab !== 'matches' ? 'pt-12' : ''}`}>
          
          {/* Header Action Bar */}
          <div className="sticky top-0 z-50 mb-10 py-4 -mx-4 px-4 backdrop-blur-md bg-bg-deep/40">
            <div className={`flex items-center justify-between gap-4 transition-all duration-300 ${scrolled ? 'opacity-100' : ''}`}>
               <div className="flex flex-col">
                  <h1 className="text-xl font-black italic tracking-tighter text-white">
                    {activeTab.toUpperCase()}
                  </h1>
                  <span className="text-[9px] font-black text-blue-500 tracking-[0.2em]">LIVE_BROADCAST_HUB</span>
               </div>
               
               <div className="flex items-center gap-3">
                  {(activeTab === 'matches' || activeTab === 'favorites') && <FilterBar />}
                  <button 
                    onClick={fetchMatches}
                    className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all active:scale-95"
                  >
                    <Activity className={`w-4 h-4 text-white/40 ${loading ? 'animate-pulse' : ''}`} />
                  </button>
               </div>
            </div>
          </div>

          <LayoutGroup>
            <AnimatePresence mode="wait">
              {(activeTab === 'matches' || activeTab === 'favorites') && (
                <motion.div
                  key="match-feed"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-12"
                >
                  {leagues.length === 0 && !loading ? (
                    <div className="py-32 text-center space-y-4">
                       <span className="text-6xl grayscale opacity-20 block">📅</span>
                       <h3 className="text-luxury-headline text-white/20">NO MATCHES FOUND</h3>
                       <p className="text-luxury-data !opacity-40 text-sm">Check back later for live coverage or refine your filters.</p>
                    </div>
                  ) : (
                    leagues.map(league => (
                      <div key={league} className="space-y-6">
                        <div className="flex items-center gap-3 ml-2">
                           <div className="w-1 h-4 bg-white/20 rounded-full" />
                           <h3 className="text-[11px] font-black text-white/40 tracking-[0.2em]">{league.toUpperCase()}</h3>
                        </div>
                        <div className="grid grid-cols-1 gap-4">
                          {byLeague[league].map((m, i) => (
                            <MatchCard 
                              key={m.id} 
                              match={m} 
                              index={i} 
                              onSelect={setSelectedMatch}
                            />
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </motion.div>
              )}

              {activeTab === 'news' && (
                <motion.div key="news" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <NewsSection />
                </motion.div>
              )}

              {activeTab === 'standings' && (
                <motion.div key="standings" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <StandingsView />
                </motion.div>
              )}
            </AnimatePresence>
          </LayoutGroup>
        </main>
      </div>

      <AnimatePresence>
        {selectedMatch && (
          <MatchCenter 
            match={selectedMatch} 
            onClose={() => setSelectedMatch(null)} 
          />
        )}
      </AnimatePresence>

      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      <ToastContainer />
    </div>
  );
}
