import { useNavigate } from 'react-router-dom';
import { cn } from '../../lib/utils';
import type { LucideIcon } from 'lucide-react';

interface KpiCardProps {
  label: string;
  value: string | number;
  sub?: string;
  icon?: LucideIcon;
  color?: 'blue' | 'green' | 'amber' | 'red' | 'purple' | 'default';
  to?: string;
  trend?: { value: string; positive: boolean };
  className?: string;
  onClick?: () => void;
}

const COLOR_MAP = {
  blue: { icon: '#3b82f6', bg: 'rgba(59,130,246,0.08)' },
  green: { icon: '#10b981', bg: 'rgba(16,185,129,0.08)' },
  amber: { icon: '#f59e0b', bg: 'rgba(245,158,11,0.08)' },
  red: { icon: '#ef4444', bg: 'rgba(239,68,68,0.08)' },
  purple: { icon: '#8b5cf6', bg: 'rgba(139,92,246,0.08)' },
  default: { icon: 'var(--muted-fg)', bg: 'var(--muted)' },
};

export default function KpiCard({
  label, value, sub, icon: Icon, color = 'default',
  to, trend, className, onClick,
}: KpiCardProps) {
  const navigate = useNavigate();
  const colors = COLOR_MAP[color];

  const handleClick = () => {
    if (onClick) onClick();
    else if (to) navigate(to);
  };

  const isClickable = !!(to || onClick);

  return (
    <div
      className={cn(
        'rounded-xl border p-4 transition-all',
        isClickable ? 'cursor-pointer hover:shadow-md active:scale-[0.98]' : '',
        className,
      )}
      style={{
        background: 'var(--card)',
        borderColor: 'var(--border)',
        boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
      }}
      onClick={handleClick}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={isClickable ? (e) => e.key === 'Enter' && handleClick() : undefined}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="text-xs max-sm:text-[11px] max-[340px]:text-[10px] font-medium uppercase tracking-wide max-sm:tracking-normal mb-1.5" style={{ color: 'var(--muted-fg)' }}>
            {label}
          </p>
          <p className="text-2xl font-bold leading-none" style={{ color: 'var(--fg)' }}>{value}</p>
          {sub && (
            <p className="text-xs mt-1" style={{ color: 'var(--muted-fg)' }}>{sub}</p>
          )}
          {trend && (
            <div className="flex items-center gap-1 mt-1.5">
              <span
                className="text-xs font-semibold"
                style={{ color: trend.positive ? '#10b981' : '#ef4444' }}
              >
                {trend.positive ? '↑' : '↓'} {trend.value}
              </span>
              <span className="text-xs" style={{ color: 'var(--muted-fg)' }}>vs last week</span>
            </div>
          )}
        </div>
        {Icon && (
          <div className="p-2.5 max-sm:p-1.5 max-[380px]:hidden rounded-xl flex-shrink-0 [&_svg]:max-sm:size-4" style={{ background: colors.bg }}>
            <Icon size={18} style={{ color: colors.icon }} />
          </div>
        )}
      </div>
    </div>
  );
}
