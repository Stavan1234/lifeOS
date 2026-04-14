'use client';
import { Clock } from 'lucide-react';
import { useRef } from 'react';

export function TimePickerInput({ value, onChange }: { value: string; onChange: (val: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClick = () => {
    try {
      if (inputRef.current?.showPicker) {
         inputRef.current.showPicker();
      } else {
         inputRef.current?.focus();
      }
    } catch (e) {
      inputRef.current?.focus();
    }
  };

  return (
    <div 
      className="relative flex items-center w-full rounded-2xl border border-border bg-card/60 shadow-inner focus-within:ring-2 focus-within:ring-primary/50 focus-within:border-primary transition-all overflow-hidden cursor-pointer hover:bg-card/80"
      onClick={handleClick}
    >
      <div className="pl-4 pr-3 text-foreground/50 border-r border-border/50 h-full flex items-center justify-center bg-secondary/5">
        <Clock className="w-5 h-5 text-primary" />
      </div>
      <input
        ref={inputRef}
        type="time"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 p-3.5 bg-transparent border-none outline-none text-base font-semibold text-foreground appearance-none cursor-pointer hover:text-primary transition-colors focus:outline-none"
        style={{ colorScheme: 'dark light' }}
      />
    </div>
  );
}
