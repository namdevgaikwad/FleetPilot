import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Package } from 'lucide-react';
import { useFleetStore } from '../store/useFleetStore';
import { generateId } from '../lib/utils';
import type { Shipment } from '../types';

const PUNE_LOCATIONS = [
  'Pune Central', 'Pimpri', 'Chinchwad', 'Bhosari', 'Chakan', 'Talegaon',
  'Hinjawadi', 'Wakad', 'Hadapsar', 'Kharadi', 'Wagholi', 'Ranjangaon',
  'Lohegaon', 'Katraj', 'Baner', 'Shivajinagar', 'Swargate', 'Pune Airport',
  'Mumbai', 'Nashik', 'Satara', 'Kolhapur', 'Ahmednagar', 'Bhiwandi',
];
const CARGO_TYPES = ['Electronics', 'FMCG', 'Pharmaceuticals', 'Textiles', 'Auto Parts', 'Industrial Equipment', 'Food & Beverage', 'Construction Materials', 'Cold Chain', 'Chemicals'];
const PRIORITIES = ['low', 'normal', 'high', 'urgent'] as const;

const LOC_COORDS: Record<string, [number, number]> = {
  'Pune Central': [18.5204, 73.8567], 'Pimpri': [18.6298, 73.7997],
  'Chinchwad': [18.6414, 73.8007], 'Bhosari': [18.6557, 73.8460],
  'Chakan': [18.7605, 73.8680], 'Talegaon': [18.7336, 73.6721],
  'Hinjawadi': [18.5908, 73.7380], 'Wakad': [18.5987, 73.7574],
  'Hadapsar': [18.5018, 73.9260], 'Kharadi': [18.5591, 73.9416],
  'Wagholi': [18.5637, 73.9844], 'Ranjangaon': [18.7422, 74.1536],
  'Lohegaon': [18.5830, 73.9096], 'Katraj': [18.4569, 73.8594],
  'Baner': [18.5590, 73.7868], 'Shivajinagar': [18.5308, 73.8474],
  'Swargate': [18.5028, 73.8595], 'Pune Airport': [18.5822, 73.9197],
  'Mumbai': [19.0760, 72.8777], 'Nashik': [19.9975, 73.7898],
  'Satara': [17.6868, 73.9908], 'Kolhapur': [16.7050, 74.2433],
  'Ahmednagar': [19.0952, 74.7480], 'Bhiwandi': [19.2996, 73.0587],
};

const STEPS = ['Cargo Details', 'Route', 'Vehicle', 'Review'];

export default function NewShipment() {
  const navigate = useNavigate();
  const { addShipment, vehicles, drivers } = useFleetStore();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    customer: '',
    cargoType: 'Electronics',
    cargoWeightKg: 1000,
    packages: 10,
    priority: 'normal' as typeof PRIORITIES[number],
    pickup: 'Pune Central',
    destination: 'Kharadi',
    vehicleId: '',
    scheduledPickup: new Date().toISOString().slice(0, 16),
    deliveryWindowStart: '09:00',
    deliveryWindowEnd: '18:00',
    notes: '',
  });

  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }));

  const compatibleVehicles = vehicles.filter(v => v.status === 'idle' || v.status === 'active');

  const handleSubmit = () => {
    const pickup = form.pickup;
    const dest = form.destination;
    const pCoords = LOC_COORDS[pickup] ?? [18.5204, 73.8567];
    const dCoords = LOC_COORDS[dest] ?? [18.5591, 73.9416];
    const dist = Math.round(Math.sqrt(Math.pow(pCoords[0] - dCoords[0], 2) + Math.pow(pCoords[1] - dCoords[1], 2)) * 111 * 10);
    const driver = drivers.find(d => d.vehicleId === form.vehicleId);

    const shipment: Shipment = {
      id: `SH-${generateId('SH').slice(3, 7).toUpperCase()}`,
      customer: form.customer || 'New Customer',
      cargoType: form.cargoType,
      cargoWeightKg: form.cargoWeightKg,
      packages: form.packages,
      priority: form.priority,
      pickup: form.pickup,
      pickupLocation: { lat: pCoords[0], lng: pCoords[1] },
      destination: form.destination,
      destinationLocation: { lat: dCoords[0], lng: dCoords[1] },
      scheduledPickup: form.scheduledPickup,
      deliveryWindowStart: form.deliveryWindowStart,
      deliveryWindowEnd: form.deliveryWindowEnd,
      vehicleId: form.vehicleId || null,
      driverId: driver?.id ?? null,
      status: form.vehicleId ? 'assigned' : 'draft',
      etaMinutes: Math.round(dist * 1.5),
      estimatedDistanceKm: dist,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    addShipment(shipment);
    navigate('/shipments');
  };

  const input = { background: 'var(--muted)', borderColor: 'var(--border)', color: 'var(--fg)' };
  const labelCls = "block text-xs font-medium mb-1.5";
  const labelStyle = { color: 'var(--muted-fg)' };
  const inputCls = "w-full px-3 py-2 rounded-xl border text-sm outline-none";

  return (
    <div className="p-4 max-w-2xl">
      <button onClick={() => navigate('/shipments')} className="flex items-center gap-1.5 text-sm mb-4" style={{ color: 'var(--muted-fg)' }}>
        <ArrowLeft size={15} /> Back to Shipments
      </button>

      <div className="rounded-2xl border p-6" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-2 mb-6">
          <Package size={20} style={{ color: 'var(--primary)' }} />
          <h1 className="text-lg font-bold" style={{ color: 'var(--fg)' }}>New Shipment</h1>
        </div>

        {/* Step indicator */}
        <div className="flex items-center mb-8">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center">
              <div className="flex flex-col items-center">
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
                  style={{ background: i < step ? '#10b981' : i === step ? 'var(--primary)' : 'var(--muted)', color: i <= step ? '#fff' : 'var(--muted-fg)' }}>
                  {i < step ? <Check size={13} /> : i + 1}
                </div>
                <span className="text-xs mt-1 hidden sm:block" style={{ color: i === step ? 'var(--fg)' : 'var(--muted-fg)' }}>{s}</span>
              </div>
              {i < STEPS.length - 1 && (
                <div className="flex-1 h-px mx-2" style={{ background: i < step ? '#10b981' : 'var(--border)', minWidth: 24 }} />
              )}
            </div>
          ))}
        </div>

        {/* Step 0: Cargo */}
        {step === 0 && (
          <div className="space-y-4">
            <div>
              <label className={labelCls} style={labelStyle}>Customer Name</label>
              <input className={inputCls} style={input} placeholder="e.g. Kohinoor Foods Pvt. Ltd." value={form.customer} onChange={e => set('customer', e.target.value)} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={labelCls} style={labelStyle}>Cargo Type</label>
                <select className={inputCls} style={input} value={form.cargoType} onChange={e => set('cargoType', e.target.value)}>
                  {CARGO_TYPES.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className={labelCls} style={labelStyle}>Priority</label>
                <select className={inputCls} style={input} value={form.priority} onChange={e => set('priority', e.target.value)}>
                  {PRIORITIES.map(p => <option key={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label className={labelCls} style={labelStyle}>Weight (kg)</label>
                <input type="number" className={inputCls} style={input} value={form.cargoWeightKg} onChange={e => set('cargoWeightKg', +e.target.value)} />
              </div>
              <div>
                <label className={labelCls} style={labelStyle}>Packages</label>
                <input type="number" className={inputCls} style={input} value={form.packages} onChange={e => set('packages', +e.target.value)} />
              </div>
            </div>
          </div>
        )}

        {/* Step 1: Route */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={labelCls} style={labelStyle}>Pickup Location</label>
                <select className={inputCls} style={input} value={form.pickup} onChange={e => set('pickup', e.target.value)}>
                  {PUNE_LOCATIONS.map(l => <option key={l}>{l}</option>)}
                </select>
              </div>
              <div>
                <label className={labelCls} style={labelStyle}>Destination</label>
                <select className={inputCls} style={input} value={form.destination} onChange={e => set('destination', e.target.value)}>
                  {PUNE_LOCATIONS.filter(l => l !== form.pickup).map(l => <option key={l}>{l}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className={labelCls} style={labelStyle}>Scheduled Pickup</label>
              <input type="datetime-local" className={inputCls} style={input} value={form.scheduledPickup} onChange={e => set('scheduledPickup', e.target.value)} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={labelCls} style={labelStyle}>Delivery Window Start</label>
                <input type="time" className={inputCls} style={input} value={form.deliveryWindowStart} onChange={e => set('deliveryWindowStart', e.target.value)} />
              </div>
              <div>
                <label className={labelCls} style={labelStyle}>Delivery Window End</label>
                <input type="time" className={inputCls} style={input} value={form.deliveryWindowEnd} onChange={e => set('deliveryWindowEnd', e.target.value)} />
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Vehicle */}
        {step === 2 && (
          <div className="space-y-3">
            <p className="text-sm mb-2" style={{ color: 'var(--muted-fg)' }}>Select an available vehicle (optional)</p>
            <button
              onClick={() => set('vehicleId', '')}
              className="w-full p-3 rounded-xl border text-sm text-left transition-colors"
              style={{ borderColor: form.vehicleId === '' ? 'var(--primary)' : 'var(--border)', background: form.vehicleId === '' ? 'rgba(37,99,235,0.06)' : 'var(--muted)', color: 'var(--muted-fg)' }}
            >
              No vehicle — save as draft
            </button>
            {compatibleVehicles.slice(0, 8).map(v => {
              const d = drivers.find(dr => dr.vehicleId === v.id);
              return (
                <button
                  key={v.id}
                  onClick={() => set('vehicleId', v.id)}
                  className="w-full p-3 rounded-xl border text-sm text-left transition-colors"
                  style={{ borderColor: form.vehicleId === v.id ? 'var(--primary)' : 'var(--border)', background: form.vehicleId === v.id ? 'rgba(37,99,235,0.06)' : 'var(--muted)' }}
                >
                  <div className="flex justify-between">
                    <span className="font-semibold" style={{ color: 'var(--fg)' }}>{v.registration}</span>
                    <span className="text-xs" style={{ color: '#10b981' }}>{v.status}</span>
                  </div>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--muted-fg)' }}>{v.manufacturer} {v.model} · {d?.name ?? 'No driver'}</p>
                </button>
              );
            })}
          </div>
        )}

        {/* Step 3: Review */}
        {step === 3 && (
          <div className="space-y-3">
            <p className="text-sm font-semibold mb-3" style={{ color: 'var(--fg)' }}>Review & Confirm</p>
            {[
              { label: 'Customer', value: form.customer || '—' },
              { label: 'Cargo', value: `${form.cargoType} · ${(form.cargoWeightKg / 1000).toFixed(1)}T · ${form.packages} pkg` },
              { label: 'Priority', value: form.priority },
              { label: 'Route', value: `${form.pickup} → ${form.destination}` },
              { label: 'Pickup Time', value: form.scheduledPickup },
              { label: 'Vehicle', value: form.vehicleId ? vehicles.find(v => v.id === form.vehicleId)?.registration : 'No vehicle (draft)' },
            ].map(r => (
              <div key={r.label} className="flex justify-between py-2 border-b" style={{ borderColor: 'var(--border)' }}>
                <span className="text-sm" style={{ color: 'var(--muted-fg)' }}>{r.label}</span>
                <span className="text-sm font-medium" style={{ color: 'var(--fg)' }}>{r.value}</span>
              </div>
            ))}
          </div>
        )}

        {/* Navigation */}
        <div className="flex gap-3 mt-6">
          {step > 0 && (
            <button onClick={() => setStep(s => s - 1)} className="px-4 py-2 rounded-xl text-sm border" style={{ color: 'var(--fg)', background: 'var(--muted)', borderColor: 'var(--border)' }}>
              Back
            </button>
          )}
          {step < STEPS.length - 1 ? (
            <button onClick={() => setStep(s => s + 1)} className="flex items-center gap-1.5 px-5 py-2 rounded-xl text-sm font-semibold ml-auto" style={{ background: 'var(--primary)', color: '#fff' }}>
              Continue <ArrowRight size={14} />
            </button>
          ) : (
            <button onClick={handleSubmit} className="flex items-center gap-1.5 px-5 py-2 rounded-xl text-sm font-semibold ml-auto" style={{ background: '#10b981', color: '#fff' }}>
              <Check size={14} /> Create Shipment
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
