import React, { useState } from 'react';
import { Icon3D } from '../Icon3D/Icon3D';

interface SearchEngineIconProps {
  name: string;
  url: string;
  size?: number;
}

export function SearchEngineIcon({ name, url, size = 24 }: SearchEngineIconProps) {
  const [error, setError] = useState(false);

  const getDomain = (urlStr: string) => {
    try {
      // Handles standard URLs
      return new URL(urlStr).hostname;
    } catch {
      // Fallback for simple domain strings or malformed URLs
      try {
        const formattedUrl = urlStr.includes('://') ? urlStr : `https://${urlStr}`;
        return new URL(formattedUrl).hostname;
      } catch {
        return '';
      }
    }
  };

  const domain = getDomain(url);
  const faviconUrl = domain 
    ? `https://www.google.com/s2/favicons?domain=${domain}&sz=64`
    : '';

  if (!faviconUrl || error) {
    const letter = name ? name.charAt(0).toUpperCase() : 'S';
    return <Icon3D letter={letter} size={size} />;
  }

  return (
    <div 
      className="flex items-center justify-center rounded-[8px] bg-white dark:bg-[#3a3a3c] overflow-hidden shadow-sm border border-[#c6c6c8]/10 dark:border-[#38383a]/10 shrink-0"
      style={{ width: size, height: size, padding: `${Math.round(size * 0.15)}px` }}
    >
      <img
        src={faviconUrl}
        alt={name}
        className="w-full h-full object-contain"
        onError={() => setError(true)}
      />
    </div>
  );
}
