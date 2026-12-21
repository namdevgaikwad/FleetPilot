import { Suspense, lazy, useState } from 'react';
import { useFleetStore } from '../store/useFleetStore';
import StatusBadge from '../components/ui/StatusBadge';
import { formatETA } from '../lib/utils';

const FleetMap = lazy(() => import('../components/map/FleetMap'));

const STATUS_OPTIONS = ['all', 'en-route', 'active', 'delayed', 'loading', 'idle', 'maintenance', 'offline'];

export default function LiveTracking() {
  const { vehicles, selectedVehicleId, setSelectedVehicle } = useFleetStore();
  const [statusFilter, setStatusFilter] = useState('all');
  const [showList, setShowList] = useState(false);

  const filtered = statusFilter === 'all' ? vehicles : vehicles.filter(v => v.status === statusFilter);

  return (
    <div className="h-full flex flex-col">
      {/* Toolbar */}
      <div className="flex items-center gap-3 px-4 py-3 border-b flex-shrink-0" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {STATUS_OPTIONS.map(s => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors"
              style={{
                background: statusFilter === s ? 'var(--primary)' : 'var(--muted)',
                color: statusFilter === s ? '#fff' : 'var(--muted-fg)',
              }}
            >
              {s === 'all' ? `All (${vehicles.length})` : s.replace('-', ' ')}
            </button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <span className="flex items-center gap-1 text-xs px-2 py-1 rounded-full" style={{ background: 'rgba(16,185,129,0.1)', color: '#10b981' }}>
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> Live
          </span>
          <button
            onClick={() => setShowList(!showList)}
            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
            style={{ background: showList ? 'var(--primary)' : 'var(--muted)', color: showList ? '#fff' : 'var(--muted-fg)' }}
          >
            {showList ? 'Map' : 'List'}
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 flex">
        {/* Map */}
        <div className={showList ? 'hidden lg:block lg:flex-1' : 'flex-1'}>
          <Suspense fallback={<div className="h-full flex items-center justify-center" style={{ background: '#1a2744' }}><span style={{ color: '#94a3b8' }}>Loading map…</span></div>}>
            <FleetMap height="100%" showRoutes filterStatus={statusFilter === 'all' ? undefined : statusFilter} onVehicleClick={setSelectedVehicle} />
          </Suspense>
        </div>

        {/* List panel */}
        {showList && (
          <div className="w-full lg:w-80 border-l overflow-y-auto" style={{ borderColor: 'var(--border)', background: 'var(--card)' }}>
            {filtered.map(v => {
              const isSelected = v.id === selectedVehicleId;
              const driver = useFleetStore.getState().drivers.find(d => d.id === v.driverId);
              return (
                <div
                  key={v.id}
                  className="flex items-center gap-3 px-4 py-3 border-b cursor-pointer transition-colors"
                  style={{ borderColor: 'var(--border)', background: isSelected ? 'rgba(37,99,235,0.06)' : 'transparent' }}
                  onClick={() => setSelectedVehicle(isSelected ? null : v.id)}
                  onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = 'var(--muted)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = isSelected ? 'rgba(37,99,235,0.06)' : 'transparent'; }}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold" style={{ color: 'var(--fg)' }}>{v.registration}</p>
                    <p className="text-xs truncate" style={{ color: 'var(--muted-fg)' }}>{v.manufacturer} {v.model}</p>
                    <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--muted-fg)' }}>📍 {v.currentLocationName}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <StatusBadge status={v.status} size="xs" />
                    <p className="text-xs mt-1" style={{ color: 'var(--muted-fg)' }}>{v.speed > 0 ? `${v.speed} km/h` : 'Stopped'}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
