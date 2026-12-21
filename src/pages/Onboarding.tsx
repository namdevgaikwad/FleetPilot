import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Truck, ChevronRight, ChevronLeft, Check, Users, Building2 } from 'lucide-react';
import BrandLogo from '../components/ui/BrandLogo';

const STEPS = [
  { id: 'welcome', label: 'Welcome' },
  { id: 'profile', label: 'Profile' },
  { id: 'company', label: 'Company' },
  { id: 'fleet', label: 'Fleet' },
  { id: 'complete', label: 'Ready!' },
];

function StepIndicator({ current }: { current: number }) {
  return (
    <div className="flex items-center justify-center gap-1 sm:gap-2 mb-10">
      {STEPS.map((step, i) => (
        <div key={step.id} className="flex items-center">
          <div className="flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold transition-all"
            style={{
              background: i < current ? '#10b981' : i === current ? '#2563eb' : 'var(--muted)',
              color: i <= current ? '#fff' : 'var(--muted-fg)',
            }}>
            {i < current ? <Check size={12} /> : i + 1}
          </div>
          {i < STEPS.length - 1 && (
            <div className="w-4 sm:w-10 h-0.5 mx-0.5 sm:mx-1.5" style={{ background: i < current ? '#10b981' : 'var(--border)' }} />
          )}
        </div>
      ))}
    </div>
  );
}

export default function Onboarding() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState({ name: 'Shubham Gaikwad', role: 'Fleet Manager', phone: '9823000001' });
  const [company, setCompany] = useState({ name: 'FleetPilot Transport & Logistics', region: 'Pune, Maharashtra', currency: 'INR', timezone: 'Asia/Kolkata' });
  const [fleetChoice, setFleetChoice] = useState<'demo' | 'manual' | null>(null);
  const [loading, setLoading] = useState(false);

  const next = () => setStep(s => Math.min(s + 1, STEPS.length - 1));
  const back = () => setStep(s => Math.max(s - 1, 0));

  const handleFleetSelect = (choice: 'demo' | 'manual') => {
    setFleetChoice(choice);
    if (choice === 'demo') {
      setLoading(true);
      setTimeout(() => { setLoading(false); next(); }, 1500);
    } else {
      next();
    }
  };

  const inputStyle = {
    width: '100%', padding: '10px 12px', borderRadius: 12,
    border: '1px solid var(--border)', background: 'var(--muted)',
    color: 'var(--fg)', fontSize: 14, outline: 'none',
  };

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--bg)' }}>
      {/* Left brand panel */}
      <div className="hidden lg:flex flex-col justify-between w-72 p-8" style={{ background: '#0f172a' }}>
        <BrandLogo className="w-48 rounded-xl" />
        <div>
          <div className="truck-art-border w-16 mb-6" />
          <h2 className="text-xl font-bold text-white mb-3">Set up your Command Center</h2>
          <p className="text-sm" style={{ color: '#64748b', lineHeight: 1.7 }}>Configure your fleet operations in a few simple steps.</p>
        </div>
        <p className="text-xs" style={{ color: '#334155' }}>FleetPilot Transport & Logistics</p>
      </div>

      {/* Main content */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-lg">
          <BrandLogo className="lg:hidden w-44 rounded-xl mb-8" />
          <StepIndicator current={step} />

          {/* Step 0: Welcome */}
          {step === 0 && (
            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6" style={{ background: 'rgba(37,99,235,0.1)' }}>
                <Truck size={28} style={{ color: '#2563eb' }} />
              </div>
              <h1 className="text-3xl font-bold mb-3" style={{ color: 'var(--fg)' }}>Welcome to FleetPilot!</h1>
              <p className="mb-8" style={{ color: 'var(--muted-fg)', lineHeight: 1.7 }}>
                Let's get your fleet operations set up. This takes about 2 minutes and you can always change settings later.
              </p>
              <button onClick={next} className="px-8 py-3 rounded-xl font-semibold text-sm" style={{ background: 'var(--primary)', color: '#fff' }}>
                Get Started <ChevronRight className="inline ml-1" size={16} />
              </button>
            </div>
          )}

          {/* Step 1: Profile */}
          {step === 1 && (
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(37,99,235,0.1)' }}>
                  <Users size={20} style={{ color: '#2563eb' }} />
                </div>
                <div>
                  <h1 className="text-xl font-bold" style={{ color: 'var(--fg)' }}>Your Profile</h1>
                  <p className="text-sm" style={{ color: 'var(--muted-fg)' }}>Tell us about yourself</p>
                </div>
              </div>
              <div className="space-y-4">
                {[
                  { label: 'Full Name', key: 'name' },
                  { label: 'Role', key: 'role' },
                  { label: 'Phone', key: 'phone' },
                ].map(f => (
                  <div key={f.key}>
                    <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--fg)' }}>{f.label}</label>
                    <input
                      value={(profile as any)[f.key]}
                      onChange={e => setProfile(p => ({ ...p, [f.key]: e.target.value }))}
                      style={inputStyle}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Company */}
          {step === 2 && (
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(249,115,22,0.1)' }}>
                  <Building2 size={20} style={{ color: '#f97316' }} />
                </div>
                <div>
                  <h1 className="text-xl font-bold" style={{ color: 'var(--fg)' }}>Company Setup</h1>
                  <p className="text-sm" style={{ color: 'var(--muted-fg)' }}>Your logistics company details</p>
                </div>
              </div>
              <div className="space-y-4">
                {[
                  { label: 'Company Name', key: 'name' },
                  { label: 'Operating Region', key: 'region' },
                  { label: 'Currency', key: 'currency' },
                  { label: 'Timezone', key: 'timezone' },
                ].map(f => (
                  <div key={f.key}>
                    <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--fg)' }}>{f.label}</label>
                    <input
                      value={(company as any)[f.key]}
                      onChange={e => setCompany(c => ({ ...c, [f.key]: e.target.value }))}
                      style={inputStyle}
                    />
                  </div>
                ))}
              </div>
              <div className="mt-4 p-3 rounded-xl" style={{ background: 'rgba(37,99,235,0.06)', border: '1px solid rgba(37,99,235,0.15)' }}>
                <p className="text-xs" style={{ color: '#3b82f6' }}>📍 Operating in Pune, Maharashtra — 8 major logistics corridors configured</p>
              </div>
            </div>
          )}

          {/* Step 3: Fleet Setup */}
          {step === 3 && (
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(16,185,129,0.1)' }}>
                  <Truck size={20} style={{ color: '#10b981' }} />
                </div>
                <div>
                  <h1 className="text-xl font-bold" style={{ color: 'var(--fg)' }}>Fleet Setup</h1>
                  <p className="text-sm" style={{ color: 'var(--muted-fg)' }}>How would you like to set up your fleet?</p>
                </div>
              </div>

              {loading ? (
                <div className="text-center py-10">
                  <div className="w-12 h-12 rounded-full border-4 border-t-transparent animate-spin mx-auto mb-4" style={{ borderColor: '#10b981', borderTopColor: 'transparent' }} />
                  <p className="font-semibold" style={{ color: 'var(--fg)' }}>Setting up 25 demo vehicles…</p>
                  <p className="text-sm mt-1" style={{ color: 'var(--muted-fg)' }}>Loading Pune-region fleet data</p>
                </div>
              ) : (
                <div className="grid gap-4">
                  <button
                    onClick={() => handleFleetSelect('demo')}
                    className="p-5 rounded-2xl border-2 text-left transition-all"
                    style={{ borderColor: fleetChoice === 'demo' ? '#10b981' : 'var(--border)', background: fleetChoice === 'demo' ? 'rgba(16,185,129,0.06)' : 'var(--card)' }}
                  >
                    <div className="font-semibold mb-1" style={{ color: 'var(--fg)' }}>🚛 Use 25 Demo Vehicles</div>
                    <p className="text-sm mb-3" style={{ color: 'var(--muted-fg)' }}>Instantly load a complete demo fleet with realistic Pune-based operational data.</p>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      {[['25', 'Vehicles'], ['25', 'Drivers'], ['32', 'Shipments'], ['8', 'Routes'], ['6', 'Alerts'], ['~86%', 'Utilization']].map(([v, l]) => (
                        <div key={l} className="p-2 rounded-xl text-center" style={{ background: 'var(--muted)' }}>
                          <div className="font-bold text-sm" style={{ color: '#10b981' }}>{v}</div>
                          <div style={{ color: 'var(--muted-fg)' }}>{l}</div>
                        </div>
                      ))}
                    </div>
                  </button>

                  <button
                    onClick={() => handleFleetSelect('manual')}
                    className="p-5 rounded-2xl border text-left transition-all"
                    style={{ borderColor: 'var(--border)', background: 'var(--card)' }}
                    onMouseEnter={e => (e.currentTarget.style.borderColor = '#2563eb')}
                    onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
                  >
                    <div className="font-semibold mb-1" style={{ color: 'var(--fg)' }}>➕ Add My Fleet Manually</div>
                    <p className="text-sm" style={{ color: 'var(--muted-fg)' }}>Add vehicles one by one with real specifications and registration details.</p>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Step 4: Complete */}
          {step === 4 && (
            <div className="text-center">
              <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6" style={{ background: 'rgba(16,185,129,0.1)' }}>
                <Check size={36} style={{ color: '#10b981' }} />
              </div>
              <h1 className="text-3xl font-bold mb-3" style={{ color: 'var(--fg)' }}>Fleet Ready! 🎉</h1>
              <p className="mb-8" style={{ color: 'var(--muted-fg)' }}>
                Your FleetPilot Command Center is configured and ready. 25 vehicles are being tracked in real time across Pune.
              </p>
              <div className="grid grid-cols-2 gap-3 mb-8 text-sm">
                {[
                  { icon: '🚛', label: '25 Vehicles', sub: 'Indian commercial fleet' },
                  { icon: '👤', label: '25 Drivers', sub: 'Pune-based team' },
                  { icon: '📦', label: '32 Shipments', sub: 'Active operations' },
                  { icon: '🗺️', label: '8 Routes', sub: 'Optimized corridors' },
                ].map(item => (
                  <div key={item.label} className="p-3 rounded-xl text-center" style={{ background: 'var(--muted)' }}>
                    <div className="text-lg mb-1">{item.icon}</div>
                    <div className="font-semibold" style={{ color: 'var(--fg)' }}>{item.label}</div>
                    <div className="text-xs" style={{ color: 'var(--muted-fg)' }}>{item.sub}</div>
                  </div>
                ))}
              </div>
              <button
                onClick={() => navigate('/dashboard')}
                className="px-10 py-3.5 rounded-xl font-semibold text-sm transition-all hover:scale-105"
                style={{ background: 'var(--primary)', color: '#fff' }}
              >
                Open Command Center <ChevronRight className="inline ml-1" size={16} />
              </button>
            </div>
          )}

          {/* Navigation buttons */}
          {step > 0 && step < 4 && (
            <div className="flex justify-between mt-8">
              <button
                onClick={back}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm border transition-colors"
                style={{ borderColor: 'var(--border)', color: 'var(--muted-fg)', background: 'transparent' }}
              >
                <ChevronLeft size={15} /> Back
              </button>
              <button
                onClick={next}
                disabled={step === 3 && !fleetChoice}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition-colors disabled:opacity-40"
                style={{ background: 'var(--primary)', color: '#fff' }}
              >
                {step === 3 ? 'Finish Setup' : 'Continue'} <ChevronRight size={15} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
