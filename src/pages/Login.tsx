import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight, Mail, Lock } from 'lucide-react';
import BrandLogo from '../components/ui/BrandLogo';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => { navigate('/dashboard'); }, 800);
  };

  const handleDemo = () => {
    setLoading(true);
    setTimeout(() => { navigate('/dashboard'); }, 600);
  };

  const inputStyle = {
    width: '100%', padding: '10px 12px 10px 40px', borderRadius: 12,
    border: '1px solid var(--border)', background: 'var(--muted)',
    color: 'var(--fg)', fontSize: 14, outline: 'none',
  };

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--bg)' }}>
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 p-12" style={{ background: '#0f172a' }}>
        <BrandLogo className="w-52 rounded-xl" />

        <div>
          <div className="truck-art-border w-20 mb-8" />
          <h2 className="text-4xl font-extrabold text-white mb-4 leading-tight">
            From Pune to<br />a Smarter India
          </h2>
          <p className="text-base mb-8" style={{ color: '#64748b', lineHeight: 1.7 }}>
            AI-powered logistics platform to optimize routes, predict maintenance, and keep your fleet moving efficiently across Maharashtra.
          </p>
          <div className="space-y-3">
            {[
              '25 vehicles · Real-time GPS tracking',
              'Predictive maintenance with ML models',
              'Route optimization · 16% distance reduction',
              'AI Copilot for fleet decisions',
            ].map(item => (
              <div key={item} className="flex items-center gap-2 text-sm" style={{ color: '#94a3b8' }}>
                <span style={{ color: '#10b981' }}>✓</span> {item}
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs" style={{ color: '#334155' }}>B.Tech Final Year Project · FleetPilot Transport & Logistics</p>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <BrandLogo className="lg:hidden w-44 rounded-xl mb-8" />
          <div className="mb-8">
            <h1 className="text-2xl font-bold mb-1" style={{ color: 'var(--fg)' }}>Sign in to FleetPilot</h1>
            <p className="text-sm" style={{ color: 'var(--muted-fg)' }}>Manage your Pune fleet operations</p>
          </div>

          {/* Demo shortcut */}
          <button
            onClick={handleDemo}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl mb-6 font-semibold text-sm transition-all border-2"
            style={{ background: 'rgba(37,99,235,0.06)', borderColor: 'rgba(37,99,235,0.3)', color: '#2563eb' }}
            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(37,99,235,0.1)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'rgba(37,99,235,0.06)')}
          >
            <span className="text-base">🚛</span>
            Use Demo Account — Shubham Gaikwad
            <ArrowRight size={15} />
          </button>

          <div className="flex items-center gap-3 mb-6">
            <div className="flex-1 h-px" style={{ background: 'var(--border)' }} />
            <span className="text-xs" style={{ color: 'var(--muted-fg)' }}>or sign in with credentials</span>
            <div className="flex-1 h-px" style={{ background: 'var(--border)' }} />
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="relative">
              <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-fg)' }} />
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={e => setEmail(e.target.value)}
                style={inputStyle}
              />
            </div>
            <div className="relative">
              <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-fg)' }} />
              <input
                type={showPw ? 'text' : 'password'}
                placeholder="Password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                style={{ ...inputStyle, paddingRight: 40 }}
              />
              <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-fg)' }} onClick={() => setShowPw(!showPw)}>
                {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm cursor-pointer" style={{ color: 'var(--muted-fg)' }}>
                <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} className="rounded" />
                Remember me
              </label>
              <Link to="/forgot-password" className="text-sm" style={{ color: 'var(--primary)' }}>Forgot password?</Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl font-semibold text-sm transition-all disabled:opacity-70"
              style={{ background: 'var(--primary)', color: '#fff' }}
            >
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <p className="text-center mt-6 text-sm" style={{ color: 'var(--muted-fg)' }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 500 }}>Create one</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
