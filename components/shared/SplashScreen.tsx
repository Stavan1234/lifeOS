'use client';

import { motion, AnimatePresence } from 'motion/react';
import { useEffect, useState } from 'react';

interface SplashScreenProps {
  gifDurationMs?: number; // duration of your GIF in milliseconds (e.g., 3000 for 3 seconds)
}

export function SplashScreen({ gifDurationMs = 3000 }: SplashScreenProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [isPageLoaded, setIsPageLoaded] = useState(false);
  const [gifFinished, setGifFinished] = useState(false);

  useEffect(() => {
    // Check if page is already loaded
    if (document.readyState === 'complete') {
      setIsPageLoaded(true);
    } else {
      const handleLoad = () => setIsPageLoaded(true);
      window.addEventListener('load', handleLoad);
      return () => window.removeEventListener('load', handleLoad);
    }
  }, []);

  useEffect(() => {
    // Timer for GIF duration
    const timer = setTimeout(() => {
      setGifFinished(true);
    }, gifDurationMs);

    return () => clearTimeout(timer);
  }, [gifDurationMs]);

  useEffect(() => {
    // Hide splash only when both conditions are met
    if (isPageLoaded && gifFinished) {
      setIsVisible(false);
    }
  }, [isPageLoaded, gifFinished]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-gradient-to-b from-[#dfeff2] via-background to-background"
        >
          {/* Main Logo Animation */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{
              type: 'spring',
              stiffness: 300,
              damping: 25,
              delay: 0.1,
            }}
            className="relative"
          >
            <div className="relative p-6 rounded-3xl bg-[#dfeff2]">
              <img
                src="/splash-logo.gif"
                alt="LifeOS Logo"
                className="w-120 h-120 object-contain rounded-2xl"
              />
              {/* Fade Overlay */}
              <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-background via-transparent to-background opacity-80" />
            </div>
          </motion.div>

          {/* Loading Dots */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="mt-8 flex gap-2"
          >
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                animate={{ y: [0, -8, 0] }}
                transition={{
                  duration: 0.6,
                  repeat: Infinity,
                  delay: i * 0.15,
                  ease: 'easeInOut',
                }}
                className="w-2 h-2 rounded-full bg-primary"
              />
            ))}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}