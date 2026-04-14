'use client';
import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect } from 'react';

interface IdentityPreviewProps {
  totalCompletions: number;
  goalCompletions?: number;
  identityStatement: string;
}

export function IdentityPreview({ totalCompletions, goalCompletions = 200, identityStatement }: IdentityPreviewProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const percent = Math.min(100, (totalCompletions / goalCompletions) * 100);
  const filledCircles = Math.floor((percent / 100) * 30);
  const nextTarget = filledCircles < 30 ? filledCircles : -1;

  if (!identityStatement) return null;

  return (
    <div className="bg-card rounded-2xl border border-border p-6 sm:p-8 shadow-sm flex flex-col items-center hover:-translate-y-1 transition-transform duration-300 relative overflow-hidden group">
      <div className="absolute inset-0 bg-gradient-to-t from-primary/5 to-transparent pointer-events-none" />
      
      <h3 className="font-bold text-foreground/70 mb-6 text-center text-lg sm:text-xl relative z-10">
        Becoming: <span className="text-primary tracking-tight font-black">"{identityStatement}"</span>
      </h3>
      
      <div className="grid grid-cols-10 sm:grid-cols-10 gap-1.5 sm:gap-2 mb-6 relative z-10 w-full max-w-sm justify-center">
        {mounted && Array.from({ length: 30 }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: i * 0.02, type: 'spring', stiffness: 200 }}
            className={`w-4 h-4 sm:w-6 sm:h-6 rounded-full transition-all duration-300 mx-auto ${
              i < filledCircles 
                ? 'bg-primary shadow-md hover:scale-125 hover:shadow-lg' 
                : i === nextTarget 
                  ? 'bg-primary/20 animate-pulse border border-primary/50' 
                  : 'bg-secondary/30'
            }`}
          />
        ))}
        {!mounted && Array.from({ length: 30 }).map((_, i) => (
          <div key={i} className={`w-4 h-4 sm:w-6 sm:h-6 rounded-full mx-auto ${i < filledCircles ? 'bg-primary' : 'bg-secondary/30'}`} />
        ))}
      </div>

      <div className="flex items-center gap-2 relative z-10">
        <div className="w-full bg-secondary/30 rounded-full h-1.5 min-w-[120px] overflow-hidden">
          <motion.div 
            className="bg-primary h-full rounded-full" 
            initial={{ width: 0 }}
            animate={{ width: `${percent}%` }}
            transition={{ duration: 1, delay: 0.5 }}
          />
        </div>
        <p className="text-xs font-black text-primary uppercase tracking-widest min-w-[aukto]">
          {Math.floor(percent)}%
        </p>
      </div>
    </div>
  );
}
