import { useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Bell, CheckCheck } from 'lucide-react';
import { useFleetStore } from '../../store/useFleetStore';
import { formatTimeAgo } from '../../lib/utils';
import { cn } from '../../lib/utils';

const CATEGORY_COLORS: Record<string, string> = {
  critical: '#ef4444',
  warning: '#f59e0b',
  info: '#3b82f6',
  system: '#8b5cf6',
};

export default function NotificationCenter() {
  const { alerts, acknowledgeAlert, resolveAlert, setNotificationCenterOpen } = useFleetStore();
  const navigate = useNavigate();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setNotificationCenterOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const recent = alerts.filter(a => !a.resolved).slice(0, 12);
  const unread = alerts.filter(a => !a.acknowledged && !a.resolved);

  return (
    <>
      <div
        className="fixed inset-0 z-40"
        style={{ background: 'rgba(0,0,0,0.2)' }}
        onClick={() => setNotificationCenterOpen(false)}
      />
      <div
        ref={ref}
        className="fixed top-14 right-4 w-96 z-50 rounded-2xl border shadow-2xl overflow-hidden fade-in"
        style={{ background: 'var(--card)', borderColor: 'var(--border)', maxHeight: '80vh' }}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-2">
            <Bell size={16} style={{ color: 'var(--primary)' }} />
            <h2 className="font-semibold text-sm" style={{ color: 'var(--fg)' }}>Notifications</h2>
            {unread.length > 0 && (
              <span className="px-2 py-0.5 rounded-full text-xs font-semibold" style={{ background: '#ef4444', color: '#fff' }}>
                {unread.length}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1">
            {unread.length > 0 && (
              <button
                onClick={() => unread.forEach(a => acknowledgeAlert(a.id))}
                className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs transition-colors"
                style={{ color: 'var(--muted-fg)' }}
                onMouseEnter={e => (e.currentTarget.style.background = 'var(--muted)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
              >
                <CheckCheck size={13} />
                Mark all read
              </button>
            )}
            <button
              onClick={() => setNotificationCenterOpen(false)}
              className="p-1.5 rounded-lg transition-colors"
              style={{ color: 'var(--muted-fg)' }}
              onMouseEnter={e => (e.currentTarget.style.background = 'var(--muted)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            >
              <X size={15} />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto" style={{ maxHeight: 'calc(80vh - 100px)' }}>
          {recent.length === 0 ? (
            <div className="flex flex-col items-center py-10 gap-2">
              <Bell size={28} style={{ color: 'var(--border)' }} />
              <p className="text-sm" style={{ color: 'var(--muted-fg)' }}>No active notifications</p>
            </div>
          ) : (
            recent.map(alert => (
              <div
                key={alert.id}
                className={cn('px-4 py-3 border-b transition-colors cursor-pointer', !alert.acknowledged ? 'border-l-2' : '')}
                style={{
                  borderColor: !alert.acknowledged ? CATEGORY_COLORS[alert.category] : 'var(--border)',
                  borderBottomColor: 'var(--border)',
                  background: !alert.acknowledged ? `${CATEGORY_COLORS[alert.category]}08` : 'transparent',
                }}
                onClick={() => {
                  acknowledgeAlert(alert.id);
                  if (alert.vehicleId) navigate(`/fleet/${alert.vehicleId}`);
                  else if (alert.shipmentId) navigate(`/shipments/${alert.shipmentId}`);
                  else navigate('/alerts');
                  setNotificationCenterOpen(false);
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span
                        className="text-xs font-semibold uppercase tracking-wide"
                        style={{ color: CATEGORY_COLORS[alert.category] }}
                      >
                        {alert.category}
                      </span>
                      {!alert.acknowledged && (
                        <span className="w-1.5 h-1.5 rounded-full" style={{ background: CATEGORY_COLORS[alert.category] }} />
                      )}
                    </div>
                    <p className="text-sm font-medium truncate" style={{ color: 'var(--fg)' }}>{alert.title}</p>
                    <p className="text-xs mt-0.5 line-clamp-2" style={{ color: 'var(--muted-fg)' }}>{alert.message}</p>
                    <p className="text-xs mt-1" style={{ color: 'var(--muted-fg)' }}>{formatTimeAgo(alert.timestamp)}</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="px-4 py-2 border-t" style={{ borderColor: 'var(--border)' }}>
          <button
            className="w-full text-xs py-1.5 transition-colors font-medium"
            style={{ color: 'var(--primary)' }}
            onClick={() => { navigate('/alerts'); setNotificationCenterOpen(false); }}
          >
            View all alerts →
          </button>
        </div>
      </div>
    </>
  );
}
