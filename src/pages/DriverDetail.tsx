import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Star, Phone, FileText } from 'lucide-react';
import { useFleetStore } from '../store/useFleetStore';
import StatusBadge from '../components/ui/StatusBadge';
import { formatDate } from '../lib/utils';

export default function DriverDetail() {
  const { driverId } = useParams();
  const navigate = useNavigate();
  const driver = useFleetStore(s => s.drivers.find(d => d.id === driverId));
  const vehicle = useFleetStore(s => s.vehicles.find(v => v.id === driver?.vehicleId));
  const shipment = useFleetStore(s => s.shipments.find(sh => sh.id === driver?.currentShipmentId));

  if (!driver) {
    return <div className="p-8 text-center"><p style={{ color: 'var(--fg)' }}>Driver not found</p></div>;
  }

  return (
    <div className="p-4 max-w-3xl">
      <button onClick={() => navigate('/drivers')} className="flex items-center gap-1.5 text-sm mb-4" style={{ color: 'var(--muted-fg)' }}>
        <ArrowLeft size={15} /> Back to Drivers
      </button>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Profile card */}
        <div className="rounded-2xl border p-5" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-black" style={{ background: 'var(--primary)', color: '#fff' }}>
              {driver.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </div>
            <div>
              <h1 className="text-lg font-bold" style={{ color: 'var(--fg)' }}>{driver.name}</h1>
              <StatusBadge status={driver.status} className="mt-1" />
              <div className="flex items-center gap-1 mt-1">
                <Star size={12} fill="#f59e0b" style={{ color: '#f59e0b' }} />
                <span className="text-sm font-semibold" style={{ color: 'var(--fg)' }}>{driver.rating}</span>
              </div>
            </div>
          </div>

          <div className="space-y-2 text-sm">
            {[
              { label: 'Phone', value: driver.phone, icon: Phone },
              { label: 'License No.', value: driver.licenseNo, icon: FileText },
              { label: 'License Category', value: driver.licenseCategory },
              { label: 'License Expiry', value: formatDate(driver.licenseExpiry) },
              { label: 'Joined', value: formatDate(driver.joinDate) },
              { label: 'Location', value: driver.currentLocationName },
            ].map(row => (
              <div key={row.label} className="flex justify-between py-1.5 border-b" style={{ borderColor: 'var(--border)' }}>
                <span style={{ color: 'var(--muted-fg)' }}>{row.label}</span>
                <span className="font-medium" style={{ color: 'var(--fg)' }}>{row.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Performance */}
        <div className="space-y-4">
          <div className="rounded-xl border p-4" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
            <h3 className="font-semibold text-sm mb-3" style={{ color: 'var(--fg)' }}>Performance Metrics</h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Trips Completed', value: driver.tripsCompleted },
                { label: 'Safety Score', value: `${driver.safetyScore}%`, color: driver.safetyScore >= 85 ? '#10b981' : '#f59e0b' },
                { label: 'On-Time Rate', value: `${driver.onTimeRate}%`, color: driver.onTimeRate >= 90 ? '#10b981' : '#f59e0b' },
                { label: 'Rating', value: `${driver.rating} / 5.0` },
              ].map(m => (
                <div key={m.label} className="p-3 rounded-xl" style={{ background: 'var(--muted)' }}>
                  <p className="text-xs mb-1" style={{ color: 'var(--muted-fg)' }}>{m.label}</p>
                  <p className="text-lg font-bold" style={{ color: (m as any).color ?? 'var(--fg)' }}>{m.value}</p>
                </div>
              ))}
            </div>
          </div>

          {vehicle && (
            <div className="rounded-xl border p-4" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
              <h3 className="font-semibold text-sm mb-2" style={{ color: 'var(--fg)' }}>Assigned Vehicle</h3>
              <p className="font-semibold text-sm" style={{ color: 'var(--fg)' }}>{vehicle.registration}</p>
              <p className="text-xs" style={{ color: 'var(--muted-fg)' }}>{vehicle.manufacturer} {vehicle.model}</p>
              <button onClick={() => navigate(`/fleet/${vehicle.id}`)} className="text-xs mt-1" style={{ color: 'var(--primary)' }}>
                View vehicle →
              </button>
            </div>
          )}

          {shipment && (
            <div className="rounded-xl border p-4" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
              <h3 className="font-semibold text-sm mb-2" style={{ color: 'var(--fg)' }}>Current Shipment</h3>
              <p className="font-semibold text-sm" style={{ color: 'var(--fg)' }}>{shipment.id}</p>
              <p className="text-xs" style={{ color: 'var(--muted-fg)' }}>{shipment.pickup} → {shipment.destination}</p>
              <StatusBadge status={shipment.status} size="xs" className="mt-1" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
