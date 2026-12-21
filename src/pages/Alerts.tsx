import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, X, AlertTriangle, Info, Zap, Settings } from 'lucide-react';
import { useFleetStore } from '../store/useFleetStore';
import { formatTimeAgo } from '../lib/utils';

const CAT_COLORS: Record<string, { bg: string; fg: string; border: string }> = {
  critical: { bg: 'rgba(239,68,68,0.08)', fg: '#ef4444', border: 'rgba(239,68,68,0.25)' },
  warning: { bg: 'rgba(245,158,11,0.08)', fg: '#f59e0b', border: 'rgba(245,158,11,0.25)' },
  info: { bg: 'rgba(59,130,246,0.08)', fg: '#3b82f6', border: 'rgba(59,130,246,0.25)' },
  system: { bg: 'rgba(99,102,241,0.08)', fg: '#6366f1', border: 'rgba(99,102,241,0.25)' },
};

function AlertIcon({ category }: { category: string }) {
  const props = { size: 16, style: { color: CAT_COLORS[category]?.fg ?? '#94a3b8', flexShrink: 0 } as React.CSSProperties };
  if (category === 'critical') return <AlertTriangle {...props} />;
  if (category === 'warning') return <AlertTriangle {...props} />;
  if (category === 'info') return <Info {...props} />;
  if (category === 'system') return <Settings {...props} />;
  return <Bell {...props} />;
}

const FILTER_OPTS = ['all', 'critical', 'warning', 'info', 'system'] as const;

export default function Alerts() {
  const navigate = useNavigate();
  const { alerts, acknowledgeAlert, resolveAlert } = useFleetStore();
  const [filter, setFilter] = useState<'all' | 'critical' | 'warning' | 'info' | 'system'>('all');
  const [showResolved, setShowResolved] = useState(false);

  const filtered = useMemo(() => {
    let list = [...alerts];
    if (!showResolved) list = list.filter(a => !a.resolved);
    if (filter !== 'all') list = list.filter(a => a.category === filter);
    return list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [alerts, filter, showResolved]);

  const unread = alerts.filter(a => !a.acknowledged && !a.resolved).length;
  const counts = useMemo(() => ({
    critical: alerts.filter(a => a.category === 'critical' && !a.resolved).length,
    warning: alerts.filter(a => a.category === 'warning' && !a.resolved).length,
    info: alerts.filter(a => a.category === 'info' && !a.resolved).length,
  }), [alerts]);

  const handleAckAll = () => {
    alerts.filter(a => !a.acknowledged).forEach(a => acknowledgeAlert(a.id));
  };

  return (
    <div className="p-4 space-y-4 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold" style={{ color: 'var(--fg)' }}>Alert Center</h1>
            {unread > 0 && (
              <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: '#ef4444', color: '#fff' }}>{unread}</span>
            )}
          </div>
          <p className="text-sm" style={{ color: 'var(--muted-fg)' }}>
            {counts.critical} critical · {counts.warning} warnings · {counts.info} info
          </p>
        </div>
        <button
          onClick={handleAckAll}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium"
          style={{ background: 'var(--muted)', color: 'var(--muted-fg)' }}
        >
          <CheckCheck size={14} /> Mark All Read
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 items-center">
        {FILTER_OPTS.map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className="px-3 py-1.5 rounded-lg text-xs font-medium capitalize"
            style={{
              background: filter === f ? (f === 'all' ? 'var(--primary)' : CAT_COLORS[f]?.fg ?? 'var(--primary)') : 'var(--muted)',
              color: filter === f ? '#fff' : 'var(--muted-fg)',
            }}
          >
            {f}
          </button>
        ))}
        <label className="flex items-center gap-1.5 text-xs ml-auto cursor-pointer" style={{ color: 'var(--muted-fg)' }}>
          <input type="checkbox" checked={showResolved} onChange={e => setShowResolved(e.target.checked)} className="rounded" />
          Show resolved
        </label>
      </div>

      {/* Alert List */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border p-12 text-center" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
          <Bell size={32} className="mx-auto mb-2" style={{ color: 'var(--border)' }} />
          <p className="text-sm" style={{ color: 'var(--muted-fg)' }}>No alerts {filter !== 'all' ? `with category "${filter}"` : ''}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(alert => {
            const colors = CAT_COLORS[alert.category] ?? CAT_COLORS.info;
            return (
              <div
                key={alert.id}
                className="rounded-xl border p-4 transition-all"
                style={{
                  background: alert.acknowledged ? 'var(--card)' : colors.bg,
                  borderColor: alert.acknowledged ? 'var(--border)' : colors.border,
                  opacity: alert.resolved ? 0.55 : 1,
                }}
              >
                <div className="flex items-start gap-3">
                  <AlertIcon category={alert.category} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-sm" style={{ color: 'var(--fg)' }}>{alert.title}</p>
                      {!alert.acknowledged && (
                        <span className="text-xs px-1.5 py-0.5 rounded-full font-bold" style={{ background: colors.fg, color: '#fff' }}>NEW</span>
                      )}
                      {alert.resolved && (
                        <span className="text-xs px-1.5 py-0.5 rounded-full" style={{ background: 'rgba(16,185,129,0.12)', color: '#10b981' }}>Resolved</span>
                      )}
                    </div>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--muted-fg)' }}>{alert.message}</p>
                    <div className="flex items-center gap-3 mt-2 flex-wrap">
                      <span className="text-xs" style={{ color: 'var(--muted-fg)' }}>{formatTimeAgo(alert.timestamp)}</span>
                      {alert.vehicleReg && (
                        <button
                          onClick={() => alert.vehicleId && navigate(`/fleet/${alert.vehicleId}`)}
                          className="text-xs font-mono"
                          style={{ color: 'var(--primary)' }}
                        >
                          {alert.vehicleReg}
                        </button>
                      )}
                      {alert.shipmentId && (
                        <button
                          onClick={() => navigate(`/shipments/${alert.shipmentId}`)}
                          className="text-xs font-mono"
                          style={{ color: 'var(--primary)' }}
                        >
                          {alert.shipmentId}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    {!alert.acknowledged && (
                      <button
                        onClick={() => acknowledgeAlert(alert.id)}
                        className="p-1.5 rounded-lg text-xs transition-colors"
                        title="Acknowledge"
                        style={{ background: colors.bg, color: colors.fg }}
                      >
                        <CheckCheck size={13} />
                      </button>
                    )}
                    {!alert.resolved && (
                      <button
                        onClick={() => resolveAlert(alert.id)}
                        className="p-1.5 rounded-lg text-xs transition-colors"
                        title="Resolve"
                        style={{ background: 'rgba(16,185,129,0.1)', color: '#10b981' }}
                      >
                        <X size={13} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
