import { useParams, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { ArrowLeft, Truck, User, AlertTriangle, CheckCircle, RotateCcw } from 'lucide-react';
import { useFleetStore } from '../store/useFleetStore';
import StatusBadge from '../components/ui/StatusBadge';
import { formatDateTime, formatETA } from '../lib/utils';

const PRIORITY_COLORS: Record<string, string> = { low: '#94a3b8', normal: '#3b82f6', high: '#f59e0b', urgent: '#ef4444' };

export default function ShipmentDetail() {
  const { shipmentId } = useParams();
  const navigate = useNavigate();
  const { shipments, vehicles, drivers, updateShipment, updateVehicle, updateDriver, deliverShipment } = useFleetStore();
  const [showReassign, setShowReassign] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState('');

  const shipment = shipments.find(s => s.id === shipmentId);
  const vehicle = vehicles.find(v => v.id === shipment?.vehicleId);
  const driver = drivers.find(d => d.id === shipment?.driverId);

  const availableVehicles = vehicles.filter(v =>
    (v.status === 'idle' || v.status === 'active') &&
    v.id !== shipment?.vehicleId
  );

  if (!shipment) {
    return (
      <div className="p-8 text-center">
        <p style={{ color: 'var(--fg)' }}>Shipment not found</p>
        <button onClick={() => navigate('/shipments')} className="text-sm mt-2" style={{ color: 'var(--primary)' }}>← Back to Shipments</button>
      </div>
    );
  }

  const handleDelayRecovery = () => {
    updateShipment(shipment.id, { status: 'in-transit', delayMinutes: undefined, delayReason: undefined });
    if (vehicle) updateVehicle(vehicle.id, { status: 'en-route' });
  };

  const handleReassign = () => {
    if (!selectedVehicle) return;
    const newVehicle = vehicles.find(v => v.id === selectedVehicle);
    const newDriver = drivers.find(d => d.vehicleId === selectedVehicle);
    if (vehicle) updateVehicle(vehicle.id, { status: 'idle', currentShipmentId: undefined });
    updateVehicle(selectedVehicle, { status: 'en-route', currentShipmentId: shipment.id });
    updateShipment(shipment.id, {
      vehicleId: selectedVehicle,
      driverId: newDriver?.id ?? null,
      status: 'in-transit',
      delayMinutes: undefined,
      delayReason: undefined,
    });
    if (driver) updateDriver(driver.id, { currentShipmentId: undefined, status: 'available' });
    if (newDriver) updateDriver(newDriver.id, { currentShipmentId: shipment.id, status: 'on-duty' });
    setShowReassign(false);
  };

  const handleDeliver = () => {
    if (shipment.vehicleId) deliverShipment(shipment.id);
  };

  const card = { background: 'var(--card)', borderColor: 'var(--border)' };
  const label = { color: 'var(--muted-fg)', fontSize: 12 };
  const val = { color: 'var(--fg)', fontWeight: 600 };

  return (
    <div className="p-4 max-w-4xl space-y-4">
      <button onClick={() => navigate('/shipments')} className="flex items-center gap-1.5 text-sm mb-2" style={{ color: 'var(--muted-fg)' }}>
        <ArrowLeft size={15} /> Back to Shipments
      </button>

      {/* Header */}
      <div className="rounded-2xl border p-5" style={card}>
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-xl font-bold font-mono" style={{ color: 'var(--fg)' }}>{shipment.id}</h1>
              <StatusBadge status={shipment.status} />
              <span className="text-xs font-semibold uppercase px-2 py-0.5 rounded" style={{ background: 'var(--muted)', color: PRIORITY_COLORS[shipment.priority] }}>
                {shipment.priority}
              </span>
            </div>
            <p className="text-sm" style={{ color: 'var(--muted-fg)' }}>{shipment.customer}</p>
            <p className="text-sm mt-1" style={{ color: 'var(--muted-fg)' }}>
              {shipment.pickup} → {shipment.destination} · {shipment.estimatedDistanceKm} km
            </p>
          </div>

          <div className="flex gap-2 flex-wrap">
            {(shipment.status === 'delayed' || shipment.status === 'at-risk') && (
              <>
                <button
                  onClick={handleDelayRecovery}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold"
                  style={{ background: '#f59e0b', color: '#fff' }}
                >
                  <RotateCcw size={14} /> Recover Route
                </button>
                <button
                  onClick={() => setShowReassign(v => !v)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold"
                  style={{ background: 'var(--primary)', color: '#fff' }}
                >
                  <Truck size={14} /> Reassign Vehicle
                </button>
              </>
            )}
            {(shipment.status === 'in-transit' || shipment.status === 'dispatched') && (
              <button
                onClick={handleDeliver}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold"
                style={{ background: '#10b981', color: '#fff' }}
              >
                <CheckCircle size={14} /> Mark Delivered
              </button>
            )}
          </div>
        </div>

        {shipment.delayReason && (
          <div className="mt-3 flex items-center gap-2 px-3 py-2 rounded-lg" style={{ background: 'rgba(239,68,68,0.08)', color: '#ef4444' }}>
            <AlertTriangle size={14} />
            <span className="text-sm">{shipment.delayReason} · +{shipment.delayMinutes}m delay</span>
          </div>
        )}
      </div>

      {/* Reassign panel */}
      {showReassign && (
        <div className="rounded-xl border p-4 space-y-3" style={card}>
          <h3 className="font-semibold text-sm" style={{ color: 'var(--fg)' }}>Reassign to Available Vehicle</h3>
          <select
            value={selectedVehicle}
            onChange={e => setSelectedVehicle(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border text-sm outline-none"
            style={{ background: 'var(--muted)', borderColor: 'var(--border)', color: 'var(--fg)' }}
          >
            <option value="">Select vehicle…</option>
            {availableVehicles.map(v => (
              <option key={v.id} value={v.id}>{v.registration} — {v.manufacturer} {v.model} ({v.status})</option>
            ))}
          </select>
          <div className="flex gap-2">
            <button
              onClick={handleReassign}
              disabled={!selectedVehicle}
              className="px-4 py-2 rounded-xl text-sm font-semibold disabled:opacity-40"
              style={{ background: 'var(--primary)', color: '#fff' }}
            >
              Confirm Reassignment
            </button>
            <button onClick={() => setShowReassign(false)} className="px-4 py-2 rounded-xl text-sm" style={{ color: 'var(--muted-fg)', background: 'var(--muted)' }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        {/* Cargo & Route */}
        <div className="rounded-xl border p-4 space-y-3" style={card}>
          <h3 className="font-semibold text-sm" style={{ color: 'var(--fg)' }}>Cargo & Route</h3>
          {[
            { label: 'Cargo Type', value: shipment.cargoType },
            { label: 'Weight', value: `${(shipment.cargoWeightKg / 1000).toFixed(2)} T` },
            { label: 'Packages', value: `${shipment.packages} pkg` },
            { label: 'Pickup', value: shipment.pickup },
            { label: 'Destination', value: shipment.destination },
            { label: 'Distance', value: `${shipment.estimatedDistanceKm} km` },
            { label: 'ETA', value: shipment.status === 'delivered' ? 'Delivered' : formatETA(shipment.etaMinutes) },
            { label: 'Scheduled Pickup', value: formatDateTime(shipment.scheduledPickup) },
            { label: 'Delivery Window', value: `${shipment.deliveryWindowStart} – ${shipment.deliveryWindowEnd}` },
          ].map(r => (
            <div key={r.label} className="flex justify-between py-1 border-b" style={{ borderColor: 'var(--border)' }}>
              <span style={label}>{r.label}</span>
              <span style={val}>{r.value}</span>
            </div>
          ))}
        </div>

        {/* Vehicle & Driver */}
        <div className="space-y-4">
          {vehicle ? (
            <div className="rounded-xl border p-4" style={card}>
              <div className="flex items-center gap-2 mb-3">
                <Truck size={16} style={{ color: 'var(--primary)' }} />
                <h3 className="font-semibold text-sm" style={{ color: 'var(--fg)' }}>Assigned Vehicle</h3>
              </div>
              <p className="font-bold" style={{ color: 'var(--fg)' }}>{vehicle.registration}</p>
              <p className="text-sm" style={{ color: 'var(--muted-fg)' }}>{vehicle.manufacturer} {vehicle.model}</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {[
                  { label: 'Status', value: vehicle.status },
                  { label: 'Speed', value: `${vehicle.speed} km/h` },
                  { label: 'Fuel', value: `${vehicle.fuelPercent.toFixed(0)}%` },
                  { label: 'Health', value: `${vehicle.healthScore}` },
                ].map(m => (
                  <div key={m.label} className="p-2 rounded-lg" style={{ background: 'var(--muted)' }}>
                    <p className="text-xs" style={{ color: 'var(--muted-fg)' }}>{m.label}</p>
                    <p className="text-sm font-semibold" style={{ color: 'var(--fg)' }}>{m.value}</p>
                  </div>
                ))}
              </div>
              <button onClick={() => navigate(`/fleet/${vehicle.id}`)} className="text-xs mt-2" style={{ color: 'var(--primary)' }}>
                View vehicle →
              </button>
            </div>
          ) : (
            <div className="rounded-xl border p-4 text-center" style={card}>
              <Truck size={24} className="mx-auto mb-2" style={{ color: 'var(--border)' }} />
              <p className="text-sm" style={{ color: 'var(--muted-fg)' }}>No vehicle assigned</p>
            </div>
          )}

          {driver ? (
            <div className="rounded-xl border p-4" style={card}>
              <div className="flex items-center gap-2 mb-3">
                <User size={16} style={{ color: 'var(--primary)' }} />
                <h3 className="font-semibold text-sm" style={{ color: 'var(--fg)' }}>Driver</h3>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0" style={{ background: 'var(--primary)', color: '#fff' }}>
                  {driver.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </div>
                <div>
                  <p className="font-semibold text-sm" style={{ color: 'var(--fg)' }}>{driver.name}</p>
                  <p className="text-xs" style={{ color: 'var(--muted-fg)' }}>{driver.phone}</p>
                </div>
              </div>
              <button onClick={() => navigate(`/drivers/${driver.id}`)} className="text-xs mt-2" style={{ color: 'var(--primary)' }}>
                View driver →
              </button>
            </div>
          ) : (
            <div className="rounded-xl border p-4 text-center" style={card}>
              <User size={24} className="mx-auto mb-2" style={{ color: 'var(--border)' }} />
              <p className="text-sm" style={{ color: 'var(--muted-fg)' }}>No driver assigned</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
