'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Loader2, UserPlus } from 'lucide-react';
import AveronBrand from '@/components/AveronBrand';
import { getDashboardPathForRole, useAuth } from '@/components/AuthProvider';
import { SubtleEntrance } from '@/components/MotionPrimitives';
import { registerUser } from '@/lib/api';

export default function RegisterClient() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [form, setForm] = useState({
    accountType: 'PROPERTY_OWNER',
    name: '',
    phone: '',
    whatsappNumber: '',
    email: '',
    password: '',
    city: '',
    agencyName: '',
    reraNumber: '',
    operatingDistricts: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    setSubmitting(true);
    try {
      const data = await registerUser(form);
      setUser(data.user);
      router.push(getDashboardPathForRole(data.user.role));
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="py-5 bg-averon-ivory">
      <div className="container py-3 py-lg-4">
        <SubtleEntrance className="mx-auto" y={12} delay={0.04}>
          <div
            className="bg-white border border-averon rounded-2 p-4 p-md-5 mx-auto shadow-sm"
            style={{ maxWidth: '620px', borderTop: '2px solid var(--averon-gold)' }}
          >
            <div className="text-center mb-4">
              <div className="mb-3">
                <AveronBrand size="lg" showWordmark={false} />
              </div>
              <div>
                <span className="averon-eyebrow">Partner &amp; Owner Onboarding</span>
              </div>
              <h1 className="h2 font-serif text-averon-green mb-1">Create AVERON Account</h1>
              <p className="small text-averon-muted mb-0">
                Register as a Property Owner or Authorized Broker / Agent
              </p>
            </div>

          {error && <div className="alert alert-danger small py-2 mb-3">{error}</div>}

          <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-12">
              <label htmlFor="reg-type" className="form-label small fw-semibold">
                Account Type *
              </label>
              <select
                id="reg-type"
                className="form-select"
                value={form.accountType}
                onChange={(e) => setForm({ ...form, accountType: e.target.value })}
              >
                <option value="PROPERTY_OWNER">Property Owner</option>
                <option value="AGENT_BROKER">Authorized Agent / Broker</option>
              </select>
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">Full Name *</label>
              <input
                type="text"
                className="form-control"
                placeholder="Full legal name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">Mobile Number *</label>
              <input
                type="tel"
                className="form-control"
                placeholder="+91 98XXX XXXXX"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                required
              />
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">WhatsApp Number</label>
              <input
                type="tel"
                className="form-control"
                placeholder="Same as mobile if omitted"
                value={form.whatsappNumber}
                onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              />
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">City / Base Market</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Solan, Chandigarh"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
            </div>

            <div className="col-12">
              <label className="form-label small fw-semibold">Email Address *</label>
              <input
                type="email"
                className="form-control"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>

            <div className="col-12">
              <label className="form-label small fw-semibold">Password (min 8 chars) *</label>
              <input
                type="password"
                className="form-control"
                placeholder="Create a strong password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
                minLength={8}
              />
            </div>

            {form.accountType === 'AGENT_BROKER' && (
              <>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Agency / Firm Name</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Brokerage / Agency name"
                    value={form.agencyName}
                    onChange={(e) => setForm({ ...form, agencyName: e.target.value })}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">RERA Registration No. (if applicable)</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Optional RERA ID"
                    value={form.reraNumber}
                    onChange={(e) => setForm({ ...form, reraNumber: e.target.value })}
                  />
                </div>
                <div className="col-12">
                  <label className="form-label small fw-semibold">Operating Districts (comma-separated)</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Solan, Shimla, Chandigarh, Mohali"
                    value={form.operatingDistricts}
                    onChange={(e) => setForm({ ...form, operatingDistricts: e.target.value })}
                  />
                </div>
              </>
            )}

            <div className="col-12 pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="btn btn-averon-primary w-100 d-inline-flex align-items-center justify-content-center gap-2"
              >
                {submitting ? <Loader2 size={15} /> : <UserPlus size={15} />}
                <span>{submitting ? 'Creating Account...' : 'Create AVERON Account'}</span>
              </button>
            </div>
          </form>

          <div className="text-center mt-4 pt-3 border-top border-averon small">
            Already registered?{' '}
            <Link href="/login" className="text-averon-green fw-semibold text-decoration-none">
              Sign In
            </Link>
          </div>
          </div>
        </SubtleEntrance>
      </div>
    </section>
  );
}
