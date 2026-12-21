import { cn } from '../../lib/utils';
import type { VehicleStatus, ShipmentStatus, DriverStatus, RiskLevel } from '../../types';

type Status = VehicleStatus | ShipmentStatus | DriverStatus | RiskLevel | string;

const STATUS_STYLES: Record<string, { bg: string; text: string; label: string }> = {
  // Vehicle
  'en-route': { bg: '#dbeafe', text: '#1d4ed8', label: 'En Route' },
  'active': { bg: '#d1fae5', text: '#065f46', label: 'Active' },
  'idle': { bg: '#f1f5f9', text: '#475569', label: 'Idle' },
  'loading': { bg: '#fef3c7', text: '#92400e', label: 'Loading' },
  'delayed': { bg: '#fee2e2', text: '#b91c1c', label: 'Delayed' },
  'maintenance': { bg: '#fce7f3', text: '#9d174d', label: 'Maintenance' },
  'offline': { bg: '#e5e7eb', text: '#374151', label: 'Offline' },
  // Shipment
  'draft': { bg: '#f1f5f9', text: '#475569', label: 'Draft' },
  'assigned': { bg: '#e0e7ff', text: '#3730a3', label: 'Assigned' },
  'dispatched': { bg: '#dbeafe', text: '#1d4ed8', label: 'Dispatched' },
  'in-transit': { bg: '#d1fae5', text: '#065f46', label: 'In Transit' },
  'at-risk': { bg: '#fce7f3', text: '#9d174d', label: 'At Risk' },
  'delivered': { bg: '#d1fae5', text: '#065f46', label: 'Delivered' },
  'cancelled': { bg: '#fee2e2', text: '#b91c1c', label: 'Cancelled' },
  // Driver
  'on-duty': { bg: '#d1fae5', text: '#065f46', label: 'On Duty' },
  'available': { bg: '#dbeafe', text: '#1d4ed8', label: 'Available' },
  'resting': { bg: '#fef3c7', text: '#92400e', label: 'Resting' },
  'off-duty': { bg: '#f1f5f9', text: '#475569', label: 'Off Duty' },
  'unavailable': { bg: '#fee2e2', text: '#b91c1c', label: 'Unavailable' },
  // Risk
  'low': { bg: '#d1fae5', text: '#065f46', label: 'Low Risk' },
  'medium': { bg: '#fef3c7', text: '#92400e', label: 'Medium Risk' },
  'high': { bg: '#fee2e2', text: '#b91c1c', label: 'High Risk' },
  'critical': { bg: '#fee2e2', text: '#7f1d1d', label: 'Critical' },
};

// Dark-mode-aware overrides
const STATUS_STYLES_DARK: Record<string, { bg: string; text: string }> = {
  'en-route': { bg: 'rgba(37,99,235,0.15)', text: '#93c5fd' },
  'active': { bg: 'rgba(16,185,129,0.15)', text: '#6ee7b7' },
  'idle': { bg: 'rgba(71,85,105,0.2)', text: '#94a3b8' },
  'loading': { bg: 'rgba(245,158,11,0.15)', text: '#fcd34d' },
  'delayed': { bg: 'rgba(239,68,68,0.15)', text: '#fca5a5' },
  'maintenance': { bg: 'rgba(236,72,153,0.15)', text: '#f9a8d4' },
  'offline': { bg: 'rgba(75,85,99,0.2)', text: '#9ca3af' },
  'in-transit': { bg: 'rgba(16,185,129,0.15)', text: '#6ee7b7' },
  'at-risk': { bg: 'rgba(236,72,153,0.15)', text: '#f9a8d4' },
  'delivered': { bg: 'rgba(16,185,129,0.15)', text: '#6ee7b7' },
  'cancelled': { bg: 'rgba(239,68,68,0.15)', text: '#fca5a5' },
  'on-duty': { bg: 'rgba(16,185,129,0.15)', text: '#6ee7b7' },
  'available': { bg: 'rgba(37,99,235,0.15)', text: '#93c5fd' },
  'low': { bg: 'rgba(16,185,129,0.15)', text: '#6ee7b7' },
  'medium': { bg: 'rgba(245,158,11,0.15)', text: '#fcd34d' },
  'high': { bg: 'rgba(239,68,68,0.15)', text: '#fca5a5' },
  'critical': { bg: 'rgba(239,68,68,0.2)', text: '#fca5a5' },
};

export default function StatusBadge({
  status, className, size = 'sm',
}: {
  status: Status; className?: string; size?: 'xs' | 'sm' | 'md';
}) {
  const isDark = document.documentElement.classList.contains('dark');
  const base = STATUS_STYLES[status] ?? { bg: '#f1f5f9', text: '#475569', label: status };
  const dark = STATUS_STYLES_DARK[status] ?? {};

  const bg = isDark ? dark.bg ?? base.bg : base.bg;
  const text = isDark ? dark.text ?? base.text : base.text;

  const sizeClasses = {
    xs: 'text-xs px-1.5 py-0.5',
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-2.5 py-1',
  };

  return (
    <span
      className={cn('inline-flex items-center rounded-full font-medium leading-none', sizeClasses[size], className)}
      style={{ background: bg, color: text }}
    >
      {base.label}
    </span>
  );
}
