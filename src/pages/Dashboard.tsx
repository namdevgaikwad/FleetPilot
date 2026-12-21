import { Suspense, lazy, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Truck, Package, AlertTriangle, Wrench, TrendingUp, Fuel, Clock, Activity } from 'lucide-react';
import { useFleetStore } from '../store/useFleetStore';
import KpiCard from '../components/ui/KpiCard';
import StatusBadge from '../components/ui/StatusBadge';
import { formatTimeAgo, formatINR, formatETA } from '../lib/utils';

const FleetMap = lazy(() => import('../components/map/FleetMap'));

function VehicleTelemetryCard({ vehicleId }: { vehicleId: string }) {
  const vehicle = useFleetStore(s => s.vehicles.find(v => v.id === vehicleId));
  const driver = useFleetStore(s => s.drivers.find(d => d.id === vehicle?.driverId));
  const shipment = useFleetStore(s => s.shipments.find(sh => sh.id === vehicle?.currentShipmentId));

  if (!vehicle) return null;

  return (
    <div className="p-4 rounded-xl border" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="font-bold text-sm" style={{ color: 'var(--fg)' }}>{vehicle.registration}</p>
          <p className="text-xs" style={{ color: 'var(--muted-fg)' }}>{vehicle.manufacturer} {vehicle.model}</p>
        </div>
        <StatusBadge status={vehicle.status} />
      </div>
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="p-2 rounded-lg" style={{ background: 'var(--muted)' }}>
          <p style={{ color: 'var(--muted-fg)' }}>Speed</p>
          <p className="font-semibold" style={{ color: 'var(--fg)' }}>{vehicle.speed} km/h</p>
        </div>
        <div className="p-2 rounded-lg" style={{ background: 'var(--muted)' }}>
          <p style={{ color: 'var(--muted-fg)' }}>{vehicle.fuelType === 'electric' ? 'Battery' : 'Fuel'}</p>
          <p className="font-semibold" style={{ color: vehicle.fuelPercent < 20 || (vehicle.batteryPercent ?? 100) < 20 ? '#ef4444' : 'var(--fg)' }}>
            {vehicle.fuelType === 'electric' ? `${(vehicle.batteryPercent ?? 0).toFixed(0)}%` : `${vehicle.fuelPercent.toFixed(0)}%`}
          </p>
        </div>
        <div className="p-2 rounded-lg" style={{ background: 'var(--muted)' }}>
          <p style={{ color: 'var(--muted-fg)' }}>Eng. Temp</p>
          <p className="font-semibold" style={{ color: vehicle.engineTempC > 95 ? '#ef4444' : 'var(--fg)' }}>
            {vehicle.fuelType === 'electric' ? `${vehicle.engineTempC.toFixed(0)}°C` : `${vehicle.engineTempC.toFixed(0)}°C`}
          </p>
        </div>
        <div className="p-2 rounded-lg" style={{ background: 'var(--muted)' }}>
          <p style={{ color: 'var(--muted-fg)' }}>Health</p>
          <p className="font-semibold" style={{ color: vehicle.healthScore < 60 ? '#ef4444' : vehicle.healthScore < 75 ? '#f59e0b' : '#10b981' }}>
            {vehicle.healthScore}/100
          </p>
        </div>
      </div>
      {driver && (
        <div className="mt-3 pt-3 border-t text-xs flex items-center gap-1.5" style={{ borderColor: 'var(--border)', color: 'var(--muted-fg)' }}>
          <span>👤</span> <span>{driver.name}</span>
          {shipment && <><span>·</span><span>{shipment.id}</span></>}
        </div>
      )}
      <div className="mt-2 text-xs" style={{ color: 'var(--muted-fg)' }}>
        📍 {vehicle.currentLocationName}
      </div>
    </div>
  );
}

function RecentAlerts() {
  const { alerts, acknowledgeAlert } = useFleetStore();
  const navigate = useNavigate();
  const active = alerts.filter(a => !a.resolved).slice(0, 5);

  const COLORS: Record<string, string> = {
    critical: '#ef4444', warning: '#f59e0b', info: '#3b82f6', system: '#8b5cf6'
  };

  return (
    <div className="rounded-xl border overflow-hidden" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
      <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
        <p className="font-semibold text-sm" style={{ color: 'var(--fg)' }}>Recent Alerts</p>
        <button className="text-xs font-medium" style={{ color: 'var(--primary)' }} onClick={() => navigate('/alerts')}>View All</button>
      </div>
      <div>
        {active.length === 0 ? (
          <div className="py-6 text-center text-sm" style={{ color: 'var(--muted-fg)' }}>No active alerts</div>
        ) : active.map(alert => (
          <div
            key={alert.id}
            className="flex items-start gap-3 px-4 py-3 border-b cursor-pointer transition-colors"
            style={{ borderColor: 'var(--border)' }}
            onClick={() => { acknowledgeAlert(alert.id); if (alert.vehicleId) navigate(`/fleet/${alert.vehicleId}`); }}
            onMouseEnter={e => (e.currentTarget.style.background = 'var(--muted)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
          >
            <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: `${COLORS[alert.category]}15` }}>
              <AlertTriangle size={13} style={{ color: COLORS[alert.category] }} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-xs font-semibold" style={{ color: COLORS[alert.category] }}>{alert.category.toUpperCase()}</p>
                {!alert.acknowledged && <span className="w-1.5 h-1.5 rounded-full" style={{ background: COLORS[alert.category] }} />}
              </div>
              <p className="text-sm font-medium truncate" style={{ color: 'var(--fg)' }}>{alert.title}</p>
              {alert.vehicleReg && <p className="text-xs" style={{ color: 'var(--muted-fg)' }}>{alert.vehicleReg}</p>}
              <p className="text-xs mt-0.5" style={{ color: 'var(--muted-fg)' }}>{formatTimeAgo(alert.timestamp)}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ActiveShipments() {
  const { shipments } = useFleetStore();
  const navigate = useNavigate();
  const active = shipments.filter(s => ['in-transit', 'delayed', 'loading', 'at-risk'].includes(s.status)).slice(0, 5);

  return (
    <div className="rounded-xl border overflow-hidden" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
      <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
        <p className="font-semibold text-sm" style={{ color: 'var(--fg)' }}>Active Shipments</p>
        <button className="text-xs font-medium" style={{ color: 'var(--primary)' }} onClick={() => navigate('/shipments')}>View All</button>
      </div>
      <div>
        {active.map(s => (
          <div
            key={s.id}
            className="flex items-center gap-3 px-4 py-3 border-b cursor-pointer transition-colors"
            style={{ borderColor: 'var(--border)' }}
            onClick={() => navigate(`/shipments/${s.id}`)}
            onMouseEnter={e => (e.currentTarget.style.background = 'var(--muted)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
          >
            <Package size={15} style={{ color: 'var(--muted-fg)', flexShrink: 0 }} />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium" style={{ color: 'var(--fg)' }}>{s.id}</p>
              <p className="text-xs truncate" style={{ color: 'var(--muted-fg)' }}>{s.pickup} → {s.destination}</p>
            </div>
            <div className="text-right flex-shrink-0">
              <StatusBadge status={s.status} size="xs" />
              <p className="text-xs mt-0.5" style={{ color: 'var(--muted-fg)' }}>{formatETA(s.etaMinutes)}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const {
    vehicles, shipments, alerts, maintenance,
    selectedVehicleId, setSelectedVehicle,
  } = useFleetStore();

  const totalVehicles = vehicles.length;
  const activeVehicles = vehicles.filter(v => ['en-route', 'active', 'loading', 'delayed'].includes(v.status)).length;
  const idleVehicles = vehicles.filter(v => v.status === 'idle').length;
  const maintenanceVehicles = vehicles.filter(v => v.status === 'maintenance').length;
  const offlineVehicles = vehicles.filter(v => v.status === 'offline').length;
  const activeShipments = shipments.filter(s => ['in-transit', 'delayed', 'loading', 'at-risk', 'dispatched'].includes(s.status)).length;
  const delayedShipments = shipments.filter(s => s.status === 'delayed' || s.status === 'at-risk').length;
  const highRiskVehicles = maintenance.filter(m => m.riskLevel === 'high' || m.riskLevel === 'critical').length;
  const unackAlerts = alerts.filter(a => !a.acknowledged && !a.resolved).length;

  return (
    <div className="min-h-full flex flex-col p-4 gap-4 xl:h-full xl:overflow-hidden">
      {/* KPI strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 2xl:grid-cols-8 gap-3 flex-shrink-0">
        <KpiCard label="Total Vehicles" value={totalVehicles} icon={Truck} color="blue" to="/fleet" className="col-span-1" />
        <KpiCard label="Active" value={activeVehicles} sub="En route + loading" icon={Activity} color="green" to="/fleet" onClick={() => { useFleetStore.getState().setFleetStatusFilter('en-route'); navigate('/fleet'); }} />
        <KpiCard label="Idle" value={idleVehicles} icon={Clock} to="/fleet" onClick={() => { useFleetStore.getState().setFleetStatusFilter('idle'); navigate('/fleet'); }} />
        <KpiCard label="Maintenance" value={maintenanceVehicles} icon={Wrench} color="red" to="/maintenance" />
        <KpiCard label="Active Shipments" value={activeShipments} icon={Package} color="blue" to="/shipments" />
        <KpiCard label="Delayed" value={delayedShipments} icon={AlertTriangle} color="amber" to="/shipments" onClick={() => { useFleetStore.getState().setShipmentStatusFilter('delayed'); navigate('/shipments'); }} />
        <KpiCard label="Maintenance Risks" value={highRiskVehicles} icon={Wrench} color="red" to="/maintenance" onClick={() => { useFleetStore.getState().setMaintenanceRiskFilter('high'); navigate('/maintenance'); }} />
        <KpiCard label="Alerts" value={unackAlerts} icon={AlertTriangle} color="amber" to="/alerts" />
      </div>

      {/* Main area */}
      <div className="flex-1 min-h-0 grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Map — takes 2/3 */}
        <div className="xl:col-span-2 rounded-2xl overflow-hidden border flex flex-col" style={{ borderColor: 'var(--border)', minHeight: 400 }}>
          <div className="flex items-center justify-between px-4 py-2.5 border-b flex-shrink-0" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-sm font-semibold" style={{ color: 'var(--fg)' }}>Live Fleet Map — Pune</span>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-xs" style={{ color: 'var(--muted-fg)' }}>
              <span className="px-2 py-0.5 rounded-full text-xs" style={{ background: 'rgba(37,99,235,0.1)', color: '#3b82f6' }}>
                DEMO · SIMULATED TELEMETRY
              </span>
            </div>
          </div>
          <div className="flex-1 min-h-0">
            <Suspense fallback={<div className="h-full flex items-center justify-center" style={{ background: '#1a2744' }}><span style={{ color: '#94a3b8' }}>Loading map…</span></div>}>
              <FleetMap height="100%" showRoutes onVehicleClick={setSelectedVehicle} />
            </Suspense>
          </div>
        </div>

        {/* Right panel */}
        <div className="flex flex-col gap-4 xl:overflow-y-auto">
          {selectedVehicleId ? (
            <>
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold" style={{ color: 'var(--fg)' }}>Selected Vehicle</p>
                <button className="text-xs" style={{ color: 'var(--muted-fg)' }} onClick={() => setSelectedVehicle(null)}>✕ Clear</button>
              </div>
              <VehicleTelemetryCard vehicleId={selectedVehicleId} />
            </>
          ) : null}
          <RecentAlerts />
          <ActiveShipments />
        </div>
      </div>
    </div>
  );
}
