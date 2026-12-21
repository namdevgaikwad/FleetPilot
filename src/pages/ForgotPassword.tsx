import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft } from 'lucide-react';
import BrandLogo from '../components/ui/BrandLogo';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ background: 'var(--bg)' }}>
      <div className="w-full max-w-sm">
        <BrandLogo className="w-44 rounded-xl mb-8" />

        {!sent ? (
          <>
            <h1 className="text-2xl font-bold mb-1" style={{ color: 'var(--fg)' }}>Reset your password</h1>
            <p className="text-sm mb-8" style={{ color: 'var(--muted-fg)' }}>Enter your email and we'll send a reset link.</p>
            <div className="relative mb-4">
              <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-fg)' }} />
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full pl-10 pr-3 py-2.5 rounded-xl border text-sm outline-none"
                style={{ background: 'var(--muted)', borderColor: 'var(--border)', color: 'var(--fg)' }}
              />
            </div>
            <button
              onClick={() => setSent(true)}
              className="w-full py-3 rounded-xl font-semibold text-sm"
              style={{ background: 'var(--primary)', color: '#fff' }}
            >Send Reset Link</button>
          </>
        ) : (
          <div className="text-center">
            <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: 'rgba(16,185,129,0.1)' }}>
              <Mail size={28} style={{ color: '#10b981' }} />
            </div>
            <h1 className="text-xl font-bold mb-2" style={{ color: 'var(--fg)' }}>Check your inbox</h1>
            <p className="text-sm mb-6" style={{ color: 'var(--muted-fg)' }}>If {email} is registered, you'll receive a reset link shortly.</p>
          </div>
        )}

        <Link to="/login" className="flex items-center gap-2 mt-6 text-sm" style={{ color: 'var(--muted-fg)' }}>
          <ArrowLeft size={15} /> Back to sign in
        </Link>
      </div>
    </div>
  );
}
