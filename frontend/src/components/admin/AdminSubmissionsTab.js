'use client';

import { useState } from 'react';
import { CheckCircle2, FileText, Lock, XCircle } from 'lucide-react';
import { decideAdminSubmission, getApiBaseUrl, resolveMediaUrl } from '@/lib/api';
import { formatArea, formatIndianCurrency } from '@/lib/formatters';

export default function AdminSubmissionsTab({ submissions, onReload, onNotify, onError }) {
  const [statusFilter, setStatusFilter] = useState('');
  const [activeSub, setActiveSub] = useState(null);
  const [decisionForm, setDecisionForm] = useState({
    adminFeedback: '',
    internalReviewNotes: '',
    publishNow: true,
    isFeatured: false,
  });
  const [processing, setProcessing] = useState(false);

  const filtered = statusFilter
    ? submissions.filter((s) => s.submissionStatus === statusFilter)
    : submissions;

  const openReview = (sub) => {
    setActiveSub(sub);
    setDecisionForm({
      adminFeedback: sub.adminFeedback || '',
      internalReviewNotes: sub.internalReviewNotes || '',
      publishNow: true,
      isFeatured: false,
    });
  };

  const handleDecision = async (decision) => {
    if (!activeSub) return;
    setProcessing(true);
    try {
      await decideAdminSubmission(activeSub.id, {
        decision,
        adminFeedback: decisionForm.adminFeedback,
        internalReviewNotes: decisionForm.internalReviewNotes,
        publishNow: decisionForm.publishNow,
        isFeatured: decisionForm.isFeatured,
      });
      onNotify(`Submission ${activeSub.referenceCode} updated to ${decision}.`);
      setActiveSub(null);
      await onReload();
    } catch (err) {
      onError(err.message);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="d-flex flex-column gap-4">
      <div className="bg-white border border-averon rounded-3 p-3 px-4 shadow-sm d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div className="small text-averon-muted">
          Workflow: <strong>Submitted &rarr; Under Review &rarr; Information Required / Approved / Rejected &rarr; Published</strong>
        </div>
        <select
          className="form-select form-select-sm"
          style={{ width: 220 }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Submission Statuses</option>
          <option value="SUBMITTED">Submitted</option>
          <option value="UNDER_REVIEW">Under Review</option>
          <option value="INFO_REQUIRED">Info Required</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
          <option value="WITHDRAWN">Withdrawn</option>
        </select>
      </div>

      {activeSub && (
        <div className="bg-white border border-2 border-success rounded-3 p-4 shadow-sm">
          <div className="d-flex justify-content-between align-items-start mb-3">
            <div>
              <span className="badge bg-dark font-monospace me-2">{activeSub.referenceCode}</span>
              <span className="badge bg-warning text-dark">{activeSub.submitterType.replace('_', ' ')}</span>
              <h2 className="h4 font-serif text-averon-green mt-2 mb-1">{activeSub.title}</h2>
              <div className="small text-averon-muted">
                Submitter: <strong>{activeSub.submitterName}</strong> · {activeSub.submitterPhone} ·{' '}
                {activeSub.submitterEmail} ({activeSub.preferredContact})
              </div>
            </div>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setActiveSub(null)}>
              Close Review
            </button>
          </div>

          <div className="row g-3 bg-averon-offwhite rounded-2 p-3 mb-3 small">
            <div className="col-md-4"><strong>Category:</strong> {activeSub.categoryName}</div>
            <div className="col-md-4"><strong>Location:</strong> {activeSub.villageLocality}, {activeSub.cityTehsil}, {activeSub.district}</div>
            <div className="col-md-4"><strong>Area / Price:</strong> {formatArea(activeSub.areaValue, activeSub.areaUnit)} · {formatIndianCurrency(activeSub.expectedPrice, !activeSub.expectedPrice)}</div>
            <div className="col-md-6"><strong>Private Address:</strong> {activeSub.privateAddress || 'Not provided'}</div>
            <div className="col-md-6"><strong>Facilities:</strong> {activeSub.roadAccess} ({activeSub.roadWidth || 'N/A'}) · Water: {activeSub.waterAvailability} · Power: {activeSub.electricityAvailability}</div>
            <div className="col-12"><strong>Description:</strong> {activeSub.description || 'None'}</div>
          </div>

          {activeSub.media?.length > 0 && (
            <div className="mb-3">
              <div className="small fw-semibold mb-2">Submitted Media</div>
              <div className="d-flex flex-wrap gap-2">
                {activeSub.media.map((m) =>
                  m.mediaType === 'IMAGE' ? (
                    <img
                      key={m.id}
                      src={resolveMediaUrl(m.url)}
                      alt=""
                      className="rounded border object-fit-cover"
                      style={{ width: 96, height: 68 }}
                    />
                  ) : (
                    <a
                      key={m.id}
                      href={resolveMediaUrl(m.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-sm btn-outline-secondary"
                    >
                      {m.mediaType} Clip
                    </a>
                  )
                )}
              </div>
            </div>
          )}

          {activeSub.documents?.length > 0 && (
            <div className="mb-3">
              <div className="small fw-semibold mb-2 d-flex align-items-center gap-1">
                <Lock size={13} className="text-averon-green" />
                <span>Private Supporting Documents (Admin Access Only)</span>
              </div>
              <div className="d-flex flex-wrap gap-2">
                {activeSub.documents.map((doc) => (
                  <a
                    key={doc.id}
                    href={`${getApiBaseUrl()}/api/uploads/private/${doc.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-sm btn-averon-outline d-inline-flex align-items-center gap-1"
                  >
                    <FileText size={13} />
                    <span>{doc.originalFileName}</span>
                  </a>
                ))}
              </div>
            </div>
          )}

          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Feedback to Submitter (visible on Info Required / Rejected)</label>
              <textarea
                rows={2}
                className="form-control form-control-sm"
                value={decisionForm.adminFeedback}
                onChange={(e) => setDecisionForm({ ...decisionForm, adminFeedback: e.target.value })}
                placeholder="e.g. Please provide road width and clearer boundary details."
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Internal Review Notes (Confidential)</label>
              <textarea
                rows={2}
                className="form-control form-control-sm"
                value={decisionForm.internalReviewNotes}
                onChange={(e) => setDecisionForm({ ...decisionForm, internalReviewNotes: e.target.value })}
                placeholder="Internal due-diligence or brokerage verification remarks"
              />
            </div>
          </div>

          <div className="d-flex flex-wrap align-items-center gap-3 pt-2 border-top border-averon">
            <div className="form-check small">
              <input
                id="sub-pub-now"
                type="checkbox"
                className="form-check-input"
                checked={decisionForm.publishNow}
                onChange={(e) => setDecisionForm({ ...decisionForm, publishNow: e.target.checked })}
              />
              <label htmlFor="sub-pub-now" className="form-check-label">Publish to Website on Approval</label>
            </div>
            <div className="form-check small">
              <input
                id="sub-feat"
                type="checkbox"
                className="form-check-input"
                checked={decisionForm.isFeatured}
                onChange={(e) => setDecisionForm({ ...decisionForm, isFeatured: e.target.checked })}
              />
              <label htmlFor="sub-feat" className="form-check-label">Mark Featured</label>
            </div>

            <div className="d-flex flex-wrap gap-2 ms-auto">
              <button
                type="button"
                disabled={processing}
                className="btn btn-outline-info btn-sm"
                onClick={() => handleDecision('UNDER_REVIEW')}
              >
                Mark Under Review
              </button>
              <button
                type="button"
                disabled={processing}
                className="btn btn-warning btn-sm"
                onClick={() => handleDecision('INFO_REQUIRED')}
              >
                Request Info
              </button>
              <button
                type="button"
                disabled={processing}
                className="btn btn-danger btn-sm d-inline-flex align-items-center gap-1"
                onClick={() => handleDecision('REJECTED')}
              >
                <XCircle size={14} />
                <span>Reject</span>
              </button>
              <button
                type="button"
                disabled={processing}
                className="btn btn-averon-primary btn-sm d-inline-flex align-items-center gap-1"
                onClick={() => handleDecision('APPROVED')}
              >
                <CheckCircle2 size={14} />
                <span>Approve {decisionForm.publishNow ? '& Publish' : ''}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white border border-averon rounded-3 p-4 shadow-sm">
        <div className="table-responsive">
          <table className="table table-sm align-middle mb-0">
            <thead className="small text-averon-muted">
              <tr>
                <th>Reference</th>
                <th>Property &amp; Category</th>
                <th>Submitter</th>
                <th>Expected Price</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody className="small">
              {filtered.map((sub) => (
                <tr key={sub.id}>
                  <td className="font-monospace">{sub.referenceCode}</td>
                  <td>
                    <div className="fw-semibold text-dark">{sub.title}</div>
                    <div className="text-averon-muted">{sub.categoryName} · {sub.cityTehsil}, {sub.district}</div>
                  </td>
                  <td>
                    <div>{sub.submitterName}</div>
                    <div className="text-averon-muted">{sub.submitterPhone}</div>
                  </td>
                  <td>{formatIndianCurrency(sub.expectedPrice, !sub.expectedPrice)}</td>
                  <td>
                    <span className="badge bg-dark">{sub.submissionStatus}</span>
                    {sub.approvedProperty?.propertyCode && (
                      <div className="small text-averon-green mt-1">{sub.approvedProperty.propertyCode}</div>
                    )}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-averon-outline btn-sm py-0 px-2"
                      onClick={() => openReview(sub)}
                    >
                      Review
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
