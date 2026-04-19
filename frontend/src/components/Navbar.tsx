import { motion } from 'framer-motion';
import { LayoutGrid, Newspaper, Star, Trophy } from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const TABS = [
  { id: 'matches', label: 'Matches', icon: LayoutGrid },
  { id: 'news', label: 'News', icon: Newspaper },
  { id: 'favorites', label: 'Favorites', icon: Star },
  { id: 'standings', label: 'Standings', icon: Trophy },
];

export default function Navbar({ activeTab, setActiveTab }: NavbarProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-[100] pb-safe">
      <div className="absolute inset-0 bg-bg-deep/80 backdrop-blur-xl border-t border-white/5" />
      
      <div className="relative max-w-lg mx-auto flex items-center justify-around py-3 px-6">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex flex-col items-center gap-1.5 transition-all duration-300 group ${
                isActive ? 'text-white' : 'text-white/30 hover:text-white/50'
              }`}
            >
              <div className="relative">
                <Icon className={`w-6 h-6 transition-transform duration-500 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`} />
                {isActive && (
                  <motion.div
                    layoutId="nav-dot"
                    className="absolute -top-1 -right-1 w-1.5 h-1.5 bg-blue-500 rounded-full shadow-[0_0_8px_rgba(59,130,246,0.8)]"
                  />
                )}
              </div>
              <span className="text-[10px] font-bold tracking-tight">{tab.label}</span>
              
              {isActive && (
                <motion.div
                  layoutId="nav-pill"
                  className="absolute -bottom-2 w-8 h-1 bg-white rounded-full opacity-10"
                />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
