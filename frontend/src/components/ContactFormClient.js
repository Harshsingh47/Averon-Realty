'use client';

import { useState } from 'react';
import { CheckCircle2, Loader2, Mail, MapPin, MessageCircle, PhoneCall, Send } from 'lucide-react';
import { postContactEnquiry } from '@/lib/api';
import { SITE_CONFIG, buildWhatsAppUrl } from '@/lib/config';

export default function ContactFormClient() {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    interest: 'Buying a Property',
    location: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const whatsappHref = buildWhatsAppUrl({
    customMessage: form.message || 'Hello AVERON Property Consultants, I would like to get in touch.',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim() || !form.phone.trim() || !form.message.trim()) {
      setError('Please enter your name, phone number, and message.');
      return;
    }

    setSubmitting(true);
    try {
      await postContactEnquiry({ ...form, sourcePage: '/contact' });
      setSent(true);
    } catch (err) {
      setError(err.message || 'Unable to submit contact request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-averon-ivory">
      <section className="bg-averon-atelier py-5 border-bottom border-averon-gold">
        <div className="container py-2">
          <span className="averon-eyebrow averon-eyebrow-light">Direct Consultancy Desk</span>
          <h1 className="averon-section-title text-white mb-2">Contact AVERON Property Consultants</h1>
          <div className="averon-divider mb-3" />
          <p className="text-light text-opacity-85 mb-0" style={{ maxWidth: '680px' }}>
            Reach out to discuss property acquisitions, schedule site inspections, or coordinate a confidential listing
            submission across Himachal Pradesh and Chandigarh Tricity.
          </p>
        </div>
      </section>

      <section className="py-5">
        <div className="container py-2">
          <div className="row g-4">
            <div className="col-lg-5">
              <div className="bg-averon-atelier text-light rounded-3 p-4 p-md-5 h-100 border border-averon-gold shadow-sm">
              <h2 className="h4 font-serif text-white mb-3">Advisory Channels</h2>
              <p className="small text-light text-opacity-80 mb-4">
                AVERON serves as the central contact desk for all listed mandates and buyer requirements.
              </p>

              <div className="d-flex flex-column gap-3 mb-4">
                <div className="d-flex align-items-start gap-3">
                  <Mail size={18} className="text-averon-gold mt-1 flex-shrink-0" />
                  <div>
                    <div className="small text-light text-opacity-70">Official Email</div>
                    <a href={`mailto:${SITE_CONFIG.officialEmail}`} className="text-white text-decoration-none fw-medium">
                      {SITE_CONFIG.officialEmail}
                    </a>
                  </div>
                </div>

                <div className="d-flex align-items-start gap-3">
                  <PhoneCall size={18} className="text-averon-gold mt-1 flex-shrink-0" />
                  <div>
                    <div className="small text-light text-opacity-70">Advisory Line</div>
                    <div className="fw-medium">{SITE_CONFIG.officePhoneDisplay}</div>
                  </div>
                </div>

                <div className="d-flex align-items-start gap-3">
                  <MapPin size={18} className="text-averon-gold mt-1 flex-shrink-0" />
                  <div>
                    <div className="small text-light text-opacity-70">Operating Markets</div>
                    <div className="fw-medium">{SITE_CONFIG.markets.join(' · ')}</div>
                  </div>
                </div>
              </div>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-averon-gold w-100 d-inline-flex align-items-center justify-content-center gap-2"
              >
                <MessageCircle size={17} />
                <span>Message AVERON on WhatsApp</span>
              </a>
            </div>
          </div>

          <div className="col-lg-7">
            <div className="bg-white border border-averon rounded-3 p-4 p-md-5 shadow-sm h-100">
              {sent ? (
                <div className="py-4 text-center">
                  <CheckCircle2 size={42} className="text-averon-green mb-3" />
                  <h2 className="h4 font-serif text-averon-green mb-2">Enquiry Recorded</h2>
                  <p className="small text-averon-muted mb-4">
                    Thank you, {form.name}. An AVERON advisor will respond to your enquiry regarding{' '}
                    <strong>{form.interest}</strong>.
                  </p>
                  <button
                    type="button"
                    className="btn btn-averon-outline btn-sm"
                    onClick={() => {
                      setSent(false);
                      setForm({
                        name: '',
                        phone: '',
                        email: '',
                        interest: 'Buying a Property',
                        location: '',
                        message: '',
                      });
                    }}
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="row g-3">
                  <div className="col-12">
                    <h2 className="h4 font-serif text-averon-green mb-1">Send an Enquiry</h2>
                    <p className="small text-averon-muted mb-2">
                      Share your requirement and our team will connect with you promptly.
                    </p>
                  </div>

                  {error && (
                    <div className="col-12">
                      <div className="alert alert-danger small py-2 mb-0">{error}</div>
                    </div>
                  )}

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Full Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Your name"
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Phone / WhatsApp *</label>
                    <input
                      type="tel"
                      className="form-control"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+91 98XXX XXXXX"
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Email</label>
                    <input
                      type="email"
                      className="form-control"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="you@example.com"
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Enquiry Type</label>
                    <select
                      className="form-select"
                      value={form.interest}
                      onChange={(e) => setForm({ ...form, interest: e.target.value })}
                    >
                      <option value="Buying a Property">Buying a Property</option>
                      <option value="Selling / Listing a Property">Selling / Listing a Property</option>
                      <option value="Agent / Broker Collaboration">Agent / Broker Collaboration</option>
                      <option value="General Advisory">General Advisory</option>
                    </select>
                  </div>

                  <div className="col-12">
                    <label className="form-label small fw-semibold">Preferred Market / Location</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                      placeholder="Solan, Kasauli, Shimla, Chandigarh, Mohali, Panchkula..."
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label small fw-semibold">Message *</label>
                    <textarea
                      rows={4}
                      className="form-control"
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Describe the property requirement, budget range, or sale mandate..."
                      required
                    />
                  </div>

                  <div className="col-12 pt-1">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn btn-averon-primary d-inline-flex align-items-center gap-2 px-4"
                    >
                      {submitting ? <Loader2 size={15} /> : <Send size={15} />}
                      <span>{submitting ? 'Submitting...' : 'Submit Contact Request'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
      </section>
    </div>
  );
}
