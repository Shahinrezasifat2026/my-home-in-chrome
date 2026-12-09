import React from 'react';

interface Props {
  letter: string;
  size?: number;
  className?: string;
}

export function Icon3D({ letter, size = 28, className = '' }: Props) {
  const fontSize = Math.max(11, Math.round(size * 0.44));

  return (
    <div
      className={`inline-flex items-center justify-center rounded-lg bg-[#f0f0ed] dark:bg-[#1f2228] border border-zinc-900/[0.08] dark:border-zinc-100/[0.08] text-[#52525b] dark:text-[#a1a1aa] font-medium select-none shrink-0 ${className}`}
      style={{ width: size, height: size, fontSize }}
    >
      {letter.charAt(0).toUpperCase()}
    </div>
  );
}
