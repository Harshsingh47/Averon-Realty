'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Loader2, Lock } from 'lucide-react';
import { getDashboardPathForRole, useAuth } from '@/components/AuthProvider';
import { loginUser } from '@/lib/api';

export default function LoginClient() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await loginUser({ email, password });
      setUser(data.user);
      router.push(getDashboardPathForRole(data.user.role));
    } catch (err) {
      setError(err.message || 'Sign in failed. Please verify your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="py-5 bg-averon-ivory">
      <div className="container py-4">
        <div className="bg-white border border-averon rounded-3 p-4 p-md-5 mx-auto shadow-sm" style={{ maxWidth: '480px' }}>
          <div className="text-center mb-4">
            <img src="/images/averon-mark.svg" alt="AVERON" width={48} height={48} className="mb-3" />
            <span className="averon-eyebrow">AVERON Account Access</span>
            <h1 className="h3 font-serif text-averon-green mb-1">Sign In to AVERON</h1>
            <p className="small text-averon-muted mb-0">
              Property Owners · Authorized Agents · Sales Executives · Admin
            </p>
          </div>

          {error && <div className="alert alert-danger small py-2 mb-3">{error}</div>}

          <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
            <div>
              <label htmlFor="login-email" className="form-label small fw-semibold">
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                className="form-control"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="login-password" className="form-label small fw-semibold">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                className="form-control"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-averon-primary d-inline-flex align-items-center justify-content-center gap-2 mt-1"
            >
              {submitting ? <Loader2 size={15} /> : <Lock size={15} />}
              <span>{submitting ? 'Signing In...' : 'Sign In'}</span>
            </button>
          </form>

          <div className="text-center mt-4 pt-3 border-top border-averon small">
            New property owner or agent?{' '}
            <Link href="/register" className="text-averon-green fw-semibold text-decoration-none">
              Register Account
            </Link>
            <div className="mt-2">
              <Link href="/list-your-property" className="text-averon-gold-dark fw-semibold text-decoration-none">
                Or submit a property directly &rarr;
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
