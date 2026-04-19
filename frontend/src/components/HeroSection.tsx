import { useRef } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { useMatchStore } from '../store';

const LightStreak = ({ top, duration, delay }: { top: string, duration: number, delay: number }) => (
  <motion.div
    className="absolute h-[1px] w-[50%] bg-gradient-to-r from-transparent via-white/[0.2] to-transparent opacity-20"
    style={{ top }}
    animate={{ x: ["-100%", "200%"] }}
    transition={{ duration, repeat: Infinity, delay, ease: "linear" }}
  />
);

export default function HeroSection() {
  const { liveMatches, fetchMatches, loading } = useMatchStore();
  const wrapRef = useRef<HTMLDivElement>(null);
  
  const { scrollY } = useScroll({
    target: wrapRef,
    offset: ["start start", "end start"]
  });
  
  // Luxury Physics
  const smoothY = useSpring(scrollY, { stiffness: 100, damping: 30 });
  const bgY = useTransform(smoothY, [0, 800], ["0%", "50%"]);
  const contentY = useTransform(smoothY, [0, 600], [0, 150]);
  const contentOpacity = useTransform(smoothY, [0, 500], [1, 0]);

  return (
    <div ref={wrapRef} className="relative h-[80vh] min-h-[700px] w-full overflow-hidden flex items-center justify-center bg-bg-deep">
      
      {/* 1. Cinematic Shutter Backdrop */}
      <motion.div
        initial={{ y: "100%", opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0 overflow-hidden"
      >
        <motion.div
          style={{ y: bgY }}
          className="relative w-full h-[120%] bg-cover bg-center brightness-[0.3] scale-110"
        >
          <div 
            style={{ backgroundImage: "url('/stadium.png')" }}
            className="absolute inset-0 bg-cover bg-center opacity-80"
          />
          {/* Spatial Atmospheric Overlays */}
          <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-bg-deep to-transparent opacity-80" />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-bg-deep to-transparent" />
          <div className="absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-bg-deep to-transparent" />
          <div className="absolute inset-y-0 right-0 w-1/4 bg-gradient-to-l from-bg-deep to-transparent" />
        </motion.div>
      </motion.div>

      {/* 2. Light Streak Engine */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <LightStreak top="20%" duration={12} delay={0} />
        <LightStreak top="45%" duration={18} delay={-5} />
        <LightStreak top="70%" duration={15} delay={-2} />
      </div>

      {/* 3. Narrative Architecture */}
      <motion.div 
        style={{ y: contentY, opacity: contentOpacity }}
        className="relative z-20 text-center px-8"
      >
        {/* Dynamic Status Module */}
        <motion.div
          initial={{ opacity: 0, letterSpacing: "0.8em" }}
          animate={{ opacity: 1, letterSpacing: "0.4em" }}
          transition={{ duration: 2, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="luxury-btn glass-elite !rounded-full px-8 py-2.5 mb-14 inline-flex items-center gap-4 bg-white/[0.02]"
        >
          <motion.div
            animate={{ scale: [1, 1.4, 1], opacity: [1, 0.5, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-1.5 h-1.5 rounded-full bg-elite-red shadow-[0_0_12px_hsl(0,84%,60%)]"
          />
          <span className="text-[9px] font-bold text-white/50 uppercase">
            {liveMatches.length > 0 ? `LIVE BROADCAST: ${liveMatches.length} NODES` : 'SYSTEM: AWAITING DEPLOYMENT'}
          </span>
        </motion.div>

        {/* Cinematic Headline Branding */}
        <div className="relative mb-12 select-none">
          <motion.h1
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 1.2, delay: 0.8, ease: "easeOut" }}
            className="text-luxury-headline text-7xl md:text-[min(10vw,120px)] text-white tracking-[-0.06em]"
          >
            DECODE THE<br />
            <span className="text-gradient-purple italic font-black font-display">DYNAMICS</span>
          </motion.h1>
          {/* Subheader Accent Line */}
          <motion.div 
            initial={{ width: 0 }} animate={{ width: "20%" }} 
            transition={{ duration: 1.5, delay: 1.5, ease: "easeInOut" }}
            className="h-px bg-gradient-to-r from-transparent via-white/20 to-transparent mx-auto mt-8" 
          />
        </div>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1.2 }}
          className="text-white/30 text-lg md:text-xl font-medium tracking-tight max-w-2xl mx-auto mb-16 leading-relaxed"
        >
          Precision engineering meets global sports data. Modular telemetry for every match, every league, and every secondary event.
        </motion.p>

        {/* Primary Action Suite */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.4 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-6"
        >
          <button
            onClick={fetchMatches}
            className="luxury-btn glass-elite px-12 py-5 rounded-[20px] text-luxury-data !tracking-[0.3em] overflow-hidden group"
          >
            <div className={`w-1 h-1 rounded-full bg-blue-400 absolute left-8 top-1/2 -translate-y-1/2 ${loading ? 'animate-spin' : ''}`} />
            <span className="relative z-10">SYNC COMMAND</span>
          </button>
          
          <button className="luxury-btn bg-white text-black px-12 py-5 rounded-[20px] text-luxury-data !tracking-[0.3em] font-black hover:bg-white/90 shadow-[0_20px_40px_-10px_rgba(255,255,255,0.2)]">
            LIVE DECK
          </button>
        </motion.div>
      </motion.div>

      {/* Atmospheric Shadow Mask */}
      <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-bg-deep via-bg-deep/50 to-transparent z-10" />
    </div>
  );
}
