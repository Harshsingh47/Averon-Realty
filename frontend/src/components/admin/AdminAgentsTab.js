'use client';

import { useState } from 'react';
import { CheckCircle2, FileCheck2, XCircle } from 'lucide-react';
import { createAdminBrokerAgreement, updateAdminAgent } from '@/lib/api';
import { formatIndianCurrency } from '@/lib/formatters';

export default function AdminAgentsTab({ agents, properties, onReload, onNotify, onError }) {
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [agreementForm, setAgreementForm] = useState({
    agreementType: 'CO_BROKERAGE',
    propertyId: '',
    commissionPercentage: '',
    fixedFee: '',
    commissionTerms: '',
  });

  const handleStatusChange = async (agentId, approvalStatus) => {
    try {
      await updateAdminAgent(agentId, { approvalStatus });
      onNotify(`Agent updated to ${approvalStatus}.`);
      await onReload();
    } catch (err) {
      onError(err.message);
    }
  };

  const handleCreateAgreement = async (e) => {
    e.preventDefault();
    if (!selectedAgent) return;
    try {
      await createAdminBrokerAgreement(selectedAgent.id, agreementForm);
      onNotify(`Recorded collaboration agreement for ${selectedAgent.name}.`);
      setSelectedAgent(null);
      setAgreementForm({
        agreementType: 'CO_BROKERAGE',
        propertyId: '',
        commissionPercentage: '',
        fixedFee: '',
        commissionTerms: '',
      });
      await onReload();
    } catch (err) {
      onError(err.message);
    }
  };

  return (
    <div className="d-flex flex-column gap-4">
      {selectedAgent && (
        <form onSubmit={handleCreateAgreement} className="bg-white border border-2 border-success rounded-3 p-4 shadow-sm">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="h5 font-serif text-averon-green mb-0">
              Record Written Agreement — {selectedAgent.name} ({selectedAgent.agencyName || 'Independent'})
            </h2>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setSelectedAgent(null)}>
              Close
            </button>
          </div>
          <div className="row g-3">
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Agreement Type</label>
              <select
                className="form-select form-select-sm"
                value={agreementForm.agreementType}
                onChange={(e) => setAgreementForm({ ...agreementForm, agreementType: e.target.value })}
              >
                <option value="CO_BROKERAGE">Co-Brokerage</option>
                <option value="REFERRAL">Referral</option>
                <option value="LISTING_MANDATE">Listing Mandate</option>
              </select>
            </div>
            <div className="col-md-5">
              <label className="form-label small fw-semibold">Linked Property (Optional)</label>
              <select
                className="form-select form-select-sm"
                value={agreementForm.propertyId}
                onChange={(e) => setAgreementForm({ ...agreementForm, propertyId: e.target.value })}
              >
                <option value="">General Mandate / All Referrals</option>
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>{p.propertyCode} — {p.title}</option>
                ))}
              </select>
            </div>
            <div className="col-md-2">
              <label className="form-label small fw-semibold">Rate (%)</label>
              <input
                type="number"
                step="0.1"
                className="form-control form-control-sm"
                value={agreementForm.commissionPercentage}
                onChange={(e) => setAgreementForm({ ...agreementForm, commissionPercentage: e.target.value })}
              />
            </div>
            <div className="col-md-2">
              <label className="form-label small fw-semibold">Fixed Fee (₹)</label>
              <input
                type="number"
                className="form-control form-control-sm"
                value={agreementForm.fixedFee}
                onChange={(e) => setAgreementForm({ ...agreementForm, fixedFee: e.target.value })}
              />
            </div>
            <div className="col-12">
              <label className="form-label small fw-semibold">Written Commission Terms *</label>
              <textarea
                rows={2}
                required
                className="form-control form-control-sm"
                placeholder="e.g. 50/50 co-brokerage split upon successful registry and receipt of brokerage."
                value={agreementForm.commissionTerms}
                onChange={(e) => setAgreementForm({ ...agreementForm, commissionTerms: e.target.value })}
              />
            </div>
            <div className="col-12">
              <button type="submit" className="btn btn-averon-primary btn-sm px-4">Save Agreement</button>
            </div>
          </div>
        </form>
      )}

      <div className="bg-white border border-averon rounded-3 p-4 shadow-sm">
        <div className="table-responsive">
          <table className="table table-sm align-middle mb-0">
            <thead className="small text-averon-muted">
              <tr>
                <th>Agent &amp; Agency</th>
                <th>Contact</th>
                <th>RERA / Markets</th>
                <th>Listings / Referral Comm.</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody className="small">
              {agents.map((ag) => (
                <tr key={ag.id}>
                  <td>
                    <div className="fw-semibold text-dark">{ag.name}</div>
                    <div className="text-averon-muted">{ag.agencyName || 'Independent Broker'}</div>
                  </td>
                  <td>
                    <div>{ag.phone}</div>
                    <div className="text-averon-muted">{ag.email}</div>
                  </td>
                  <td>
                    <div>{ag.reraNumber || 'No RERA ID'}</div>
                    <div className="text-averon-muted">{ag.operatingDistricts?.join(', ') || '—'}</div>
                  </td>
                  <td>
                    <div>{ag.propertiesCount} properties · {ag.agreements.length} agreements</div>
                    <div className="text-averon-green fw-semibold">
                      {formatIndianCurrency(ag.referralCommissionTotal)}
                    </div>
                  </td>
                  <td>
                    <span
                      className={`badge ${
                        ag.approvalStatus === 'APPROVED'
                          ? 'bg-success'
                          : ag.approvalStatus === 'REJECTED'
                            ? 'bg-danger'
                            : 'bg-warning text-dark'
                      }`}
                    >
                      {ag.approvalStatus}
                    </span>
                  </td>
                  <td>
                    <div className="d-flex flex-wrap gap-1">
                      <button
                        type="button"
                        className="btn btn-outline-success btn-sm py-0 px-2"
                        onClick={() => handleStatusChange(ag.id, 'APPROVED')}
                        title="Approve Agent"
                      >
                        <CheckCircle2 size={13} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm py-0 px-2"
                        onClick={() => handleStatusChange(ag.id, 'REJECTED')}
                        title="Reject Agent"
                      >
                        <XCircle size={13} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-averon-outline btn-sm py-0 px-2 d-inline-flex align-items-center gap-1"
                        onClick={() => setSelectedAgent(ag)}
                      >
                        <FileCheck2 size={13} />
                        <span>Agreement</span>
                      </button>
                    </div>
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
