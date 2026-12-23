'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Loader2, Lock, ShieldCheck } from 'lucide-react';
import AveronBrand from '@/components/AveronBrand';
import { getDashboardPathForRole, useAuth } from '@/components/AuthProvider';
import { SubtleEntrance } from '@/components/MotionPrimitives';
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
      <div className="container py-3 py-lg-4">
        <SubtleEntrance className="mx-auto" y={12} delay={0.04}>
          <div className="row g-0 border border-averon rounded-2 overflow-hidden bg-white shadow-sm mx-auto" style={{ maxWidth: '940px' }}>
            <div className="col-lg-5 bg-averon-atelier p-4 p-md-5 d-flex flex-column justify-content-between text-light">
              <div>
                <div className="mb-4">
                  <AveronBrand variant="light" size="lg" />
                </div>
                <span className="averon-eyebrow averon-eyebrow-light">Consultancy Portal Access</span>
                <h1 className="h2 font-serif text-white mb-3">
                  Confidential Property &amp; Mandate Management
                </h1>
                <p className="small text-light text-opacity-80 mb-4">
                  Access your dedicated AVERON portal to submit properties, monitor administrative verification stages,
                  or coordinate assigned transactions.
                </p>
              </div>

              <ul className="list-unstyled small text-light text-opacity-85 d-flex flex-column gap-2 mb-0 pt-3 border-top border-light border-opacity-15">
                <li className="d-flex gap-2 align-items-center">
                  <CheckCircle2 size={14} className="text-averon-gold flex-shrink-0" />
                  <span>Property Owners &amp; Authorized Brokers</span>
                </li>
                <li className="d-flex gap-2 align-items-center">
                  <CheckCircle2 size={14} className="text-averon-gold flex-shrink-0" />
                  <span>AVERON Sales Executives &amp; Administrators</span>
                </li>
                <li className="d-flex gap-2 align-items-center">
                  <ShieldCheck size={14} className="text-averon-gold flex-shrink-0" />
                  <span>Role-Scoped Private Session Security</span>
                </li>
              </ul>
            </div>

            <div className="col-lg-7 p-4 p-md-5" style={{ borderTop: '2px solid var(--averon-gold)' }}>
              <div className="mb-4">
                <span className="averon-eyebrow">AVERON Account Access</span>
                <h2 className="h3 font-serif text-averon-green mb-1">Sign In to Your Account</h2>
                <p className="small text-averon-muted mb-0">
                  Enter your registered email and password below.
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
                  className="btn btn-averon-primary d-inline-flex align-items-center justify-content-center gap-2 mt-2"
                >
                  {submitting ? <Loader2 size={15} /> : <Lock size={15} />}
                  <span>{submitting ? 'Signing In...' : 'Sign In'}</span>
                </button>
              </form>

              <div className="mt-4 pt-3 border-top border-averon small d-flex flex-column gap-2">
                <div>
                  New property owner or authorized agent?{' '}
                  <Link href="/register" className="text-averon-green fw-semibold text-decoration-none">
                    Register Account
                  </Link>
                </div>
                <div>
                  <Link href="/list-your-property" className="text-averon-gold-dark fw-semibold text-decoration-none">
                    Or submit a property directly without registering &rarr;
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </SubtleEntrance>
      </div>
    </section>
  );
}
