import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import BrandLogo from '../components/ui/BrandLogo';

export default function Register() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', role: 'Fleet Manager' });

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => navigate('/onboarding'), 800);
  };

  const field = (label: string, name: string, type = 'text', placeholder = '') => (
    <div>
      <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--fg)' }}>{label}</label>
      <input
        type={type}
        placeholder={placeholder || label}
        value={(form as any)[name]}
        onChange={set(name)}
        className="w-full px-3 py-2.5 rounded-xl border text-sm outline-none transition-colors"
        style={{ background: 'var(--muted)', borderColor: 'var(--border)', color: 'var(--fg)' }}
      />
    </div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ background: 'var(--bg)' }}>
      <div className="w-full max-w-md">
        <BrandLogo className="w-44 rounded-xl mb-8" />

        <h1 className="text-2xl font-bold mb-1" style={{ color: 'var(--fg)' }}>Create your account</h1>
        <p className="text-sm mb-8" style={{ color: 'var(--muted-fg)' }}>Start managing your fleet in minutes</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {field('Full Name', 'name', 'text', 'Shubham Gaikwad')}
          {field('Email', 'email', 'email', 'shubham@fleetpilot.in')}
          {field('Password', 'password', 'password', '••••••••')}
          {field('Confirm Password', 'confirm', 'password', '••••••••')}

          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--fg)' }}>Role</label>
            <select
              value={form.role}
              onChange={set('role')}
              className="w-full px-3 py-2.5 rounded-xl border text-sm outline-none"
              style={{ background: 'var(--muted)', borderColor: 'var(--border)', color: 'var(--fg)' }}
            >
              <option>Fleet Manager</option>
              <option>Operations Manager</option>
              <option>Dispatcher</option>
              <option>Admin</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl font-semibold text-sm mt-2 transition-colors"
            style={{ background: 'var(--primary)', color: '#fff' }}
          >
            {loading ? 'Creating account…' : 'Create Account & Set Up Fleet'}
          </button>
        </form>

        <p className="text-center mt-6 text-sm" style={{ color: 'var(--muted-fg)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 500 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
