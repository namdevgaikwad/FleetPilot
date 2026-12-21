import { useState, useMemo } from 'react';
import { Navigation, Zap, Clock, MapPin, CheckCircle, AlertTriangle } from 'lucide-react';
import { useFleetStore } from '../store/useFleetStore';
import StatusBadge from '../components/ui/StatusBadge';

const STATUS_COLORS: Record<string, string> = { planned: '#94a3b8', active: '#10b981', disrupted: '#ef4444', completed: '#6366f1' };

export default function Routes() {
  const { routes, vehicles, shipments } = useFleetStore();
  const [selected, setSelected] = useState<string | null>(null);
  const [optimizing, setOptimizing] = useState(false);
  const [optimizedId, setOptimizedId] = useState<string | null>(null);

  const selectedRoute = routes.find(r => r.id === selected);
  const vehicle = vehicles.find(v => v.id === selectedRoute?.vehicleId);

  const handleOptimize = (routeId: string) => {
    setOptimizing(true);
    setTimeout(() => {
      setOptimizing(false);
      setOptimizedId(routeId);
    }, 1800);
  };

  const stats = useMemo(() => ({
    active: routes.filter(r => r.status === 'active').length,
    disrupted: routes.filter(r => r.status === 'disrupted').length,
    optimized: routes.filter(r => r.optimized).length,
    totalKm: routes.reduce((s, r) => s + r.distanceKm, 0),
  }), [routes]);

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold" style={{ color: 'var(--fg)' }}>Route Optimization</h1>
          <p className="text-sm" style={{ color: 'var(--muted-fg)' }}>OR-Tools–ready route management · {routes.length} active routes</p>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Active Routes', value: stats.active, color: '#10b981' },
          { label: 'Disrupted', value: stats.disrupted, color: '#ef4444' },
          { label: 'Optimized', value: stats.optimized, color: '#6366f1' },
          { label: 'Total km', value: `${stats.totalKm.toLocaleString('en-IN')} km`, color: 'var(--primary)' },
        ].map(k => (
          <div key={k.label} className="rounded-xl border p-4" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
            <p className="text-xs" style={{ color: 'var(--muted-fg)' }}>{k.label}</p>
            <p className="text-2xl font-bold mt-1" style={{ color: k.color }}>{k.value}</p>
          </div>
        ))}
      </div>

      {/* OR-Tools Banner */}
      <div className="rounded-xl border p-4 flex items-start gap-3" style={{ background: 'rgba(99,102,241,0.06)', borderColor: 'rgba(99,102,241,0.25)' }}>
        <Zap size={18} style={{ color: '#6366f1', marginTop: 2, flexShrink: 0 }} />
        <div>
          <p className="text-sm font-semibold" style={{ color: '#6366f1' }}>OR-Tools Integration Ready</p>
          <p className="text-xs mt-0.5" style={{ color: 'var(--muted-fg)' }}>
            This interface is designed to connect to a Python OR-Tools/Google VRP solver via FastAPI. Constraints — vehicle capacity, time windows, driver hours, multi-stop sequencing — are modeled below. Simulated optimization generates realistic results for demo.
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Route List */}
        <div className="space-y-2">
          {routes.map(route => {
            const v = vehicles.find(veh => veh.id === route.vehicleId);
            const disrupted = route.status === 'disrupted';
            return (
              <div
                key={route.id}
                onClick={() => setSelected(route.id === selected ? null : route.id)}
                className="rounded-xl border p-4 cursor-pointer transition-all"
                style={{
                  background: selected === route.id ? 'rgba(37,99,235,0.06)' : 'var(--card)',
                  borderColor: selected === route.id ? 'var(--primary)' : 'var(--border)',
                }}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ background: STATUS_COLORS[route.status] }} />
                    <h3 className="font-semibold text-sm" style={{ color: 'var(--fg)' }}>{route.name}</h3>
                    {route.optimized && !disrupted && (
                      <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: 'rgba(99,102,241,0.12)', color: '#6366f1' }}>Optimized</span>
                    )}
                    {optimizedId === route.id && (
                      <span className="text-xs px-1.5 py-0.5 rounded flex items-center gap-1" style={{ background: 'rgba(16,185,129,0.12)', color: '#10b981' }}>
                        <CheckCircle size={10} /> Just optimized
                      </span>
                    )}
                  </div>
                  <span className="text-xs capitalize font-medium" style={{ color: STATUS_COLORS[route.status] }}>{route.status}</span>
                </div>

                <div className="flex gap-4 text-xs" style={{ color: 'var(--muted-fg)' }}>
                  <span className="flex items-center gap-1"><MapPin size={11} />{route.distanceKm} km</span>
                  <span className="flex items-center gap-1"><Clock size={11} />{route.durationMinutes} min</span>
                  <span>{route.shipmentIds.length} shipment{route.shipmentIds.length !== 1 ? 's' : ''}</span>
                </div>

                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs font-mono" style={{ color: v ? 'var(--primary)' : 'var(--muted-fg)' }}>
                    {v?.registration ?? 'Unassigned'}
                  </span>
                  <button
                    onClick={e => { e.stopPropagation(); handleOptimize(route.id); }}
                    disabled={optimizing}
                    className="text-xs px-2 py-1 rounded-lg font-medium transition-colors disabled:opacity-60"
                    style={{ background: 'rgba(99,102,241,0.12)', color: '#6366f1' }}
                  >
                    {optimizing && optimizedId !== route.id ? 'Optimizing…' : 'Re-optimize'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Route Detail */}
        <div>
          {selectedRoute ? (
            <div className="rounded-xl border p-4 sticky top-4 space-y-4" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
              <div className="flex items-center justify-between">
                <h3 className="font-semibold" style={{ color: 'var(--fg)' }}>{selectedRoute.name}</h3>
                <span className="text-sm capitalize" style={{ color: STATUS_COLORS[selectedRoute.status] }}>{selectedRoute.status}</span>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-medium mb-2" style={{ color: 'var(--muted-fg)' }}>Waypoints</p>
                {selectedRoute.waypointNames.map((name, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="flex flex-col items-center">
                      <div className="w-5 h-5 rounded-full border-2 flex items-center justify-center text-xs font-bold"
                        style={{ borderColor: i === 0 || i === selectedRoute.waypointNames.length - 1 ? 'var(--primary)' : 'var(--border)', background: i === 0 || i === selectedRoute.waypointNames.length - 1 ? 'var(--primary)' : 'var(--card)', color: i === 0 || i === selectedRoute.waypointNames.length - 1 ? '#fff' : 'var(--muted-fg)' }}>
                        {i + 1}
                      </div>
                      {i < selectedRoute.waypointNames.length - 1 && (
                        <div className="w-px h-4" style={{ background: 'var(--border)' }} />
                      )}
                    </div>
                    <span className="text-sm" style={{ color: 'var(--fg)' }}>{name}</span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: 'Distance', value: `${selectedRoute.distanceKm} km` },
                  { label: 'Duration', value: `${selectedRoute.durationMinutes} min` },
                  { label: 'Shipments', value: selectedRoute.shipmentIds.length },
                  { label: 'Optimized', value: selectedRoute.optimized ? 'Yes' : 'No' },
                ].map(m => (
                  <div key={m.label} className="p-2 rounded-lg" style={{ background: 'var(--muted)' }}>
                    <p className="text-xs" style={{ color: 'var(--muted-fg)' }}>{m.label}</p>
                    <p className="text-sm font-semibold" style={{ color: 'var(--fg)' }}>{m.value}</p>
                  </div>
                ))}
              </div>

              {vehicle && (
                <div className="p-3 rounded-lg" style={{ background: 'var(--muted)' }}>
                  <p className="text-xs mb-1" style={{ color: 'var(--muted-fg)' }}>Assigned Vehicle</p>
                  <p className="text-sm font-semibold" style={{ color: 'var(--fg)' }}>{vehicle.registration}</p>
                  <p className="text-xs" style={{ color: 'var(--muted-fg)' }}>{vehicle.manufacturer} {vehicle.model}</p>
                </div>
              )}

              <div className="p-3 rounded-lg border" style={{ borderColor: 'rgba(99,102,241,0.2)', background: 'rgba(99,102,241,0.04)' }}>
                <p className="text-xs font-medium mb-1" style={{ color: '#6366f1' }}>OR-Tools Constraints (Simulated)</p>
                <ul className="text-xs space-y-0.5" style={{ color: 'var(--muted-fg)' }}>
                  <li>• Vehicle capacity: {vehicle?.payloadKg ?? 'N/A'} kg max</li>
                  <li>• Time window: 06:00–22:00 IST</li>
                  <li>• Driver hours: ≤ 10h continuous</li>
                  <li>• Multi-stop sequencing: enabled</li>
                </ul>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border p-8 text-center" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
              <Navigation size={32} className="mx-auto mb-2" style={{ color: 'var(--border)' }} />
              <p className="text-sm" style={{ color: 'var(--muted-fg)' }}>Select a route to view details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
