'use client';
import confetti from 'canvas-confetti';
import { useEffect } from 'react';

export function useConfettiOnBadge(newBadges: {name: string, icon: string}[]) {
  useEffect(() => {
    if (newBadges && newBadges.length > 0) {
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#84D2C5', '#FFB5A7', '#FFD166'],
        disableForReducedMotion: true
      });
    }
  }, [newBadges]);
}
