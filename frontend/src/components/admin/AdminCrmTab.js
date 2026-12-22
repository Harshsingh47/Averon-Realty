'use client';

import { useState } from 'react';
import { Download, MessageSquarePlus, PlusCircle } from 'lucide-react';
import {
  addAdminBuyerActivity,
  addAdminSellerActivity,
  createAdminBuyerLead,
  getApiBaseUrl,
  updateAdminBuyerLead,
  updateAdminSellerLead,
} from '@/lib/api';
import { formatIndianCurrency } from '@/lib/formatters';

const LEAD_STATUSES = ['NEW', 'CONTACTED', 'QUALIFIED', 'PROPERTY_SHARED', 'SITE_VISIT', 'NEGOTIATION', 'CLOSED', 'LOST'];
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'HOT'];

export default function AdminCrmTab({
  mode = 'buyer',
  leads,
  team,
  properties,
  onReload,
  onNotify,
  onError,
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [selectedLead, setSelectedLead] = useState(null);
  const [noteForm, setNoteForm] = useState({ activityType: 'NOTE', summary: '', details: '' });
  const [showNewBuyer, setShowNewBuyer] = useState(false);
  const [newBuyer, setNewBuyer] = useState({
    name: '',
    phone: '',
    email: '',
    source: 'DIRECT',
    preferredLocation: '',
    maxBudget: '',
    purchasePurpose: '',
    purchaseTimeline: '',
    priority: 'MEDIUM',
    interestedPropertyId: '',
  });

  const isBuyer = mode === 'buyer';

  const filtered = leads.filter((l) => {
    if (statusFilter && l.status !== statusFilter) return false;
    if (priorityFilter && l.priority !== priorityFilter) return false;
    if (!search.trim()) return true;
    const kw = search.toLowerCase();
    return (
      (l.leadCode || l.sellerCode || '').toLowerCase().includes(kw) ||
      l.name.toLowerCase().includes(kw) ||
      l.phone.includes(kw) ||
      (l.preferredLocation || l.location || '').toLowerCase().includes(kw)
    );
  });

  const handleLeadPatch = async (leadId, patch) => {
    try {
      if (isBuyer) await updateAdminBuyerLead(leadId, patch);
      else await updateAdminSellerLead(leadId, patch);
      onNotify('CRM lead updated.');
      await onReload();
    } catch (err) {
      onError(err.message);
    }
  };

  const handleAddActivity = async (e) => {
    e.preventDefault();
    if (!selectedLead || !noteForm.summary.trim()) return;
    try {
      if (isBuyer) await addAdminBuyerActivity(selectedLead.id, noteForm);
      else await addAdminSellerActivity(selectedLead.id, noteForm);
      setNoteForm({ activityType: 'NOTE', summary: '', details: '' });
      onNotify('Activity logged.');
      await onReload();
      setSelectedLead(null);
    } catch (err) {
      onError(err.message);
    }
  };

  const handleCreateBuyer = async (e) => {
    e.preventDefault();
    try {
      await createAdminBuyerLead(newBuyer);
      setShowNewBuyer(false);
      setNewBuyer({
        name: '',
        phone: '',
        email: '',
        source: 'DIRECT',
        preferredLocation: '',
        maxBudget: '',
        purchasePurpose: '',
        purchaseTimeline: '',
        priority: 'MEDIUM',
        interestedPropertyId: '',
      });
      onNotify('Buyer lead created.');
      await onReload();
    } catch (err) {
      onError(err.message);
    }
  };

  const exportUrl = `${getApiBaseUrl()}/api/admin/crm/${isBuyer ? 'buyers' : 'sellers'}/export`;

  return (
    <div className="d-flex flex-column gap-4">
      <div className="bg-white border border-averon rounded-3 p-3 px-4 shadow-sm d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div className="d-flex flex-wrap gap-2">
          <input
            type="text"
            className="form-control form-control-sm"
            style={{ width: 220 }}
            placeholder="Search ID, name, phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="form-select form-select-sm"
            style={{ width: 160 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            {LEAD_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select
            className="form-select form-select-sm"
            style={{ width: 140 }}
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="">All Priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>

        <div className="d-flex gap-2">
          <a href={exportUrl} className="btn btn-averon-outline btn-sm d-inline-flex align-items-center gap-1">
            <Download size={14} />
            <span>Export CSV</span>
          </a>
          {isBuyer && (
            <button
              type="button"
              className="btn btn-averon-primary btn-sm d-inline-flex align-items-center gap-1"
              onClick={() => setShowNewBuyer((v) => !v)}
            >
              <PlusCircle size={14} />
              <span>Add Buyer Lead</span>
            </button>
          )}
        </div>
      </div>

      {isBuyer && showNewBuyer && (
        <form onSubmit={handleCreateBuyer} className="bg-white border border-averon rounded-3 p-4 shadow-sm">
          <h2 className="h5 font-serif text-averon-green mb-3">Record New Buyer Lead</h2>
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Full Name *</label>
              <input
                type="text"
                className="form-control form-control-sm"
                required
                value={newBuyer.name}
                onChange={(e) => setNewBuyer({ ...newBuyer, name: e.target.value })}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Phone *</label>
              <input
                type="tel"
                className="form-control form-control-sm"
                required
                value={newBuyer.phone}
                onChange={(e) => setNewBuyer({ ...newBuyer, phone: e.target.value })}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Email</label>
              <input
                type="email"
                className="form-control form-control-sm"
                value={newBuyer.email}
                onChange={(e) => setNewBuyer({ ...newBuyer, email: e.target.value })}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Preferred Location</label>
              <input
                type="text"
                className="form-control form-control-sm"
                value={newBuyer.preferredLocation}
                onChange={(e) => setNewBuyer({ ...newBuyer, preferredLocation: e.target.value })}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Interested Property</label>
              <select
                className="form-select form-select-sm"
                value={newBuyer.interestedPropertyId}
                onChange={(e) => setNewBuyer({ ...newBuyer, interestedPropertyId: e.target.value })}
              >
                <option value="">General Requirement</option>
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>{p.propertyCode} — {p.title}</option>
                ))}
              </select>
            </div>
            <div className="col-md-2">
              <label className="form-label small fw-semibold">Max Budget (₹)</label>
              <input
                type="number"
                className="form-control form-control-sm"
                value={newBuyer.maxBudget}
                onChange={(e) => setNewBuyer({ ...newBuyer, maxBudget: e.target.value })}
              />
            </div>
            <div className="col-md-2">
              <label className="form-label small fw-semibold">Priority</label>
              <select
                className="form-select form-select-sm"
                value={newBuyer.priority}
                onChange={(e) => setNewBuyer({ ...newBuyer, priority: e.target.value })}
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div className="col-12">
              <button type="submit" className="btn btn-averon-gold btn-sm px-4">Create Lead</button>
            </div>
          </div>
        </form>
      )}

      {selectedLead && (
        <div className="bg-white border border-2 border-success rounded-3 p-4 shadow-sm">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="h5 font-serif text-averon-green mb-0">
              Activity Timeline — {selectedLead.leadCode || selectedLead.sellerCode} ({selectedLead.name})
            </h2>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setSelectedLead(null)}>
              Close
            </button>
          </div>

          <form onSubmit={handleAddActivity} className="row g-2 mb-4 pb-3 border-bottom border-averon">
            <div className="col-md-2">
              <select
                className="form-select form-select-sm"
                value={noteForm.activityType}
                onChange={(e) => setNoteForm({ ...noteForm, activityType: e.target.value })}
              >
                <option value="NOTE">Note</option>
                <option value="CALL">Call Record</option>
                <option value="WHATSAPP">WhatsApp Note</option>
                <option value="PROPERTY_SHARED">Property Shared</option>
                <option value="EMAIL">Email</option>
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
                placeholder="Detailed call/WhatsApp notes..."
                value={noteForm.details}
                onChange={(e) => setNoteForm({ ...noteForm, details: e.target.value })}
              />
            </div>
            <div className="col-md-2">
              <button type="submit" className="btn btn-averon-primary btn-sm w-100">Add Note</button>
            </div>
          </form>

          <div className="d-flex flex-column gap-2 small">
            {selectedLead.activities?.map((act) => (
              <div key={act.id} className="p-2 px-3 bg-averon-offwhite rounded-2 border border-averon">
                <div className="d-flex justify-content-between">
                  <strong>[{act.activityType}] {act.summary}</strong>
                  <span className="text-averon-muted">{act.actorName} · {act.createdAt.slice(0, 10)}</span>
                </div>
                {act.details && <div className="text-averon-muted mt-1">{act.details}</div>}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white border border-averon rounded-3 p-4 shadow-sm">
        <div className="table-responsive">
          <table className="table table-sm align-middle mb-0">
            <thead className="small text-averon-muted">
              <tr>
                <th>Code</th>
                <th>Contact</th>
                <th>{isBuyer ? 'Interest / Location' : 'Property / Price'}</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Assigned To</th>
                <th>Follow-Up</th>
                <th>Timeline</th>
              </tr>
            </thead>
            <tbody className="small">
              {filtered.map((lead) => (
                <tr key={lead.id}>
                  <td className="font-monospace">
                    {lead.leadCode || lead.sellerCode}
                    {(lead.linkedSellerLeads?.length > 0 || lead.linkedBuyerLeads?.length > 0) && (
                      <div className="badge bg-warning text-dark mt-1">
                        {isBuyer ? 'Also Seller' : 'Also Buyer'}
                      </div>
                    )}
                  </td>
                  <td>
                    <div className="fw-semibold text-dark">{lead.name}</div>
                    <div className="text-averon-muted">{lead.phone}</div>
                  </td>
                  <td>
                    {isBuyer ? (
                      <>
                        <div>{lead.interestedPropertyCode || lead.preferredCategoryName || 'General'}</div>
                        <div className="text-averon-muted">{lead.preferredLocation}</div>
                      </>
                    ) : (
                      <>
                        <div>{lead.propertySummary}</div>
                        <div className="text-averon-muted">
                          {lead.location} · {formatIndianCurrency(lead.expectedPrice, !lead.expectedPrice)}
                        </div>
                      </>
                    )}
                  </td>
                  <td>
                    <select
                      className="form-select form-select-sm"
                      value={lead.priority}
                      onChange={(e) => handleLeadPatch(lead.id, { priority: e.target.value })}
                    >
                      {PRIORITIES.map((p) => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <select
                      className="form-select form-select-sm"
                      value={lead.status}
                      onChange={(e) => handleLeadPatch(lead.id, { status: e.target.value })}
                    >
                      {LEAD_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <select
                      className="form-select form-select-sm"
                      value={lead.assignedToId}
                      onChange={(e) => handleLeadPatch(lead.id, { assignedToId: e.target.value })}
                    >
                      <option value="">Unassigned</option>
                      {team.map((u) => (
                        <option key={u.id} value={u.id}>{u.name}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <input
                      type="date"
                      className="form-control form-control-sm"
                      value={lead.nextFollowUpAt}
                      onChange={(e) => handleLeadPatch(lead.id, { nextFollowUpAt: e.target.value })}
                    />
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-averon-outline btn-sm py-0 px-2 d-inline-flex align-items-center gap-1"
                      onClick={() => setSelectedLead(lead)}
                    >
                      <MessageSquarePlus size={13} />
                      <span>{lead.activities?.length || 0}</span>
                    </button>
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
