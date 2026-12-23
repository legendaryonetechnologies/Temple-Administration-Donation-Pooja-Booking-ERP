import { useState } from 'react';
import { cn } from '@/utils/cn';

const OFFICIAL_LOGO_URL = 'https://www.legendaryone.in/logo.png';

export function BrandLogo({ className, size = 32 }: { className?: string; size?: number }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={cn(
          'flex items-center justify-center rounded-md bg-temple-maroon text-temple-ivory font-heading font-bold shrink-0',
          className,
        )}
        style={{ width: size, height: size, fontSize: Math.max(10, Math.round(size * 0.36)) }}
        aria-label="Legendary One Logo"
      >
        LO
      </div>
    );
  }

  return (
    <img
      src={OFFICIAL_LOGO_URL}
      alt="Legendary One"
      width={size}
      height={size}
      onError={() => setFailed(true)}
      className={cn('object-contain shrink-0 select-none', className)}
      style={{ maxHeight: size, maxWidth: size * 2.4 }}
    />
  );
}

export function CraftedByLegendaryOne({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1 text-xs font-medium', className)}>
      <span className="legendary-gradient-text font-semibold">Crafted By</span>
      <a
        href="https://www.legendaryone.in/"
        target="_blank"
        rel="noopener noreferrer"
        className="legendary-gradient-text font-bold hover:underline"
      >
        Legendary One
      </a>
    </span>
  );
}
