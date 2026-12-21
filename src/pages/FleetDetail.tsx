import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Fuel, Thermometer, Activity, Gauge, Package, Wrench, History } from 'lucide-react';
import { useFleetStore } from '../store/useFleetStore';
import StatusBadge from '../components/ui/StatusBadge';
import { formatKm, formatDateTime, formatDate } from '../lib/utils';

const TYPE_EMOJI: Record<string, string> = {
  'mini-truck': '🚛', 'pickup': '🛻', 'van': '🚐', 'lcv': '🚚', 'mcv': '🚚', 'heavy-truck': '🚛', 'electric': '⚡',
};

function TelemetryItem({ label, value, unit, alert }: { label: string; value: string | number; unit?: string; alert?: boolean }) {
  return (
    <div className="p-3 rounded-xl" style={{ background: 'var(--muted)' }}>
      <p className="text-xs mb-1" style={{ color: 'var(--muted-fg)' }}>{label}</p>
      <p className="text-lg font-bold" style={{ color: alert ? '#ef4444' : 'var(--fg)' }}>
        {value}{unit && <span className="text-sm font-normal ml-0.5" style={{ color: 'var(--muted-fg)' }}>{unit}</span>}
      </p>
    </div>
  );
}

export default function FleetDetail() {
  const { vehicleId } = useParams();
  const navigate = useNavigate();
  const [tab, setTab] = useState<'overview' | 'telemetry' | 'maintenance' | 'history'>('overview');

  const vehicle = useFleetStore(s => s.vehicles.find(v => v.id === vehicleId));
  const driver = useFleetStore(s => s.drivers.find(d => d.id === vehicle?.driverId));
  const shipment = useFleetStore(s => s.shipments.find(sh => sh.id === vehicle?.currentShipmentId));
  const maintenanceRecord = useFleetStore(s => s.maintenance.find(m => m.vehicleId === vehicleId));
  const { simulateBreakdown, simulateDelay } = useFleetStore();

  if (!vehicle) {
    return (
      <div className="p-8 text-center">
        <p className="text-lg font-semibold" style={{ color: 'var(--fg)' }}>Vehicle not found</p>
        <button onClick={() => navigate('/fleet')} className="mt-4 text-sm" style={{ color: 'var(--primary)' }}>← Back to Fleet</button>
      </div>
    );
  }

  const fuel = vehicle.fuelType === 'electric' ? vehicle.batteryPercent ?? 0 : vehicle.fuelPercent;

  return (
    <div className="p-4 max-w-4xl">
      {/* Back */}
      <button onClick={() => navigate('/fleet')} className="flex items-center gap-1.5 text-sm mb-4 transition-colors" style={{ color: 'var(--muted-fg)' }}>
        <ArrowLeft size={15} /> Back to Fleet
      </button>

      {/* Vehicle header card */}
      <div className="rounded-2xl border p-5 mb-4" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
        <div className="flex items-start gap-4 flex-wrap sm:flex-nowrap">
          {/* Vehicle illustration */}
          <div className="w-20 h-20 rounded-2xl flex items-center justify-center flex-shrink-0 text-5xl" style={{ background: 'var(--muted)' }}>
            {TYPE_EMOJI[vehicle.type]}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-xl font-bold" style={{ color: 'var(--fg)' }}>{vehicle.registration}</h1>
              <StatusBadge status={vehicle.status} size="md" />
              {vehicle.fuelType === 'electric' && (
                <span className="px-2 py-0.5 rounded-full text-xs font-semibold" style={{ background: 'rgba(16,185,129,0.1)', color: '#10b981' }}>⚡ EV</span>
              )}
            </div>
            <p className="text-base mt-0.5" style={{ color: 'var(--muted-fg)' }}>
              {vehicle.manufacturer} {vehicle.model} · {vehicle.variant} · {vehicle.year}
            </p>
            <div className="flex items-center gap-1.5 mt-2 text-sm" style={{ color: 'var(--muted-fg)' }}>
              <MapPin size={13} />
              <span>{vehicle.currentLocationName}</span>
            </div>
          </div>

          <div className="flex flex-col gap-2 flex-shrink-0 w-full sm:w-auto">
            <button
              onClick={() => navigate(`/live-tracking`)}
              className="px-4 py-2 rounded-xl text-sm font-medium transition-colors"
              style={{ background: 'var(--primary)', color: '#fff' }}
            >
              View on Map
            </button>
            <button
              onClick={() => { simulateBreakdown(vehicleId); }}
              className="px-4 py-2 rounded-xl text-sm font-medium border transition-colors"
              style={{ borderColor: '#ef4444', color: '#ef4444', background: 'transparent' }}
            >
              Simulate Breakdown
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b mb-4 overflow-x-auto" style={{ borderColor: 'var(--border)' }}>
        {(['overview', 'telemetry', 'maintenance', 'history'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className="px-4 py-2.5 text-sm font-medium capitalize border-b-2 transition-colors flex-shrink-0 whitespace-nowrap"
            style={{
              borderBottomColor: tab === t ? 'var(--primary)' : 'transparent',
              color: tab === t ? 'var(--primary)' : 'var(--muted-fg)',
              background: 'transparent',
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === 'overview' && (
        <div className="grid md:grid-cols-2 gap-4">
          {/* Specs */}
          <div className="rounded-xl border p-4" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
            <h3 className="font-semibold text-sm mb-3" style={{ color: 'var(--fg)' }}>Vehicle Specifications</h3>
            <div className="space-y-2 text-sm">
              {[
                { label: 'Manufacturer', value: vehicle.manufacturer },
                { label: 'Model', value: vehicle.model },
                { label: 'Type', value: vehicle.type.replace('-', ' ') },
                { label: 'Fuel', value: vehicle.fuelType },
                { label: 'GVW', value: `${(vehicle.gvwKg / 1000).toFixed(1)} tonnes` },
                { label: 'Payload', value: `${(vehicle.payloadKg / 1000).toFixed(1)} tonnes` },
                vehicle.engineCC ? { label: 'Engine', value: `${vehicle.engineCC} cc` } : null,
                vehicle.batteryKwh ? { label: 'Battery', value: `${vehicle.batteryKwh} kWh` } : null,
                { label: 'Transmission', value: vehicle.transmission },
                vehicle.mileageKmpl ? { label: 'Mileage', value: `${vehicle.mileageKmpl} km/l` } : null,
                vehicle.rangeKm ? { label: 'Range', value: `${vehicle.rangeKm} km` } : null,
              ].filter(Boolean).map((row, i) => (
                <div key={i} className="flex justify-between py-1 border-b" style={{ borderColor: 'var(--border)' }}>
                  <span style={{ color: 'var(--muted-fg)' }}>{row!.label}</span>
                  <span className="font-medium capitalize" style={{ color: 'var(--fg)' }}>{row!.value}</span>
                </div>
              ))}
            </div>
            <p className="text-xs mt-3 p-2 rounded-lg" style={{ background: 'var(--muted)', color: 'var(--muted-fg)' }}>
              ℹ️ Manufacturer catalog data · Simulated operational figures
            </p>
          </div>

          {/* Operational */}
          <div className="space-y-4">
            <div className="rounded-xl border p-4" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
              <h3 className="font-semibold text-sm mb-3" style={{ color: 'var(--fg)' }}>Live Telemetry</h3>
              <div className="grid grid-cols-2 gap-2">
                <TelemetryItem label="Speed" value={vehicle.speed} unit=" km/h" />
                <TelemetryItem label={vehicle.fuelType === 'electric' ? 'Battery' : 'Fuel'} value={`${fuel.toFixed(0)}%`} alert={fuel < 20} />
                {vehicle.fuelType !== 'electric' && <TelemetryItem label="Engine Temp" value={vehicle.engineTempC.toFixed(0)} unit="°C" alert={vehicle.engineTempC > 95} />}
                <TelemetryItem label="Health Score" value={`${vehicle.healthScore}/100`} alert={vehicle.healthScore < 50} />
                <TelemetryItem label="Odometer" value={formatKm(vehicle.odometerKm)} />
              </div>
            </div>

            {driver && (
              <div className="rounded-xl border p-4" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
                <h3 className="font-semibold text-sm mb-3" style={{ color: 'var(--fg)' }}>Assigned Driver</h3>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold" style={{ background: 'var(--primary)', color: '#fff' }}>
                    {driver.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </div>
                  <div>
                    <p className="font-semibold text-sm" style={{ color: 'var(--fg)' }}>{driver.name}</p>
                    <p className="text-xs" style={{ color: 'var(--muted-fg)' }}>⭐ {driver.rating} · {driver.tripsCompleted} trips · {driver.onTimeRate}% on-time</p>
                    <button onClick={() => navigate(`/drivers/${driver.id}`)} className="text-xs mt-0.5" style={{ color: 'var(--primary)' }}>
                      View driver profile →
                    </button>
                  </div>
                </div>
              </div>
            )}

            {shipment && (
              <div className="rounded-xl border p-4" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
                <h3 className="font-semibold text-sm mb-3" style={{ color: 'var(--fg)' }}>Current Shipment</h3>
                <p className="text-sm font-semibold" style={{ color: 'var(--fg)' }}>{shipment.id}</p>
                <p className="text-xs mt-1" style={{ color: 'var(--muted-fg)' }}>{shipment.pickup} → {shipment.destination}</p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--muted-fg)' }}>{shipment.cargoType} · {(shipment.cargoWeightKg / 1000).toFixed(1)}T</p>
                <button onClick={() => navigate(`/shipments/${shipment.id}`)} className="text-xs mt-2" style={{ color: 'var(--primary)' }}>
                  Manage shipment →
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'telemetry' && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          <TelemetryItem label="GPS Position" value={`${vehicle.currentLocation.lat.toFixed(4)}, ${vehicle.currentLocation.lng.toFixed(4)}`} />
          <TelemetryItem label="Speed" value={vehicle.speed} unit=" km/h" />
          <TelemetryItem label="Heading" value={`${vehicle.heading.toFixed(0)}°`} />
          <TelemetryItem label={vehicle.fuelType === 'electric' ? 'Battery' : 'Fuel Level'} value={`${fuel.toFixed(1)}%`} alert={fuel < 20} />
          {vehicle.fuelType !== 'electric' && <TelemetryItem label="Engine Temperature" value={`${vehicle.engineTempC.toFixed(1)}°C`} alert={vehicle.engineTempC > 95} />}
          <TelemetryItem label="Odometer" value={formatKm(vehicle.odometerKm)} />
          <TelemetryItem label="Route Progress" value={`${(vehicle.routeProgress * 100).toFixed(1)}%`} />
          <TelemetryItem label="Vehicle Status" value={vehicle.status} />
          <TelemetryItem label="Health Score" value={`${vehicle.healthScore}/100`} alert={vehicle.healthScore < 50} />
        </div>
      )}

      {tab === 'maintenance' && maintenanceRecord && (
        <div className="grid md:grid-cols-2 gap-4">
          <div className="rounded-xl border p-5" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
            <div className="text-center mb-4">
              <div className="text-4xl font-black mb-1" style={{ color: maintenanceRecord.healthScore >= 80 ? '#10b981' : maintenanceRecord.healthScore >= 60 ? '#f59e0b' : '#ef4444' }}>
                {maintenanceRecord.healthScore}/100
              </div>
              <p className="text-sm font-semibold" style={{ color: 'var(--fg)' }}>Health Score</p>
              <StatusBadge status={maintenanceRecord.riskLevel} className="mt-2" />
              <p className="text-xs mt-2 italic" style={{ color: '#3b82f6' }}>⚠️ Simulated ML prediction</p>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span style={{ color: 'var(--muted-fg)' }}>Predicted Issue</span>
                <span className="font-medium" style={{ color: 'var(--fg)' }}>{maintenanceRecord.predictedIssue}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: 'var(--muted-fg)' }}>Confidence</span>
                <span className="font-medium" style={{ color: 'var(--fg)' }}>{maintenanceRecord.confidence}%</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: 'var(--muted-fg)' }}>Next Service In</span>
                <span className="font-medium" style={{ color: 'var(--fg)' }}>{maintenanceRecord.nextServiceKm.toLocaleString()} km</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: 'var(--muted-fg)' }}>Last Service</span>
                <span className="font-medium" style={{ color: 'var(--fg)' }}>{formatDate(maintenanceRecord.lastServiceDate)}</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border p-5" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
            <h3 className="font-semibold text-sm mb-3" style={{ color: 'var(--fg)' }}>Risk Factor Analysis</h3>
            {maintenanceRecord.featureContributions.length > 0 ? (
              <div className="space-y-3">
                {maintenanceRecord.featureContributions.map(fc => (
                  <div key={fc.name}>
                    <div className="flex justify-between text-xs mb-1">
                      <span style={{ color: 'var(--fg)' }}>{fc.name}</span>
                      <StatusBadge status={fc.level} size="xs" />
                    </div>
                    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
                      <div style={{
                        width: `${fc.value * 100}%`,
                        height: '100%',
                        background: fc.level === 'high' ? '#ef4444' : fc.level === 'medium' ? '#f59e0b' : '#10b981',
                        borderRadius: 99,
                      }} />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm" style={{ color: 'var(--muted-fg)' }}>No risk factors detected</p>
            )}
          </div>
        </div>
      )}

      {tab === 'history' && (
        <div className="rounded-xl border p-4" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
          <h3 className="font-semibold text-sm mb-3" style={{ color: 'var(--fg)' }}>Trip History</h3>
          <div className="space-y-3">
            {[
              { date: '27 Sep 2024', route: 'Chakan → Mumbai', distance: '148 km', status: 'Completed' },
              { date: '26 Sep 2024', route: 'Pune → Nashik', distance: '212 km', status: 'Completed' },
              { date: '25 Sep 2024', route: 'Bhosari → Satara', distance: '112 km', status: 'Completed' },
            ].map((trip, i) => (
              <div key={i} className="flex items-center gap-3 py-2 border-b" style={{ borderColor: 'var(--border)' }}>
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: '#10b981' }} />
                <div className="flex-1">
                  <p className="text-sm font-medium" style={{ color: 'var(--fg)' }}>{trip.route}</p>
                  <p className="text-xs" style={{ color: 'var(--muted-fg)' }}>{trip.date} · {trip.distance}</p>
                </div>
                <span className="text-xs" style={{ color: '#10b981' }}>{trip.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
