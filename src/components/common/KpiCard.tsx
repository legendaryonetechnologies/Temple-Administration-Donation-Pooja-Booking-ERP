import type { LucideIcon } from 'lucide-react';
import { cn } from '@/utils/cn';

interface KpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  tone?: 'maroon' | 'gold' | 'emerald' | 'saffron' | 'neutral';
  onClick?: () => void;
}

const TONE_STYLES = {
  maroon: 'bg-temple-maroon/10 text-temple-maroon dark:bg-temple-maroon/30 dark:text-amber-200',
  gold: 'bg-temple-gold/15 text-amber-800 dark:bg-temple-gold/25 dark:text-amber-300',
  emerald: 'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
  saffron: 'bg-amber-500/10 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
  neutral: 'bg-muted text-muted-foreground',
};

export function KpiCard({ title, value, subtitle, icon: Icon, tone = 'maroon', onClick }: KpiCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'group flex w-full items-start justify-between rounded-lg border bg-card p-3.5 text-left transition-all',
        onClick && 'cursor-pointer hover:border-temple-gold/60 hover:shadow-sm',
      )}
    >
      <div className="min-w-0 flex-1 pr-2">
        <p className="truncate text-xs font-medium text-muted-foreground">{title}</p>
        <p className="mt-1 truncate font-heading text-xl font-bold tracking-tight tabular-nums text-foreground">
          {value}
        </p>
        {subtitle && <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{subtitle}</p>}
      </div>
      <div className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-md', TONE_STYLES[tone])}>
        <Icon className="h-4.5 w-4.5" size={18} />
      </div>
    </button>
  );
}
