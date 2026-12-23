'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Briefcase, Loader2, MessageSquarePlus } from 'lucide-react';
import { getDashboardPathForRole, useAuth } from '@/components/AuthProvider';
import {
  addSalesBuyerActivity,
  addSalesSellerActivity,
  fetchSalesWorkspace,
  updateSalesBuyerLead,
  updateSalesSellerLead,
  updateSalesSiteVisit,
} from '@/lib/api';

const LEAD_STATUSES = ['NEW', 'CONTACTED', 'QUALIFIED', 'PROPERTY_SHARED', 'SITE_VISIT', 'NEGOTIATION', 'CLOSED', 'LOST'];
const VISIT_STATUSES = ['SCHEDULED', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'RESCHEDULED'];

export default function SalesExecutiveWorkspacePage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [tab, setTab] = useState('buyers');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [workspace, setWorkspace] = useState({ buyerLeads: [], sellerLeads: [], siteVisits: [] });
  const [activeLead, setActiveLead] = useState(null);
  const [noteForm, setNoteForm] = useState({ activityType: 'NOTE', summary: '', details: '' });

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchSalesWorkspace();
      setWorkspace({
        buyerLeads: data.buyerLeads || [],
        sellerLeads: data.sellerLeads || [],
        siteVisits: data.siteVisits || [],
      });
    } catch (err) {
      setError(err.message || 'Unable to load assigned CRM workspace.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    if (!['SALES_EXECUTIVE', 'ADMIN'].includes(user.role)) {
      router.replace(getDashboardPathForRole(user.role));
      return;
    }
    void (async () => {
      await loadWorkspace();
    })();
  }, [authLoading, user, router, loadWorkspace]);

  const handlePatchBuyer = async (id, patch) => {
    try {
      await updateSalesBuyerLead(id, patch);
      setNotice('Assigned buyer lead updated.');
      await loadWorkspace();
    } catch (err) {
      setError(err.message);
    }
  };

  const handlePatchSeller = async (id, patch) => {
    try {
      await updateSalesSellerLead(id, patch);
      setNotice('Assigned seller lead updated.');
      await loadWorkspace();
    } catch (err) {
      setError(err.message);
    }
  };

  const handlePatchVisit = async (id, patch) => {
    try {
      await updateSalesSiteVisit(id, patch);
      setNotice('Site visit updated.');
      await loadWorkspace();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!activeLead || !noteForm.summary.trim()) return;
    try {
      if (activeLead.type === 'BUYER') await addSalesBuyerActivity(activeLead.item.id, noteForm);
      else await addSalesSellerActivity(activeLead.item.id, noteForm);
      setNoteForm({ activityType: 'NOTE', summary: '', details: '' });
      setActiveLead(null);
      setNotice('Lead note recorded.');
      await loadWorkspace();
    } catch (err) {
      setError(err.message);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="py-5 text-center bg-averon-ivory">
        <Loader2 size={24} className="text-averon-green" />
      </div>
    );
  }

  return (
    <div className="bg-averon-ivory">
      <section className="bg-averon-atelier py-4 border-bottom border-averon-gold">
        <div className="container py-2">
          <span className="averon-eyebrow averon-eyebrow-light d-inline-flex align-items-center gap-1">
            <Briefcase size={13} /> AVERON Sales Executive Workspace
          </span>
          <h1 className="h2 font-serif text-white mb-1">Welcome, {user.name}</h1>
          <p className="small text-light text-opacity-80 mb-0">
            Manage your assigned buyer leads, seller leads, follow-up dates, notes, and scheduled site visits.
          </p>
        </div>
      </section>

      <section className="py-5">
        <div className="container">

        <div className="row g-3 mb-4">
          <div className="col-sm-4">
            <div className="bg-white border border-averon rounded-3 p-3 shadow-sm">
              <div className="small text-averon-muted">Assigned Buyer Leads</div>
              <div className="fs-3 font-serif fw-bold text-averon-green">{workspace.buyerLeads.length}</div>
            </div>
          </div>
          <div className="col-sm-4">
            <div className="bg-white border border-averon rounded-3 p-3 shadow-sm">
              <div className="small text-averon-muted">Assigned Seller Leads</div>
              <div className="fs-3 font-serif fw-bold text-averon-green">{workspace.sellerLeads.length}</div>
            </div>
          </div>
          <div className="col-sm-4">
            <div className="bg-white border border-averon rounded-3 p-3 shadow-sm">
              <div className="small text-averon-muted">Assigned Site Visits</div>
              <div className="fs-3 font-serif fw-bold text-averon-green">{workspace.siteVisits.length}</div>
            </div>
          </div>
        </div>

        <div className="d-flex gap-2 mb-4">
          <button
            type="button"
            className={`btn btn-sm ${tab === 'buyers' ? 'btn-averon-primary' : 'btn-white bg-white border border-averon'}`}
            onClick={() => setTab('buyers')}
          >
            Assigned Buyer Leads ({workspace.buyerLeads.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${tab === 'sellers' ? 'btn-averon-primary' : 'btn-white bg-white border border-averon'}`}
            onClick={() => setTab('sellers')}
          >
            Assigned Seller Leads ({workspace.sellerLeads.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${tab === 'visits' ? 'btn-averon-primary' : 'btn-white bg-white border border-averon'}`}
            onClick={() => setTab('visits')}
          >
            Site Visits ({workspace.siteVisits.length})
          </button>
        </div>

        {error && <div className="alert alert-danger small mb-3">{error}</div>}
        {notice && <div className="alert alert-success small mb-3">{notice}</div>}

        {activeLead && (
          <form onSubmit={handleAddNote} className="bg-white border border-2 border-success rounded-3 p-4 mb-4 shadow-sm">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 className="h5 font-serif text-averon-green mb-0">
                Add Note — {activeLead.item.leadCode || activeLead.item.sellerCode} ({activeLead.item.name})
              </h2>
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setActiveLead(null)}>
                Close
              </button>
            </div>
            <div className="row g-2">
              <div className="col-md-2">
                <select
                  className="form-select form-select-sm"
                  value={noteForm.activityType}
                  onChange={(e) => setNoteForm({ ...noteForm, activityType: e.target.value })}
                >
                  <option value="NOTE">Note</option>
                  <option value="CALL">Call</option>
                  <option value="WHATSAPP">WhatsApp</option>
                </select>
              </div>
              <div className="col-md-4">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Summary *"
                  required
                  value={noteForm.summary}
                  onChange={(e) => setNoteForm({ ...noteForm, summary: e.target.value })}
                />
              </div>
              <div className="col-md-4">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Details"
                  value={noteForm.details}
                  onChange={(e) => setNoteForm({ ...noteForm, details: e.target.value })}
                />
              </div>
              <div className="col-md-2">
                <button type="submit" className="btn btn-averon-primary btn-sm w-100">Save Note</button>
              </div>
            </div>
          </form>
        )}

        {loading ? (
          <div className="bg-white border border-averon rounded-3 p-5 text-center">
            <Loader2 size={24} className="text-averon-green" />
          </div>
        ) : (
          <div className="bg-white border border-averon rounded-3 p-4 shadow-sm">
            {tab === 'buyers' && (
              <div className="table-responsive">
                <table className="table table-sm align-middle mb-0 small">
                  <thead className="text-averon-muted">
                    <tr>
                      <th>ID</th>
                      <th>Buyer</th>
                      <th>Interest</th>
                      <th>Status</th>
                      <th>Follow-Up</th>
                      <th>Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {workspace.buyerLeads.map((l) => (
                      <tr key={l.id}>
                        <td className="font-monospace">{l.leadCode}</td>
                        <td><strong>{l.name}</strong><div>{l.phone}</div></td>
                        <td>{l.interestedPropertyCode || l.preferredLocation || 'General'}</td>
                        <td>
                          <select
                            className="form-select form-select-sm"
                            value={l.status}
                            onChange={(e) => handlePatchBuyer(l.id, { status: e.target.value })}
                          >
                            {LEAD_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </td>
                        <td>
                          <input
                            type="date"
                            className="form-control form-control-sm"
                            value={l.nextFollowUpAt}
                            onChange={(e) => handlePatchBuyer(l.id, { nextFollowUpAt: e.target.value })}
                          />
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-averon-outline btn-sm py-0 px-2 d-inline-flex align-items-center gap-1"
                            onClick={() => setActiveLead({ type: 'BUYER', item: l })}
                          >
                            <MessageSquarePlus size={13} />
                            <span>{l.activities?.length || 0}</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'sellers' && (
              <div className="table-responsive">
                <table className="table table-sm align-middle mb-0 small">
                  <thead className="text-averon-muted">
                    <tr>
                      <th>ID</th>
                      <th>Seller</th>
                      <th>Property Summary</th>
                      <th>Status</th>
                      <th>Follow-Up</th>
                      <th>Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {workspace.sellerLeads.map((l) => (
                      <tr key={l.id}>
                        <td className="font-monospace">{l.sellerCode}</td>
                        <td><strong>{l.name}</strong><div>{l.phone}</div></td>
                        <td>{l.propertySummary}</td>
                        <td>
                          <select
                            className="form-select form-select-sm"
                            value={l.status}
                            onChange={(e) => handlePatchSeller(l.id, { status: e.target.value })}
                          >
                            {LEAD_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </td>
                        <td>
                          <input
                            type="date"
                            className="form-control form-control-sm"
                            value={l.nextFollowUpAt}
                            onChange={(e) => handlePatchSeller(l.id, { nextFollowUpAt: e.target.value })}
                          />
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-averon-outline btn-sm py-0 px-2 d-inline-flex align-items-center gap-1"
                            onClick={() => setActiveLead({ type: 'SELLER', item: l })}
                          >
                            <MessageSquarePlus size={13} />
                            <span>{l.activities?.length || 0}</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'visits' && (
              <div className="table-responsive">
                <table className="table table-sm align-middle mb-0 small">
                  <thead className="text-averon-muted">
                    <tr>
                      <th>Visit ID</th>
                      <th>Date &amp; Time</th>
                      <th>Buyer</th>
                      <th>Property</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {workspace.siteVisits.map((v) => (
                      <tr key={v.id}>
                        <td className="font-monospace">{v.visitCode}</td>
                        <td>{v.scheduledDate} · {v.scheduledTime}</td>
                        <td>{v.buyerName} ({v.buyerPhone})</td>
                        <td>{v.propertyCode} — {v.city}</td>
                        <td>
                          <select
                            className="form-select form-select-sm"
                            value={v.status}
                            onChange={(e) => handlePatchVisit(v.id, { status: e.target.value })}
                          >
                            {VISIT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
        </div>
      </section>
    </div>
  );
}
