import { useNavigate } from 'react-router-dom';
import { Truck, MapPin, Zap, BarChart3, Bot, Shield, ArrowRight, CheckCircle } from 'lucide-react';
import BrandLogo from '../components/ui/BrandLogo';

function Navbar() {
  const navigate = useNavigate();
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between gap-3 px-4 sm:px-6 py-3" style={{ background: 'rgba(15,23,42,0.95)', backdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
      <BrandLogo className="w-36 sm:w-44 rounded-lg" />
      <div className="hidden md:flex items-center gap-6">
        {['Home', 'Features', 'Solutions', 'About'].map(item => (
          <a key={item} href="#" className="text-sm font-medium transition-colors" style={{ color: '#94a3b8' }}
            onMouseEnter={e => (e.currentTarget.style.color = '#fff')}
            onMouseLeave={e => (e.currentTarget.style.color = '#94a3b8')}>
            {item}
          </a>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/login')}
          className="hidden sm:block px-4 py-2 rounded-xl text-sm font-medium border transition-colors"
          style={{ borderColor: 'rgba(255,255,255,0.15)', color: '#e2e8f0', background: 'transparent' }}
          onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.06)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
        >Sign In</button>
        <button
          onClick={() => navigate('/register')}
          className="px-4 py-2 rounded-xl text-sm font-semibold transition-colors"
          style={{ background: '#2563eb', color: '#fff' }}
          onMouseEnter={e => (e.currentTarget.style.background = '#1d4ed8')}
          onMouseLeave={e => (e.currentTarget.style.background = '#2563eb')}
        >Get Started</button>
      </div>
    </nav>
  );
}

const FEATURES = [
  { icon: MapPin, color: '#10b981', title: 'Real-Time Fleet Tracking', desc: 'Monitor all 25+ vehicles on a live map with GPS telemetry, speed, fuel levels, and route progress updated every second.' },
  { icon: Zap, color: '#3b82f6', title: 'AI Route Optimization', desc: 'Reduce delivery distance by up to 16% with intelligent route planning powered by constraint-based optimization algorithms.' },
  { icon: Shield, color: '#f59e0b', title: 'Predictive Maintenance', desc: 'ML models predict brake wear, engine failures, and service needs before they cause breakdowns, keeping your fleet running.' },
  { icon: Bot, color: '#8b5cf6', title: 'AI Copilot', desc: "Ask your fleet assistant anything. Ask which vehicles need maintenance or get route suggestions for today." },
  { icon: BarChart3, color: '#f97316', title: 'Fleet Analytics', desc: 'Track fuel efficiency, on-time delivery rates, fleet utilization, and maintenance costs with interactive dashboards.' },
  { icon: Truck, color: '#ec4899', title: 'Shipment Management', desc: 'Complete CRUD for shipments with multi-step creation, vehicle compatibility matching, and lifecycle management.' },
];

const WHY = [
  'Indian commercial vehicle catalog (Tata, Ashok Leyland, Mahindra, Eicher, BharatBenz)',
  'Pune-region logistics corridors and Maharashtra registration formats',
  'INR currency, km/litres, Asia/Kolkata timezone',
  'FastAPI-ready service architecture for real backend integration',
  'Simulated AI/ML predictions ready to connect to XGBoost or PyTorch models',
  'OR-Tools-ready route optimization interface',
];

export default function Landing() {
  const navigate = useNavigate();
  return (
    <div style={{ background: '#0a0f1e', minHeight: '100vh', color: '#fff' }}>
      <Navbar />

      {/* Hero */}
      <section className="relative flex flex-col items-center justify-center text-center px-6 pt-36 pb-24 overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 pointer-events-none" style={{
          background: 'radial-gradient(ellipse 80% 50% at 50% 0%, rgba(37,99,235,0.18) 0%, transparent 70%)',
        }} />
        {/* Truck art border accent */}
        <div className="truck-art-border w-32 mb-8 mx-auto" />

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-6 text-xs font-semibold" style={{ background: 'rgba(37,99,235,0.12)', color: '#93c5fd', border: '1px solid rgba(37,99,235,0.25)' }}>
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
          AI Powered · Smarter Routes · Safer Operations
        </div>

        <h1 className="text-5xl md:text-6xl font-extrabold leading-tight mb-6 max-w-3xl" style={{ letterSpacing: '-0.02em' }}>
          Intelligent Fleet<br />Management for a<br />
          <span style={{ color: '#3b82f6' }}>Smarter Tomorrow</span>
        </h1>

        <p className="text-lg max-w-xl mb-10" style={{ color: '#94a3b8', lineHeight: 1.7 }}>
          Monitor your fleet, optimize routes, predict maintenance, and keep every delivery moving — built for Indian logistics with Pune at its heart.
        </p>

        <div className="flex items-center gap-4 flex-wrap justify-center">
          <button
            onClick={() => navigate('/login')}
            className="px-8 py-3.5 rounded-xl text-base font-semibold transition-all hover:scale-105"
            style={{ background: '#2563eb', color: '#fff' }}
          >
            Get Started <ArrowRight className="inline ml-2" size={16} />
          </button>
          <button
            onClick={() => navigate('/login')}
            className="px-8 py-3.5 rounded-xl text-base font-medium border transition-colors"
            style={{ borderColor: 'rgba(255,255,255,0.2)', color: '#e2e8f0', background: 'transparent' }}
          >
            ▶ Watch Demo
          </button>
        </div>

        {/* Feature badges */}
        <div className="flex flex-wrap justify-center gap-6 mt-16">
          {[
            { icon: '📍', label: 'Real-time Tracking', sub: 'Live fleet visibility' },
            { icon: '🛣️', label: 'AI Route Optimization', sub: 'Save time and fuel' },
            { icon: '🔧', label: 'Predictive Maintenance', sub: 'Prevent breakdowns' },
            { icon: '🤖', label: 'AI Copilot', sub: 'Your logistics assistant' },
          ].map(f => (
            <div key={f.label} className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <span className="text-xl">{f.icon}</span>
              <div className="text-left">
                <p className="text-sm font-semibold text-white">{f.label}</p>
                <p className="text-xs" style={{ color: '#64748b' }}>{f.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features grid */}
      <section className="px-6 py-20" style={{ background: '#0d1626' }}>
        <div className="max-w-5xl mx-auto">
          <p className="text-center text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: '#3b82f6' }}>Capabilities</p>
          <h2 className="text-3xl font-bold text-center mb-12">Everything you need to run<br />a modern logistics fleet</h2>
          <div className="grid md:grid-cols-3 gap-5">
            {FEATURES.map(f => (
              <div key={f.title} className="p-5 rounded-2xl border" style={{ background: 'rgba(255,255,255,0.03)', borderColor: 'rgba(255,255,255,0.07)' }}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4" style={{ background: `${f.color}15` }}>
                  <f.icon size={20} style={{ color: f.color }} />
                </div>
                <h3 className="font-semibold mb-2">{f.title}</h3>
                <p className="text-sm" style={{ color: '#64748b', lineHeight: 1.6 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why FleetPilot */}
      <section className="px-6 py-20">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row gap-12 items-center">
          <div className="flex-1">
            <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: '#f97316' }}>Built for India</p>
            <h2 className="text-3xl font-bold mb-6">Made for Pune.<br />Ready for Maharashtra.<br />Scaled for India.</h2>
            <div className="space-y-3">
              {WHY.map(item => (
                <div key={item} className="flex items-start gap-2">
                  <CheckCircle size={16} className="mt-0.5 flex-shrink-0" style={{ color: '#10b981' }} />
                  <span className="text-sm" style={{ color: '#94a3b8' }}>{item}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="flex-1 flex flex-col gap-4">
            {[
              { label: 'Total Fleet Monitored', value: '25 Vehicles' },
              { label: 'Routes Optimized', value: '8 Active Routes' },
              { label: 'On-Time Delivery', value: '98.5%' },
              { label: 'Fuel Savings (Projected)', value: '12%' },
            ].map(stat => (
              <div key={stat.label} className="flex items-center justify-between p-4 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                <span className="text-sm" style={{ color: '#64748b' }}>{stat.label}</span>
                <span className="font-bold text-base" style={{ color: '#3b82f6' }}>{stat.value}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-20 text-center" style={{ background: '#0d1626' }}>
        <div className="truck-art-border w-24 mx-auto mb-8" />
        <h2 className="text-3xl font-bold mb-4">Ready to pilot your fleet smarter?</h2>
        <p className="mb-8" style={{ color: '#64748b' }}>Start your demo in seconds — no setup required.</p>
        <button
          onClick={() => navigate('/login')}
          className="px-10 py-4 rounded-xl text-base font-semibold transition-all hover:scale-105"
          style={{ background: '#2563eb', color: '#fff' }}
        >
          Launch FleetPilot Demo
        </button>
        <p className="mt-4 text-xs" style={{ color: '#334155' }}>B.Tech Final Year Project · AI/ML · Pune, Maharashtra</p>
      </section>
    </div>
  );
}
