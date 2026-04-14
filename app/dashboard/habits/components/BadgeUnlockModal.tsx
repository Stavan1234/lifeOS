'use client';

import { AnimatePresence, motion } from 'motion/react';
import { badgeIconMap } from '@/lib/constants/badgeIcons';
import { X, Award } from 'lucide-react';
import { useEffect, useState } from 'react';

export function BadgeUnlockModal({ badges, onClose }: { badges: { name: string, icon: string }[], onClose: () => void }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if(badges && badges.length > 0) {
       // Disable body scroll when modal is open
       document.body.style.overflow = 'hidden';
    } else {
       document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    }
  }, [badges]);

  if (!mounted || !badges || badges.length === 0) return null;

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/30 backdrop-blur-sm p-4"
      >
        <motion.div 
          initial={{ scale: 0.8, y: 50, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.8, y: 20, opacity: 0 }}
          transition={{ type: "spring", bounce: 0.6 }}
          className="bg-card w-full max-w-sm rounded-2xl p-8 shadow-2xl relative border border-border flex flex-col items-center text-center overflow-hidden"
        >
          {/* Shine effect */}
          <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 via-transparent to-secondary/10 pointer-events-none" />
          
          <button onClick={onClose} className="absolute top-4 right-4 p-2 bg-secondary/20 hover:bg-secondary/40 text-foreground/50 hover:text-foreground rounded-full transition-colors z-10 active:scale-95">
            <X className="w-5 h-5" />
          </button>

          <h2 className="text-xs font-black text-primary/80 uppercase tracking-widest mb-6 relative z-10 mt-2">
            {badges.length > 1 ? "Badges Unlocked!" : "Badge Unlocked!"}
          </h2>

          <div className="flex gap-4 mb-4 relative z-10 justify-center flex-wrap w-full">
            {badges.map((b, i) => {
              const Icon = badgeIconMap[b.name] || Award;
              return (
                <motion.div 
                  key={i}
                  initial={{ rotate: -20, scale: 0 }}
                  animate={{ rotate: 0, scale: 1 }}
                  transition={{ type: "spring", delay: 0.1 + (i * 0.1) }}
                  className="flex flex-col items-center gap-5"
                >
                  <div className="bg-gradient-to-br from-primary to-secondary p-5 rounded-2xl shadow-lg shadow-primary/20 border-4 border-card relative">
                    <div className="absolute inset-0 bg-white/20 rounded-2xl"></div>
                    <Icon className="w-16 h-16 text-card relative z-10 drop-shadow-sm" />
                  </div>
                  <p className="font-extrabold text-foreground text-2xl tracking-tight">{b.name}</p>
                </motion.div>
              )
            })}
          </div>

          <p className="text-foreground/60 text-sm mt-3 mb-8 relative z-10 font-bold">
            Your systems are compounding. Keep going!
          </p>

          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.85 }}
            onClick={onClose}
            className="w-full bg-foreground text-background font-bold py-4 rounded-xl shadow-md relative z-10 transition-all text-lg"
          >
            Awesome
          </motion.button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
