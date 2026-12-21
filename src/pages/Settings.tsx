import { useState } from 'react';
import { User, Building2, Palette, Database, Bell, Shield, RotateCcw, Check } from 'lucide-react';
import { useFleetStore } from '../store/useFleetStore';

const TABS = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'company', label: 'Company', icon: Building2 },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'data', label: 'Data & Demo', icon: Database },
];

const inputCls = "w-full px-3 py-2 rounded-xl border text-sm outline-none";

export default function Settings() {
  const { theme, setTheme, resetDemoData } = useFleetStore();
  const [tab, setTab] = useState('profile');
  const [saved, setSaved] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const [profile, setProfile] = useState({
    name: 'Shubham Gaikwad',
    email: 'shubham@fleetpilot.in',
    phone: '+91 98765 43210',
    role: 'Fleet Manager',
    location: 'Pune, Maharashtra',
  });

  const [company, setCompany] = useState({
    name: 'FleetPilot Transport & Logistics',
    gst: '27AABCF1234A1Z5',
    address: 'Baner Road, Pune 411045, Maharashtra',
    currency: 'INR',
    timezone: 'Asia/Kolkata',
    distanceUnit: 'km',
    weightUnit: 'kg',
  });

  const [notifs, setNotifs] = useState({
    breakdowns: true,
    delays: true,
    lowFuel: true,
    maintenance: true,
    deliveries: false,
    email: false,
  });

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  };

  const handleReset = () => {
    if (!confirmReset) { setConfirmReset(true); return; }
    resetDemoData();
    setConfirmReset(false);
  };

  const inputStyle = { background: 'var(--muted)', borderColor: 'var(--border)', color: 'var(--fg)' };
  const labelStyle = { color: 'var(--muted-fg)', fontSize: 12, display: 'block', marginBottom: 6, fontWeight: 500 };
  const card = { background: 'var(--card)', borderColor: 'var(--border)' };

  return (
    <div className="p-4 max-w-3xl">
      <div className="mb-5">
        <h1 className="text-lg font-bold" style={{ color: 'var(--fg)' }}>Settings</h1>
        <p className="text-sm" style={{ color: 'var(--muted-fg)' }}>Manage your account, company and preferences</p>
      </div>

      <div className="flex gap-1 p-1 rounded-xl mb-5" style={{ background: 'var(--muted)' }}>
        {TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors"
            style={{ background: tab === t.id ? 'var(--card)' : 'transparent', color: tab === t.id ? 'var(--fg)' : 'var(--muted-fg)' }}
          >
            <t.icon size={14} />
            <span className="hidden sm:inline">{t.label}</span>
          </button>
        ))}
      </div>

      {/* Profile */}
      {tab === 'profile' && (
        <div className="rounded-2xl border p-5 space-y-4" style={card}>
          <div className="flex items-center gap-4 mb-2">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-black" style={{ background: 'var(--primary)', color: '#fff' }}>SG</div>
            <div>
              <p className="font-bold" style={{ color: 'var(--fg)' }}>{profile.name}</p>
              <p className="text-sm" style={{ color: 'var(--muted-fg)' }}>{profile.role}</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { label: 'Full Name', key: 'name' as const },
              { label: 'Email', key: 'email' as const },
              { label: 'Phone', key: 'phone' as const },
              { label: 'Role', key: 'role' as const },
              { label: 'Location', key: 'location' as const },
            ].map(f => (
              <div key={f.key} className={f.key === 'location' ? 'sm:col-span-2' : ''}>
                <label style={labelStyle as React.CSSProperties}>{f.label}</label>
                <input className={inputCls} style={inputStyle} value={profile[f.key]} onChange={e => setProfile(p => ({ ...p, [f.key]: e.target.value }))} />
              </div>
            ))}
          </div>
          <button onClick={handleSave} className="flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold" style={{ background: saved ? '#10b981' : 'var(--primary)', color: '#fff' }}>
            {saved ? <><Check size={14} /> Saved!</> : 'Save Profile'}
          </button>
        </div>
      )}

      {/* Company */}
      {tab === 'company' && (
        <div className="rounded-2xl border p-5 space-y-4" style={card}>
          <h3 className="font-semibold" style={{ color: 'var(--fg)' }}>Company Information</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { label: 'Company Name', key: 'name' as const, full: true },
              { label: 'GST Number', key: 'gst' as const },
              { label: 'Currency', key: 'currency' as const },
              { label: 'Timezone', key: 'timezone' as const },
              { label: 'Distance Unit', key: 'distanceUnit' as const },
              { label: 'Weight Unit', key: 'weightUnit' as const },
              { label: 'Address', key: 'address' as const, full: true },
            ].map(f => (
              <div key={f.key} className={f.full ? 'sm:col-span-2' : ''}>
                <label style={labelStyle as React.CSSProperties}>{f.label}</label>
                <input className={inputCls} style={inputStyle} value={company[f.key]} onChange={e => setCompany(c => ({ ...c, [f.key]: e.target.value }))} />
              </div>
            ))}
          </div>
          <button onClick={handleSave} className="flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold" style={{ background: saved ? '#10b981' : 'var(--primary)', color: '#fff' }}>
            {saved ? <><Check size={14} /> Saved!</> : 'Save Company'}
          </button>
        </div>
      )}

      {/* Appearance */}
      {tab === 'appearance' && (
        <div className="rounded-2xl border p-5 space-y-5" style={card}>
          <h3 className="font-semibold" style={{ color: 'var(--fg)' }}>Theme</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { id: 'light', label: 'Light', preview: '#f8fafc' },
              { id: 'dark', label: 'Dark', preview: '#0f172a' },
              { id: 'system', label: 'System', preview: 'linear-gradient(135deg, #f8fafc 50%, #0f172a 50%)' },
            ].map(t => (
              <button
                key={t.id}
                onClick={() => setTheme(t.id as any)}
                className="rounded-xl border-2 p-4 text-sm font-medium transition-all"
                style={{ borderColor: theme === t.id ? 'var(--primary)' : 'var(--border)', background: 'var(--muted)', color: 'var(--fg)' }}
              >
                <div className="w-full h-10 rounded-lg mb-2" style={{ background: t.preview }} />
                {t.label}
                {theme === t.id && <Check size={12} className="inline ml-1.5" style={{ color: 'var(--primary)' }} />}
              </button>
            ))}
          </div>

          <div className="pt-2">
            <h3 className="font-semibold mb-3" style={{ color: 'var(--fg)' }}>Interface Density</h3>
            <div className="flex flex-wrap gap-3">
              {['Compact', 'Comfortable', 'Spacious'].map(d => (
                <button
                  key={d}
                  className="px-4 py-2 rounded-xl border text-sm"
                  style={{ borderColor: d === 'Comfortable' ? 'var(--primary)' : 'var(--border)', color: d === 'Comfortable' ? 'var(--primary)' : 'var(--muted-fg)', background: 'var(--muted)' }}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Notifications */}
      {tab === 'notifications' && (
        <div className="rounded-2xl border p-5 space-y-4" style={card}>
          <h3 className="font-semibold" style={{ color: 'var(--fg)' }}>Alert Notifications</h3>
          {[
            { key: 'breakdowns' as const, label: 'Vehicle Breakdowns', desc: 'Critical alerts when a vehicle breaks down' },
            { key: 'delays' as const, label: 'Shipment Delays', desc: 'Warning when a shipment is behind schedule' },
            { key: 'lowFuel' as const, label: 'Low Fuel/Battery', desc: 'Alert when fuel or battery drops below 20%' },
            { key: 'maintenance' as const, label: 'Maintenance Risks', desc: 'ML-predicted maintenance risk alerts' },
            { key: 'deliveries' as const, label: 'Successful Deliveries', desc: 'Notification when a shipment is delivered' },
            { key: 'email' as const, label: 'Email Notifications', desc: 'Send alerts to shubham@fleetpilot.in' },
          ].map(item => (
            <div key={item.key} className="flex items-center justify-between py-3 border-b" style={{ borderColor: 'var(--border)' }}>
              <div>
                <p className="text-sm font-medium" style={{ color: 'var(--fg)' }}>{item.label}</p>
                <p className="text-xs" style={{ color: 'var(--muted-fg)' }}>{item.desc}</p>
              </div>
              <button
                onClick={() => setNotifs(n => ({ ...n, [item.key]: !n[item.key] }))}
                className="relative w-11 h-6 rounded-full transition-colors flex-shrink-0"
                style={{ background: notifs[item.key] ? 'var(--primary)' : 'var(--border)' }}
              >
                <div className="absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform" style={{ left: notifs[item.key] ? 22 : 4, transitionProperty: 'transform, left' }} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Data & Demo */}
      {tab === 'data' && (
        <div className="space-y-4">
          <div className="rounded-2xl border p-5" style={card}>
            <div className="flex items-center gap-2 mb-1">
              <Database size={16} style={{ color: 'var(--primary)' }} />
              <h3 className="font-semibold" style={{ color: 'var(--fg)' }}>Demo Data</h3>
            </div>
            <p className="text-sm mb-4" style={{ color: 'var(--muted-fg)' }}>
              The demo environment runs with 25 vehicles, 25 drivers, 32 shipments, 8 routes and a live telemetry simulation engine. Reset at any time to restore the original state.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
              {[
                { label: 'Vehicles', value: 25 },
                { label: 'Drivers', value: 25 },
                { label: 'Shipments', value: 32 },
                { label: 'Routes', value: 8 },
                { label: 'Maint. Records', value: 25 },
                { label: 'Alerts', value: 10 },
              ].map(s => (
                <div key={s.label} className="p-3 rounded-xl" style={{ background: 'var(--muted)' }}>
                  <p className="text-lg font-bold" style={{ color: 'var(--fg)' }}>{s.value}</p>
                  <p className="text-xs" style={{ color: 'var(--muted-fg)' }}>{s.label}</p>
                </div>
              ))}
            </div>
            <button
              onClick={handleReset}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors"
              style={{ background: confirmReset ? '#ef4444' : 'rgba(239,68,68,0.1)', color: confirmReset ? '#fff' : '#ef4444' }}
            >
              <RotateCcw size={14} />
              {confirmReset ? 'Confirm Reset — This Cannot Be Undone' : 'Reset Demo Data'}
            </button>
            {confirmReset && (
              <button onClick={() => setConfirmReset(false)} className="text-xs ml-3 mt-1" style={{ color: 'var(--muted-fg)' }}>Cancel</button>
            )}
          </div>

          <div className="rounded-2xl border p-5" style={card}>
            <div className="flex items-center gap-2 mb-3">
              <Shield size={16} style={{ color: '#10b981' }} />
              <h3 className="font-semibold" style={{ color: 'var(--fg)' }}>Architecture Notes</h3>
            </div>
            <ul className="space-y-2 text-sm" style={{ color: 'var(--muted-fg)' }}>
              <li>• State is persisted to localStorage via Zustand persist middleware</li>
              <li>• All services are abstracted and ready for FastAPI backend replacement</li>
              <li>• Telemetry simulation uses deterministic seeded randomness</li>
              <li>• ML predictions are simulation-ready for Python inference endpoints</li>
              <li>• Route optimization is OR-Tools/VRP solver ready</li>
              <li>• Copilot is RAG/LLM endpoint ready</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
