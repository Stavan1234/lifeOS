// components/shared/VibeToggle.tsx
'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

const vibes = [
  { id: 'beast', label: 'Beast', color: 'bg-red-500' },
  { id: 'chill', label: 'Chill', color: 'bg-blue-500' },
  { id: 'low_energy', label: 'Low Energy', color: 'bg-gray-500' },
];

export function VibeToggle() {
  const [currentVibe, setCurrentVibe] = useState('chill');
  return (
    <div className="flex gap-2 bg-card border border-border rounded-full p-1">
      {vibes.map((vibe) => (
        <Button key={vibe.id} variant={currentVibe === vibe.id ? 'default' : 'ghost'} className={`rounded-full px-4 py-1 text-sm ${currentVibe === vibe.id ? vibe.color : ''}`} onClick={() => setCurrentVibe(vibe.id)}>
          {vibe.label}
        </Button>
      ))}
    </div>
  );
}
