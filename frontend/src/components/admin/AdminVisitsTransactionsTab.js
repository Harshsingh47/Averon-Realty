'use client';

import { useState } from 'react';
import { CalendarPlus, IndianRupee } from 'lucide-react';
import {
  createAdminSiteVisit,
  createAdminTransaction,
  updateAdminSiteVisit,
  updateAdminTransaction,
} from '@/lib/api';
import { formatIndianCurrency } from '@/lib/formatters';

const VISIT_STATUSES = ['SCHEDULED', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'RESCHEDULED'];
const TXN_STATUSES = ['NEGOTIATION', 'PENDING_COMPLETION', 'COMPLETED', 'CANCELLED'];

export default function AdminVisitsTransactionsTab({
  mode = 'visits',
  visits,
  transactions,
  buyerLeads,
  sellerLeads,
  properties,
  team,
  agents,
  onReload,
  onNotify,
  onError,
}) {
  const [visitForm, setVisitForm] = useState({
    buyerLeadId: buyerLeads[0]?.id || '',
    propertyId: properties[0]?.id || '',
    scheduledDate: '',
    scheduledTime: '11:00 AM',
    assignedRepId: '',
    notes: '',
  });

  const [txnForm, setTxnForm] = useState({
    propertyId: properties[0]?.id || '',
    buyerLeadId: '',
    sellerLeadId: '',
    transactionAmount: '',
    commissionType: 'PERCENTAGE',
    commissionRate: '2',
    commissionPayer: 'BOTH',
    agreedCommission: '',
    agentProfileId: '',
    status: 'NEGOTIATION',
    notes: '',
  });

  const [editingComm, setEditingComm] = useState(null);

  const handleScheduleVisit = async (e) => {
    e.preventDefault();
    try {
      await createAdminSiteVisit({
        ...visitForm,
        buyerLeadId: visitForm.buyerLeadId || buyerLeads[0]?.id,
        propertyId: visitForm.propertyId || properties[0]?.id,
      });
      onNotify('Site visit scheduled.');
      setVisitForm((p) => ({ ...p, scheduledDate: '', notes: '' }));
      await onReload();
    } catch (err) {
      onError(err.message);
    }
  };

  const handleVisitPatch = async (id, patch) => {
    try {
      await updateAdminSiteVisit(id, patch);
      onNotify('Site visit updated.');
      await onReload();
    } catch (err) {
      onError(err.message);
    }
  };

  const handleCreateTxn = async (e) => {
    e.preventDefault();
    try {
      await createAdminTransaction({
        ...txnForm,
        propertyId: txnForm.propertyId || properties[0]?.id,
      });
      onNotify('Transaction recorded.');
      setTxnForm((p) => ({ ...p, transactionAmount: '', agreedCommission: '', notes: '' }));
      await onReload();
    } catch (err) {
      onError(err.message);
    }
  };

  const handleSaveCommission = async (e) => {
    e.preventDefault();
    if (!editingComm) return;
    try {
      await updateAdminTransaction(editingComm.transactionId, {
        status: editingComm.txnStatus,
        commissionId: editingComm.commissionId,
        agreedAmount: editingComm.agreedAmount,
        amountReceived: editingComm.amountReceived,
        paymentDate: editingComm.paymentDate,
        paymentReference: editingComm.paymentReference,
        adjustmentReason: editingComm.adjustmentReason,
      });
      onNotify('Transaction & commission updated.');
      setEditingComm(null);
      await onReload();
    } catch (err) {
      onError(err.message);
    }
  };

  if (mode === 'visits') {
    return (
      <div className="d-flex flex-column gap-4">
        <form onSubmit={handleScheduleVisit} className="bg-white border border-averon rounded-3 p-4 shadow-sm">
          <h2 className="h5 font-serif text-averon-green mb-3 d-flex align-items-center gap-2">
            <CalendarPlus size={18} className="text-averon-gold-dark" />
            <span>Schedule Property Site Visit</span>
          </h2>
          <div className="row g-3">
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Buyer Lead *</label>
              <select
                className="form-select form-select-sm"
                value={visitForm.buyerLeadId || buyerLeads[0]?.id || ''}
                onChange={(e) => setVisitForm({ ...visitForm, buyerLeadId: e.target.value })}
              >
                {buyerLeads.map((b) => (
                  <option key={b.id} value={b.id}>{b.leadCode} — {b.name}</option>
                ))}
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Property *</label>
              <select
                className="form-select form-select-sm"
                value={visitForm.propertyId || properties[0]?.id || ''}
                onChange={(e) => setVisitForm({ ...visitForm, propertyId: e.target.value })}
              >
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>{p.propertyCode} — {p.city}</option>
                ))}
              </select>
            </div>
            <div className="col-md-2">
              <label className="form-label small fw-semibold">Date *</label>
              <input
                type="date"
                required
                className="form-control form-control-sm"
                value={visitForm.scheduledDate}
                onChange={(e) => setVisitForm({ ...visitForm, scheduledDate: e.target.value })}
              />
            </div>
            <div className="col-md-2">
              <label className="form-label small fw-semibold">Time *</label>
              <input
                type="text"
                required
                className="form-control form-control-sm"
                value={visitForm.scheduledTime}
                onChange={(e) => setVisitForm({ ...visitForm, scheduledTime: e.target.value })}
              />
            </div>
            <div className="col-md-2">
              <label className="form-label small fw-semibold">Representative</label>
              <select
                className="form-select form-select-sm"
                value={visitForm.assignedRepId}
                onChange={(e) => setVisitForm({ ...visitForm, assignedRepId: e.target.value })}
              >
                <option value="">Self (Admin)</option>
                {team.map((u) => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>
            </div>
            <div className="col-md-10">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Visit notes / pickup point..."
                value={visitForm.notes}
                onChange={(e) => setVisitForm({ ...visitForm, notes: e.target.value })}
              />
            </div>
            <div className="col-md-2">
              <button type="submit" className="btn btn-averon-primary btn-sm w-100">Schedule Visit</button>
            </div>
          </div>
        </form>

        <div className="bg-white border border-averon rounded-3 p-4 shadow-sm">
          <div className="table-responsive">
            <table className="table table-sm align-middle mb-0">
              <thead className="small text-averon-muted">
                <tr>
                  <th>Visit ID</th>
                  <th>Date &amp; Time</th>
                  <th>Buyer</th>
                  <th>Property</th>
                  <th>Rep</th>
                  <th>Status</th>
                  <th>Feedback</th>
                </tr>
              </thead>
              <tbody className="small">
                {visits.map((v) => (
                  <tr key={v.id}>
                    <td className="font-monospace">{v.visitCode}</td>
                    <td>{v.scheduledDate} · {v.scheduledTime}</td>
                    <td>{v.buyerName} ({v.buyerPhone})</td>
                    <td>{v.propertyCode} — {v.city}</td>
                    <td>{v.assignedRepName}</td>
                    <td>
                      <select
                        className="form-select form-select-sm"
                        value={v.status}
                        onChange={(e) => handleVisitPatch(v.id, { status: e.target.value })}
                      >
                        {VISIT_STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td>{v.feedback || v.notes || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="d-flex flex-column gap-4">
      <form onSubmit={handleCreateTxn} className="bg-white border border-averon rounded-3 p-4 shadow-sm">
        <h2 className="h5 font-serif text-averon-green mb-3 d-flex align-items-center gap-2">
          <IndianRupee size={18} className="text-averon-gold-dark" />
          <span>Record Property Transaction &amp; Commission</span>
        </h2>
        <div className="row g-3">
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Property *</label>
            <select
              className="form-select form-select-sm"
              value={txnForm.propertyId || properties[0]?.id || ''}
              onChange={(e) => setTxnForm({ ...txnForm, propertyId: e.target.value })}
            >
              {properties.map((p) => (
                <option key={p.id} value={p.id}>{p.propertyCode} — {p.title}</option>
              ))}
            </select>
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Buyer Lead</label>
            <select
              className="form-select form-select-sm"
              value={txnForm.buyerLeadId}
              onChange={(e) => setTxnForm({ ...txnForm, buyerLeadId: e.target.value })}
            >
              <option value="">Direct / Unlinked Buyer</option>
              {buyerLeads.map((b) => (
                <option key={b.id} value={b.id}>{b.leadCode} — {b.name}</option>
              ))}
            </select>
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Seller Lead</label>
            <select
              className="form-select form-select-sm"
              value={txnForm.sellerLeadId}
              onChange={(e) => setTxnForm({ ...txnForm, sellerLeadId: e.target.value })}
            >
              <option value="">Direct / Unlinked Seller</option>
              {sellerLeads.map((s) => (
                <option key={s.id} value={s.id}>{s.sellerCode} — {s.name}</option>
              ))}
            </select>
          </div>

          <div className="col-md-3">
            <label className="form-label small fw-semibold">Transaction Amount (₹) *</label>
            <input
              type="number"
              required
              className="form-control form-control-sm"
              value={txnForm.transactionAmount}
              onChange={(e) => setTxnForm({ ...txnForm, transactionAmount: e.target.value })}
            />
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-semibold">Type</label>
            <select
              className="form-select form-select-sm"
              value={txnForm.commissionType}
              onChange={(e) => setTxnForm({ ...txnForm, commissionType: e.target.value })}
            >
              <option value="PERCENTAGE">Percentage</option>
              <option value="FIXED">Fixed Amount</option>
              <option value="CUSTOM">Custom Agreed</option>
            </select>
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-semibold">Rate (%)</label>
            <input
              type="number"
              step="0.1"
              className="form-control form-control-sm"
              value={txnForm.commissionRate}
              onChange={(e) => setTxnForm({ ...txnForm, commissionRate: e.target.value })}
            />
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-semibold">Agreed (₹ override)</label>
            <input
              type="number"
              className="form-control form-control-sm"
              placeholder="Auto if %"
              value={txnForm.agreedCommission}
              onChange={(e) => setTxnForm({ ...txnForm, agreedCommission: e.target.value })}
            />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold">Payer / Co-Broker</label>
            <div className="d-flex gap-1">
              <select
                className="form-select form-select-sm"
                value={txnForm.commissionPayer}
                onChange={(e) => setTxnForm({ ...txnForm, commissionPayer: e.target.value })}
              >
                <option value="BOTH">Both</option>
                <option value="BUYER">Buyer</option>
                <option value="SELLER">Seller</option>
              </select>
              <select
                className="form-select form-select-sm"
                value={txnForm.agentProfileId}
                onChange={(e) => setTxnForm({ ...txnForm, agentProfileId: e.target.value })}
              >
                <option value="">AVERON Direct</option>
                {agents.map((a) => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="col-12 d-flex justify-content-end">
            <button type="submit" className="btn btn-averon-gold btn-sm px-4">Create Transaction</button>
          </div>
        </div>
      </form>

      {editingComm && (
        <form onSubmit={handleSaveCommission} className="bg-white border border-2 border-success rounded-3 p-4 shadow-sm">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="h5 font-serif text-averon-green mb-0">
              Update Transaction &amp; Commission ({editingComm.transactionCode})
            </h2>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setEditingComm(null)}>
              Cancel
            </button>
          </div>
          <div className="row g-3">
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Transaction Status</label>
              <select
                className="form-select form-select-sm"
                value={editingComm.txnStatus}
                onChange={(e) => setEditingComm({ ...editingComm, txnStatus: e.target.value })}
              >
                {TXN_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Agreed Commission (₹)</label>
              <input
                type="number"
                className="form-control form-control-sm"
                value={editingComm.agreedAmount}
                onChange={(e) => setEditingComm({ ...editingComm, agreedAmount: e.target.value })}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Amount Received (₹)</label>
              <input
                type="number"
                className="form-control form-control-sm"
                value={editingComm.amountReceived}
                onChange={(e) => setEditingComm({ ...editingComm, amountReceived: e.target.value })}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Payment Date</label>
              <input
                type="date"
                className="form-control form-control-sm"
                value={editingComm.paymentDate}
                onChange={(e) => setEditingComm({ ...editingComm, paymentDate: e.target.value })}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Payment Reference / UTR</label>
              <input
                type="text"
                className="form-control form-control-sm"
                value={editingComm.paymentReference}
                onChange={(e) => setEditingComm({ ...editingComm, paymentReference: e.target.value })}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Adjustment Reason (if modified)</label>
              <input
                type="text"
                className="form-control form-control-sm"
                value={editingComm.adjustmentReason}
                onChange={(e) => setEditingComm({ ...editingComm, adjustmentReason: e.target.value })}
              />
            </div>
            <div className="col-12">
              <button type="submit" className="btn btn-averon-primary btn-sm px-4">Save Commission Update</button>
            </div>
          </div>
        </form>
      )}

      <div className="bg-white border border-averon rounded-3 p-4 shadow-sm">
        <div className="table-responsive">
          <table className="table table-sm align-middle mb-0">
            <thead className="small text-averon-muted">
              <tr>
                <th>Txn ID</th>
                <th>Property</th>
                <th>Parties</th>
                <th>Deal Value</th>
                <th>Commission</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody className="small">
              {transactions.map((txn) => {
                const comm = txn.commissions?.[0];
                return (
                  <tr key={txn.id}>
                    <td className="font-monospace">{txn.transactionCode}</td>
                    <td>{txn.propertyCode} — {txn.propertyTitle}</td>
                    <td>
                      <div>Buyer: {txn.buyerName}</div>
                      <div className="text-averon-muted">Seller: {txn.sellerName}</div>
                    </td>
                    <td className="fw-semibold">{formatIndianCurrency(txn.transactionAmount)}</td>
                    <td>
                      <div>Agreed: {formatIndianCurrency(comm?.agreedAmount ?? txn.agreedCommission)}</div>
                      <div className="text-averon-green">
                        Rec: {formatIndianCurrency(comm?.amountReceived ?? 0)} · Out:{' '}
                        {formatIndianCurrency(comm?.outstandingAmount ?? txn.agreedCommission)}
                      </div>
                    </td>
                    <td>
                      <span className="badge bg-dark">{txn.status}</span>
                      {comm && <div className="badge bg-warning text-dark mt-1">{comm.status}</div>}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-averon-outline btn-sm py-0 px-2"
                        onClick={() =>
                          setEditingComm({
                            transactionId: txn.id,
                            transactionCode: txn.transactionCode,
                            txnStatus: txn.status,
                            commissionId: comm?.id || '',
                            agreedAmount: comm?.agreedAmount ?? txn.agreedCommission,
                            amountReceived: comm?.amountReceived ?? 0,
                            paymentDate: comm?.paymentDate || '',
                            paymentReference: comm?.paymentReference || '',
                            adjustmentReason: comm?.adjustmentReason || '',
                          })
                        }
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
