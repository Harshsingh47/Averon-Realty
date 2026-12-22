'use client';

import { useState } from 'react';
import { BellRing, RefreshCw, Trash2, UserPlus } from 'lucide-react';
import {
  createSalesExecutive,
  retryAdminNotification,
  triggerAdminFollowUpReminders,
  updateAdminContent,
} from '@/lib/api';

export default function AdminSettingsAuditTab({
  mode = 'content',
  contentItems,
  enquiries,
  team,
  auditLogs,
  notifications = [],
  onReload,
  onNotify,
  onError,
}) {
  const whatsappRow = contentItems.find((c) => c.contentKey === 'whatsapp_settings');
  const testimonialsRow = contentItems.find((c) => c.contentKey === 'testimonials');

  const [waForm, setWaForm] = useState({
    whatsappNumber: whatsappRow?.dataJson?.whatsappNumber || '919800000000',
    officialEmail: whatsappRow?.dataJson?.officialEmail || 'consult@averon.in',
  });

  const [newTestimonial, setNewTestimonial] = useState({
    clientName: '',
    market: '',
    quote: '',
  });

  const [salesForm, setSalesForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
  });

  const handleSaveWhatsApp = async (e) => {
    e.preventDefault();
    try {
      await updateAdminContent('whatsapp_settings', {
        contentType: 'SETTINGS',
        title: 'Official AVERON WhatsApp Desk',
        dataJson: waForm,
        isPublished: true,
      });
      onNotify('Official WhatsApp & Email settings saved.');
      await onReload();
    } catch (err) {
      onError(err.message);
    }
  };

  const currentTestimonials = Array.isArray(testimonialsRow?.dataJson?.items) ? testimonialsRow.dataJson.items : [];

  const handleAddTestimonial = async (e) => {
    e.preventDefault();
    if (!newTestimonial.clientName.trim() || !newTestimonial.quote.trim()) return;
    try {
      const next = [
        ...currentTestimonials,
        {
          id: `t-${globalThis.crypto?.randomUUID?.() || currentTestimonials.length + 1}`,
          clientName: newTestimonial.clientName.trim(),
          market: newTestimonial.market.trim() || 'Himachal Pradesh',
          quote: newTestimonial.quote.trim(),
        },
      ];
      await updateAdminContent('testimonials', {
        contentType: 'TESTIMONIALS',
        title: 'Verified Client Testimonials',
        dataJson: { items: next },
        isPublished: true,
      });
      setNewTestimonial({ clientName: '', market: '', quote: '' });
      onNotify('Genuine customer testimonial published.');
      await onReload();
    } catch (err) {
      onError(err.message);
    }
  };

  const handleRemoveTestimonial = async (id) => {
    try {
      const next = currentTestimonials.filter((t) => t.id !== id);
      await updateAdminContent('testimonials', {
        contentType: 'TESTIMONIALS',
        title: 'Verified Client Testimonials',
        dataJson: { items: next },
        isPublished: true,
      });
      onNotify('Testimonial removed.');
      await onReload();
    } catch (err) {
      onError(err.message);
    }
  };

  const handleCreateSalesExec = async (e) => {
    e.preventDefault();
    try {
      await createSalesExecutive(salesForm);
      setSalesForm({ name: '', email: '', phone: '', password: '' });
      onNotify('Sales Executive account created.');
      await onReload();
    } catch (err) {
      onError(err.message);
    }
  };

  const handleRunReminders = async () => {
    try {
      const res = await triggerAdminFollowUpReminders();
      onNotify(`Processed ${res.totalProcessed} follow-up reminder(s) (${res.dueBuyers} buyer, ${res.dueSellers} seller).`);
      await onReload();
    } catch (err) {
      onError(err.message);
    }
  };

  const handleRetryNotification = async (id) => {
    try {
      const res = await retryAdminNotification(id);
      onNotify(`Notification status: ${res.deliveryStatus}`);
      await onReload();
    } catch (err) {
      onError(err.message);
    }
  };

  if (mode === 'notifications') {
    return (
      <div className="d-flex flex-column gap-4">
        <div className="bg-white border border-averon rounded-3 p-4 shadow-sm d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <h2 className="h5 font-serif text-averon-green mb-1 d-flex align-items-center gap-2">
              <BellRing size={18} className="text-averon-gold-dark" />
              <span>Email &amp; WhatsApp Notification Dispatch Log</span>
            </h2>
            <p className="small text-averon-muted mb-0">
              WhatsApp messages only mark <code>PROVIDER_CONFIRMED</code> when Meta&apos;s webhook confirms delivery.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-averon-primary btn-sm"
            onClick={handleRunReminders}
          >
            Run Due CRM Follow-Up Reminders
          </button>
        </div>

        <div className="bg-white border border-averon rounded-3 p-4 shadow-sm">
          <div className="table-responsive">
            <table className="table table-sm align-middle mb-0 small">
              <thead className="text-averon-muted">
                <tr>
                  <th>Channel</th>
                  <th>Template</th>
                  <th>Recipient</th>
                  <th>Status</th>
                  <th>Timestamp</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {notifications.map((n) => (
                  <tr key={n.id}>
                    <td><span className="badge bg-dark">{n.channel}</span></td>
                    <td className="font-monospace">{n.templateKey}</td>
                    <td>{n.recipientEmail || n.recipientPhone || '—'}</td>
                    <td>
                      <span
                        className={`badge ${
                          n.deliveryStatus === 'PROVIDER_CONFIRMED' || n.deliveryStatus === 'SENT'
                            ? 'bg-success'
                            : n.deliveryStatus === 'FAILED'
                              ? 'bg-danger'
                              : 'bg-warning text-dark'
                        }`}
                      >
                        {n.deliveryStatus}
                      </span>
                      {n.errorMessage && <div className="text-danger small mt-1">{n.errorMessage}</div>}
                    </td>
                    <td>{n.createdAt.replace('T', ' ').slice(0, 19)}</td>
                    <td>
                      {n.channel === 'EMAIL' && (n.deliveryStatus === 'QUEUED' || n.deliveryStatus === 'FAILED') && (
                        <button
                          type="button"
                          className="btn btn-averon-outline btn-sm py-0 px-2 d-inline-flex align-items-center gap-1"
                          onClick={() => handleRetryNotification(n.id)}
                        >
                          <RefreshCw size={12} />
                          <span>Retry</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'content') {
    return (
      <div className="d-flex flex-column gap-4">
        <div className="row g-4">
          <div className="col-lg-5">
            <form onSubmit={handleSaveWhatsApp} className="bg-white border border-averon rounded-3 p-4 shadow-sm h-100">
              <h2 className="h5 font-serif text-averon-green mb-3">WhatsApp &amp; Contact Settings</h2>
              <div className="d-flex flex-column gap-3">
                <div>
                  <label className="form-label small fw-semibold">Official AVERON WhatsApp Number</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={waForm.whatsappNumber}
                    onChange={(e) => setWaForm({ ...waForm, whatsappNumber: e.target.value })}
                  />
                </div>
                <div>
                  <label className="form-label small fw-semibold">Official Advisory Email</label>
                  <input
                    type="email"
                    className="form-control form-control-sm"
                    value={waForm.officialEmail}
                    onChange={(e) => setWaForm({ ...waForm, officialEmail: e.target.value })}
                  />
                </div>
                <button type="submit" className="btn btn-averon-primary btn-sm">
                  Save Configuration
                </button>
              </div>
            </form>
          </div>

          <div className="col-lg-7">
            <div className="bg-white border border-averon rounded-3 p-4 shadow-sm h-100">
              <h2 className="h5 font-serif text-averon-green mb-3">Genuine Client Testimonials CMS</h2>
              <form onSubmit={handleAddTestimonial} className="row g-2 mb-3 pb-3 border-bottom border-averon">
                <div className="col-md-5">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Client Name *"
                    required
                    value={newTestimonial.clientName}
                    onChange={(e) => setNewTestimonial({ ...newTestimonial, clientName: e.target.value })}
                  />
                </div>
                <div className="col-md-4">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Market (e.g. Solan, Kasauli)"
                    value={newTestimonial.market}
                    onChange={(e) => setNewTestimonial({ ...newTestimonial, market: e.target.value })}
                  />
                </div>
                <div className="col-md-3">
                  <button type="submit" className="btn btn-averon-gold btn-sm w-100">Publish Quote</button>
                </div>
                <div className="col-12">
                  <textarea
                    rows={2}
                    className="form-control form-control-sm"
                    placeholder="Verified client quote *"
                    required
                    value={newTestimonial.quote}
                    onChange={(e) => setNewTestimonial({ ...newTestimonial, quote: e.target.value })}
                  />
                </div>
              </form>

              {currentTestimonials.length === 0 ? (
                <p className="small text-averon-muted mb-0">No testimonials added yet.</p>
              ) : (
                <div className="d-flex flex-column gap-2">
                  {currentTestimonials.map((t) => (
                    <div key={t.id} className="p-2 px-3 bg-averon-offwhite rounded-2 d-flex justify-content-between align-items-start gap-2 small">
                      <div>
                        <strong>{t.clientName}</strong> ({t.market}): &ldquo;{t.quote}&rdquo;
                      </div>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger py-0 px-2"
                        onClick={() => handleRemoveTestimonial(t.id)}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Contact Enquiries Table */}
        <div className="bg-white border border-averon rounded-3 p-4 shadow-sm">
          <h2 className="h5 font-serif text-averon-green mb-3">General Contact Page Enquiries</h2>
          {enquiries.length === 0 ? (
            <p className="small text-averon-muted mb-0">No contact page enquiries recorded.</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-sm align-middle mb-0">
                <thead className="small text-averon-muted">
                  <tr>
                    <th>Name</th>
                    <th>Phone / Email</th>
                    <th>Interest / Market</th>
                    <th>Message</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody className="small">
                  {enquiries.map((enq) => (
                    <tr key={enq.id}>
                      <td className="fw-semibold">{enq.name}</td>
                      <td>{enq.phone}<div className="text-averon-muted">{enq.email || '—'}</div></td>
                      <td>{enq.interest}<div className="text-averon-muted">{enq.location || '—'}</div></td>
                      <td>{enq.message}</td>
                      <td>{String(enq.createdAt).slice(0, 10)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="d-flex flex-column gap-4">
      {/* Team Management */}
      <div className="bg-white border border-averon rounded-3 p-4 shadow-sm">
        <h2 className="h5 font-serif text-averon-green mb-3 d-flex align-items-center gap-2">
          <UserPlus size={18} className="text-averon-gold-dark" />
          <span>Sales Executives &amp; Internal Team</span>
        </h2>

        <form onSubmit={handleCreateSalesExec} className="row g-2 mb-4 pb-3 border-bottom border-averon">
          <div className="col-md-3">
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Sales Executive Name *"
              required
              value={salesForm.name}
              onChange={(e) => setSalesForm({ ...salesForm, name: e.target.value })}
            />
          </div>
          <div className="col-md-3">
            <input
              type="email"
              className="form-control form-control-sm"
              placeholder="Email *"
              required
              value={salesForm.email}
              onChange={(e) => setSalesForm({ ...salesForm, email: e.target.value })}
            />
          </div>
          <div className="col-md-2">
            <input
              type="tel"
              className="form-control form-control-sm"
              placeholder="Phone *"
              required
              value={salesForm.phone}
              onChange={(e) => setSalesForm({ ...salesForm, phone: e.target.value })}
            />
          </div>
          <div className="col-md-2">
            <input
              type="password"
              className="form-control form-control-sm"
              placeholder="Password (min 8) *"
              required
              minLength={8}
              value={salesForm.password}
              onChange={(e) => setSalesForm({ ...salesForm, password: e.target.value })}
            />
          </div>
          <div className="col-md-2">
            <button type="submit" className="btn btn-averon-primary btn-sm w-100">Add Sales Rep</button>
          </div>
        </form>

        <div className="d-flex flex-wrap gap-2">
          {team.map((member) => (
            <div key={member.id} className="border border-averon rounded-2 px-3 py-2 small bg-averon-offwhite">
              <strong>{member.name}</strong> · <span className="badge bg-dark">{member.role}</span> · {member.email}
            </div>
          ))}
        </div>
      </div>

      {/* Audit Logs */}
      <div className="bg-white border border-averon rounded-3 p-4 shadow-sm">
        <h2 className="h5 font-serif text-averon-green mb-3">System Audit Logs (Read-Only)</h2>
        <div className="table-responsive">
          <table className="table table-sm align-middle mb-0">
            <thead className="small text-averon-muted">
              <tr>
                <th>Timestamp</th>
                <th>Actor</th>
                <th>Action</th>
                <th>Entity</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody className="small">
              {auditLogs.map((log) => (
                <tr key={log.id}>
                  <td className="text-nowrap">{log.createdAt.replace('T', ' ').slice(0, 19)}</td>
                  <td>{log.actorName} <span className="text-averon-muted">({log.actorRole})</span></td>
                  <td className="font-monospace">{log.action}</td>
                  <td>{log.entityType}</td>
                  <td className="text-averon-muted font-monospace" style={{ fontSize: '0.75rem' }}>
                    {log.metadataJson ? JSON.stringify(log.metadataJson) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
