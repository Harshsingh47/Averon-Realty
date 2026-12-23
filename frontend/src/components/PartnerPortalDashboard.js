'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Edit3,
  ExternalLink,
  FileCheck2,
  ImagePlus,
  Loader2,
  PlusCircle,
  ShieldCheck,
  Trash2,
  UserCog,
} from 'lucide-react';
import { getDashboardPathForRole, useAuth } from '@/components/AuthProvider';
import {
  addPropertyMedia,
  addSubmissionMedia,
  fetchPortalDashboard,
  requestPropertyWithdrawal,
  resolveMediaUrl,
  updateReturnedSubmission,
  updateUserProfile,
  uploadSubmissionMedia,
  withdrawSubmission,
} from '@/lib/api';
import { AREA_UNITS } from '@/data/properties';
import { formatArea, formatIndianCurrency } from '@/lib/formatters';

const STATUS_BADGES = {
  SUBMITTED: 'bg-secondary text-white',
  UNDER_REVIEW: 'bg-info text-dark',
  INFO_REQUIRED: 'bg-warning text-dark',
  APPROVED: 'bg-success text-white',
  REJECTED: 'bg-danger text-white',
  WITHDRAWN: 'bg-dark text-light',
};

export default function PartnerPortalDashboard({ mode = 'owner' }) {
  const router = useRouter();
  const { user, loading: authLoading, setUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [activeTab, setActiveTab] = useState('submissions');

  const [submissions, setSubmissions] = useState([]);
  const [publishedProperties, setPublishedProperties] = useState([]);
  const [agentProfile, setAgentProfile] = useState(null);
  const [brokerAgreements, setBrokerAgreements] = useState([]);

  const [editingSubmission, setEditingSubmission] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [uploadingTargetId, setUploadingTargetId] = useState('');

  const [profileForm, setProfileForm] = useState({
    name: '',
    phone: '',
    whatsappNumber: '',
    preferredContactMethod: 'WhatsApp',
    city: '',
    state: '',
    address: '',
    agencyName: '',
    reraNumber: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const loadDashboard = useCallback(async (currentUser) => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchPortalDashboard();
      setSubmissions(data.submissions || []);
      setPublishedProperties(data.publishedProperties || []);
      setAgentProfile(data.agentProfile || null);
      setBrokerAgreements(data.brokerAgreements || []);
      if (currentUser) {
        setProfileForm({
          name: currentUser.name || '',
          phone: currentUser.phone || '',
          whatsappNumber: currentUser.profile?.whatsappNumber || '',
          preferredContactMethod: currentUser.profile?.preferredContactMethod || 'WhatsApp',
          city: currentUser.profile?.city || '',
          state: currentUser.profile?.state || '',
          address: currentUser.profile?.address || '',
          agencyName: data.agentProfile?.agencyName || currentUser.agentProfile?.agencyName || '',
          reraNumber: data.agentProfile?.reraNumber || currentUser.agentProfile?.reraNumber || '',
        });
      }
    } catch (err) {
      setError(err.message || 'Unable to load your dashboard.');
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

    if (mode === 'owner' && user.role === 'AGENT_BROKER') {
      router.replace('/dashboard/agent');
      return;
    }
    if (mode === 'agent' && user.role === 'PROPERTY_OWNER') {
      router.replace('/dashboard/owner');
      return;
    }
    if (user.role === 'SALES_EXECUTIVE') {
      router.replace(getDashboardPathForRole(user.role));
      return;
    }

    void (async () => {
      await loadDashboard(user);
    })();
  }, [authLoading, user, mode, router, loadDashboard]);

  const handleSaveReturnedSubmission = async (e) => {
    e.preventDefault();
    if (!editingSubmission) return;
    setSavingEdit(true);
    setError('');
    setNotice('');
    try {
      await updateReturnedSubmission(editingSubmission.id, editingSubmission);
      setNotice(`Submission ${editingSubmission.referenceCode} updated and resubmitted for review.`);
      setEditingSubmission(null);
      await loadDashboard();
    } catch (err) {
      setError(err.message || 'Failed to update submission.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleAddSubmissionPhotos = async (submissionId, files) => {
    if (!files || files.length === 0) return;
    setUploadingTargetId(submissionId);
    setError('');
    setNotice('');
    try {
      const uploaded = await uploadSubmissionMedia(files, 'IMAGE');
      await addSubmissionMedia(submissionId, uploaded);
      setNotice(`Added ${uploaded.length} photograph(s) to your submission.`);
      await loadDashboard();
    } catch (err) {
      setError(err.message || 'Could not upload additional photographs.');
    } finally {
      setUploadingTargetId('');
    }
  };

  const handleAddPropertyPhotos = async (propertyCode, files) => {
    if (!files || files.length === 0) return;
    setUploadingTargetId(propertyCode);
    setError('');
    setNotice('');
    try {
      const uploaded = await uploadSubmissionMedia(files, 'IMAGE');
      await addPropertyMedia(propertyCode, uploaded);
      setNotice(`Added ${uploaded.length} photograph(s) to listing ${propertyCode}.`);
      await loadDashboard();
    } catch (err) {
      setError(err.message || 'Could not upload photographs to listing.');
    } finally {
      setUploadingTargetId('');
    }
  };

  const handleWithdrawSubmission = async (sub) => {
    setError('');
    setNotice('');
    try {
      await withdrawSubmission(sub.id, 'Withdrawn by submitter from portal');
      setNotice(`Submission ${sub.referenceCode} has been withdrawn.`);
      await loadDashboard();
    } catch (err) {
      setError(err.message || 'Could not withdraw submission.');
    }
  };

  const handleRequestListingWithdrawal = async (prop) => {
    setError('');
    setNotice('');
    try {
      await requestPropertyWithdrawal(prop.id, 'Owner/Agent requested withdrawal from portal');
      setNotice(`Withdrawal request for ${prop.id} has been sent to AVERON administration.`);
    } catch (err) {
      setError(err.message || 'Unable to submit withdrawal request.');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setError('');
    setNotice('');
    try {
      const data = await updateUserProfile(profileForm);
      setUser(data.user);
      setNotice('Profile updated successfully.');
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="py-5 text-center bg-averon-ivory">
        <Loader2 size={24} className="text-averon-green" />
      </div>
    );
  }

  const isAgent = mode === 'agent' || user.role === 'AGENT_BROKER';

  return (
    <div className="bg-averon-ivory">
      <section className="bg-averon-atelier py-4 border-bottom border-averon-gold">
        <div className="container py-2 d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
          <div>
            <span className="averon-eyebrow averon-eyebrow-light">
              {isAgent ? 'Authorized Agent / Broker Portal' : 'Property Owner Portal'}
            </span>
            <h1 className="h2 font-serif text-white mb-1">Welcome, {user.name}</h1>
            <p className="small text-light text-opacity-80 mb-0">
              {isAgent
                ? 'Submit property mandates, track verification statuses, view published listings, and manage your agency profile.'
                : 'Submit properties for sale, track AVERON review progress, add photographs, and manage your published listings.'}
            </p>
          </div>

          <Link href="/list-your-property" className="btn btn-averon-gold d-inline-flex align-items-center gap-2 flex-shrink-0">
            <PlusCircle size={15} />
            <span>Submit New Property</span>
          </Link>
        </div>
      </section>

      <section className="py-5">
        <div className="container">

        {/* Agent Approval Status Banner */}
        {isAgent && agentProfile && (
          <div className="bg-white border border-averon rounded-3 p-3 px-4 mb-4 shadow-sm d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div className="d-flex align-items-center gap-3">
              <ShieldCheck size={22} className="text-averon-green" />
              <div>
                <div className="small fw-semibold text-dark">
                  Agent Verification Status:{' '}
                  <span
                    className={`badge ms-1 ${
                      agentProfile.approvalStatus === 'APPROVED'
                        ? 'bg-success'
                        : agentProfile.approvalStatus === 'REJECTED'
                          ? 'bg-danger'
                          : 'bg-warning text-dark'
                    }`}
                  >
                    {agentProfile.approvalStatus}
                  </span>
                </div>
                <div className="small text-averon-muted">
                  {agentProfile.agencyName || 'Independent Broker'}
                  {agentProfile.reraNumber ? ` · RERA: ${agentProfile.reraNumber}` : ''}
                </div>
              </div>
            </div>
            <div className="small text-averon-muted">
              Buyer CRM records remain strictly private to AVERON advisory staff.
            </div>
          </div>
        )}

        {/* KPI Cards */}
        <div className="row g-3 mb-4">
          <div className="col-sm-4">
            <div className="bg-white border border-averon rounded-3 p-3 shadow-sm">
              <div className="small text-averon-muted">Submitted Properties</div>
              <div className="fs-3 font-serif fw-bold text-averon-green">{submissions.length}</div>
            </div>
          </div>
          <div className="col-sm-4">
            <div className="bg-white border border-averon rounded-3 p-3 shadow-sm">
              <div className="small text-averon-muted">Action / Info Required</div>
              <div className="fs-3 font-serif fw-bold text-warning">
                {submissions.filter((s) => s.submissionStatus === 'INFO_REQUIRED').length}
              </div>
            </div>
          </div>
          <div className="col-sm-4">
            <div className="bg-white border border-averon rounded-3 p-3 shadow-sm">
              <div className="small text-averon-muted">Approved &amp; Published</div>
              <div className="fs-3 font-serif fw-bold text-averon-green">{publishedProperties.length}</div>
            </div>
          </div>
        </div>

        {error && <div className="alert alert-danger small mb-4">{error}</div>}
        {notice && <div className="alert alert-success small mb-4">{notice}</div>}

        {/* Navigation Tabs */}
        <ul className="nav nav-tabs mb-4 border-averon">
          <li className="nav-item">
            <button
              type="button"
              className={`nav-link ${activeTab === 'submissions' ? 'active fw-semibold text-averon-green' : 'text-averon-muted'}`}
              onClick={() => setActiveTab('submissions')}
            >
              Submitted Properties ({submissions.length})
            </button>
          </li>
          <li className="nav-item">
            <button
              type="button"
              className={`nav-link ${activeTab === 'published' ? 'active fw-semibold text-averon-green' : 'text-averon-muted'}`}
              onClick={() => setActiveTab('published')}
            >
              Published Listings ({publishedProperties.length})
            </button>
          </li>
          {isAgent && (
            <li className="nav-item">
              <button
                type="button"
                className={`nav-link ${activeTab === 'agreements' ? 'active fw-semibold text-averon-green' : 'text-averon-muted'}`}
                onClick={() => setActiveTab('agreements')}
              >
                Collaboration Agreements ({brokerAgreements.length})
              </button>
            </li>
          )}
          <li className="nav-item">
            <button
              type="button"
              className={`nav-link ${activeTab === 'profile' ? 'active fw-semibold text-averon-green' : 'text-averon-muted'}`}
              onClick={() => setActiveTab('profile')}
            >
              Profile Settings
            </button>
          </li>
        </ul>

        {loading ? (
          <div className="bg-white border border-averon rounded-3 p-5 text-center">
            <Loader2 size={24} className="text-averon-green" />
          </div>
        ) : (
          <>
            {/* SUBMISSIONS TAB */}
            {activeTab === 'submissions' && (
              <div className="d-flex flex-column gap-3">
                {editingSubmission && (
                  <form
                    onSubmit={handleSaveReturnedSubmission}
                    className="bg-white border border-2 border-warning rounded-3 p-4 shadow-sm mb-3"
                  >
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <h2 className="h5 font-serif text-averon-green mb-0">
                        Edit Returned Submission ({editingSubmission.referenceCode})
                      </h2>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-secondary"
                        onClick={() => setEditingSubmission(null)}
                      >
                        Cancel
                      </button>
                    </div>

                    {editingSubmission.adminFeedback && (
                      <div className="alert alert-warning small mb-3">
                        <strong>AVERON Reviewer Request:</strong> {editingSubmission.adminFeedback}
                      </div>
                    )}

                    <div className="row g-3">
                      <div className="col-md-8">
                        <label className="form-label small fw-semibold">Title</label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          value={editingSubmission.title}
                          onChange={(e) => setEditingSubmission({ ...editingSubmission, title: e.target.value })}
                        />
                      </div>
                      <div className="col-md-4">
                        <label className="form-label small fw-semibold">Expected Price (₹)</label>
                        <input
                          type="number"
                          className="form-control form-control-sm"
                          value={editingSubmission.expectedPrice || ''}
                          onChange={(e) =>
                            setEditingSubmission({ ...editingSubmission, expectedPrice: e.target.value })
                          }
                        />
                      </div>
                      <div className="col-md-4">
                        <label className="form-label small fw-semibold">District</label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          value={editingSubmission.district}
                          onChange={(e) => setEditingSubmission({ ...editingSubmission, district: e.target.value })}
                        />
                      </div>
                      <div className="col-md-4">
                        <label className="form-label small fw-semibold">City / Tehsil</label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          value={editingSubmission.cityTehsil}
                          onChange={(e) => setEditingSubmission({ ...editingSubmission, cityTehsil: e.target.value })}
                        />
                      </div>
                      <div className="col-md-2">
                        <label className="form-label small fw-semibold">Area</label>
                        <input
                          type="number"
                          step="0.01"
                          className="form-control form-control-sm"
                          value={editingSubmission.areaValue}
                          onChange={(e) => setEditingSubmission({ ...editingSubmission, areaValue: e.target.value })}
                        />
                      </div>
                      <div className="col-md-2">
                        <label className="form-label small fw-semibold">Unit</label>
                        <select
                          className="form-select form-select-sm"
                          value={editingSubmission.areaUnit}
                          onChange={(e) => setEditingSubmission({ ...editingSubmission, areaUnit: e.target.value })}
                        >
                          {AREA_UNITS.map((u) => (
                            <option key={u} value={u}>
                              {u}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="col-12">
                        <label className="form-label small fw-semibold">Description &amp; Updated Details</label>
                        <textarea
                          rows={3}
                          className="form-control form-control-sm"
                          value={editingSubmission.description}
                          onChange={(e) =>
                            setEditingSubmission({ ...editingSubmission, description: e.target.value })
                          }
                        />
                      </div>
                      <div className="col-12">
                        <button type="submit" disabled={savingEdit} className="btn btn-averon-primary btn-sm">
                          {savingEdit ? 'Resubmitting...' : 'Save & Resubmit for Review'}
                        </button>
                      </div>
                    </div>
                  </form>
                )}

                {submissions.length === 0 ? (
                  <div className="bg-white border border-averon rounded-3 p-5 text-center shadow-sm">
                    <Building2 size={32} className="text-averon-gold mb-2" />
                    <h2 className="h5 font-serif text-averon-green mb-2">No Property Submissions Yet</h2>
                    <p className="small text-averon-muted mb-3">
                      Submit your first property for AVERON review and marketing.
                    </p>
                    <Link href="/list-your-property" className="btn btn-averon-primary btn-sm">
                      Submit a Property
                    </Link>
                  </div>
                ) : (
                  submissions.map((sub) => (
                    <div key={sub.id} className="bg-white border border-averon rounded-3 p-4 shadow-sm">
                      <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
                        <div>
                          <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                            <span className="badge bg-dark font-monospace">{sub.referenceCode}</span>
                            <span className={`badge ${STATUS_BADGES[sub.submissionStatus] || 'bg-secondary'}`}>
                              {sub.submissionStatus.replace('_', ' ')}
                            </span>
                            <span className="small text-averon-muted">{sub.category}</span>
                          </div>
                          <h3 className="h5 font-serif text-averon-green mb-1">{sub.title}</h3>
                          <div className="small text-averon-muted">
                            {[sub.villageLocality, sub.cityTehsil, sub.district].filter(Boolean).join(', ')} ·{' '}
                            {formatArea(sub.areaValue, sub.areaUnit)} ·{' '}
                            <strong>{formatIndianCurrency(sub.expectedPrice, !sub.expectedPrice)}</strong>
                          </div>
                        </div>

                        <div className="d-flex flex-wrap gap-2">
                          {sub.submissionStatus === 'INFO_REQUIRED' && (
                            <button
                              type="button"
                              className="btn btn-warning btn-sm d-inline-flex align-items-center gap-1"
                              onClick={() => setEditingSubmission(sub)}
                            >
                              <Edit3 size={14} />
                              <span>Edit &amp; Resubmit</span>
                            </button>
                          )}

                          {sub.submissionStatus !== 'APPROVED' && sub.submissionStatus !== 'WITHDRAWN' && (
                            <label className="btn btn-averon-outline btn-sm d-inline-flex align-items-center gap-1 mb-0">
                              <ImagePlus size={14} />
                              <span>{uploadingTargetId === sub.id ? 'Uploading...' : 'Add Photos'}</span>
                              <input
                                type="file"
                                multiple
                                accept="image/jpeg,image/png,image/webp"
                                className="d-none"
                                onChange={(e) => handleAddSubmissionPhotos(sub.id, e.target.files)}
                              />
                            </label>
                          )}

                          {sub.submissionStatus !== 'APPROVED' && sub.submissionStatus !== 'WITHDRAWN' && (
                            <button
                              type="button"
                              className="btn btn-outline-danger btn-sm d-inline-flex align-items-center gap-1"
                              onClick={() => handleWithdrawSubmission(sub)}
                            >
                              <Trash2 size={14} />
                              <span>Withdraw</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {sub.adminFeedback && (
                        <div className="alert alert-warning small py-2 mt-2 mb-2 d-flex align-items-start gap-2">
                          <AlertCircle size={15} className="mt-1 flex-shrink-0" />
                          <span>
                            <strong>AVERON Review Note:</strong> {sub.adminFeedback}
                          </span>
                        </div>
                      )}

                      {sub.media?.length > 0 && (
                        <div className="d-flex flex-wrap gap-2 mt-3">
                          {sub.media
                            .filter((m) => m.mediaType === 'IMAGE')
                            .map((m) => (
                              <img
                                key={m.id}
                                src={resolveMediaUrl(m.url)}
                                alt=""
                                className="rounded border border-averon object-fit-cover"
                                style={{ width: 72, height: 52 }}
                              />
                            ))}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {/* PUBLISHED LISTINGS TAB */}
            {activeTab === 'published' && (
              <div className="row g-4">
                {publishedProperties.length === 0 ? (
                  <div className="col-12">
                    <div className="bg-white border border-averon rounded-3 p-5 text-center shadow-sm">
                      <CheckCircle2 size={32} className="text-averon-gold mb-2" />
                      <h2 className="h5 font-serif text-averon-green mb-2">No Published Listings Yet</h2>
                      <p className="small text-averon-muted mb-0">
                        Submitted properties appear here once reviewed, approved, and published by AVERON.
                      </p>
                    </div>
                  </div>
                ) : (
                  publishedProperties.map((prop) => (
                    <div key={prop.id} className="col-md-6">
                      <div className="bg-white border border-averon rounded-3 p-4 shadow-sm h-100 d-flex flex-column">
                        <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                          <span className="badge bg-dark font-monospace">{prop.id}</span>
                          <span className="averon-badge-verified">{prop.verificationBadge}</span>
                        </div>
                        <h3 className="h5 font-serif text-averon-green mb-1">{prop.title}</h3>
                        <p className="small text-averon-muted mb-2">
                          {prop.locality}, {prop.city}, {prop.district} · {formatArea(prop.areaValue, prop.areaUnit)}
                        </p>
                        <div className="fw-bold text-averon-green mb-3">
                          {formatIndianCurrency(prop.askingPrice, prop.priceOnRequest)}
                        </div>

                        <div className="mt-auto pt-3 border-top border-averon d-flex flex-wrap gap-2">
                          <Link
                            href={`/property/${prop.slug}`}
                            className="btn btn-averon-primary btn-sm d-inline-flex align-items-center gap-1"
                          >
                            <ExternalLink size={14} />
                            <span>View Public Listing</span>
                          </Link>

                          <label className="btn btn-averon-outline btn-sm d-inline-flex align-items-center gap-1 mb-0">
                            <ImagePlus size={14} />
                            <span>{uploadingTargetId === prop.id ? 'Uploading...' : 'Add Photos'}</span>
                            <input
                              type="file"
                              multiple
                              accept="image/jpeg,image/png,image/webp"
                              className="d-none"
                              onChange={(e) => handleAddPropertyPhotos(prop.id, e.target.files)}
                            />
                          </label>

                          <button
                            type="button"
                            className="btn btn-outline-danger btn-sm"
                            onClick={() => handleRequestListingWithdrawal(prop)}
                          >
                            Request Withdrawal
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* AGENT AGREEMENTS TAB */}
            {activeTab === 'agreements' && isAgent && (
              <div className="bg-white border border-averon rounded-3 p-4 shadow-sm">
                <h2 className="h5 font-serif text-averon-green mb-3 d-flex align-items-center gap-2">
                  <FileCheck2 size={19} className="text-averon-gold-dark" />
                  <span>Written Collaboration &amp; Referral Agreements</span>
                </h2>
                {brokerAgreements.length === 0 ? (
                  <p className="small text-averon-muted mb-0">
                    No written co-brokerage or referral agreements are currently recorded on your profile.
                  </p>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-sm align-middle mb-0">
                      <thead>
                        <tr className="small text-averon-muted">
                          <th>Type</th>
                          <th>Property / Scope</th>
                          <th>Commission Terms</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody className="small">
                        {brokerAgreements.map((ag) => (
                          <tr key={ag.id}>
                            <td className="fw-semibold">{ag.agreementType.replace('_', ' ')}</td>
                            <td>{ag.propertyCode ? `${ag.propertyCode} — ${ag.propertyTitle}` : ag.propertyTitle}</td>
                            <td>{ag.commissionTerms}</td>
                            <td>
                              <span className="badge bg-success">{ag.status}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* PROFILE SETTINGS TAB */}
            {activeTab === 'profile' && (
              <form onSubmit={handleSaveProfile} className="bg-white border border-averon rounded-3 p-4 shadow-sm" style={{ maxWidth: '720px' }}>
                <h2 className="h5 font-serif text-averon-green mb-3 d-flex align-items-center gap-2">
                  <UserCog size={19} className="text-averon-gold-dark" />
                  <span>Manage Account Profile</span>
                </h2>

                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Full Name</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Mobile Number</label>
                    <input
                      type="tel"
                      className="form-control form-control-sm"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">WhatsApp Number</label>
                    <input
                      type="tel"
                      className="form-control form-control-sm"
                      value={profileForm.whatsappNumber}
                      onChange={(e) => setProfileForm({ ...profileForm, whatsappNumber: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Preferred Contact Method</label>
                    <select
                      className="form-select form-select-sm"
                      value={profileForm.preferredContactMethod}
                      onChange={(e) => setProfileForm({ ...profileForm, preferredContactMethod: e.target.value })}
                    >
                      <option value="WhatsApp">WhatsApp</option>
                      <option value="Phone Call">Phone Call</option>
                      <option value="Email">Email</option>
                    </select>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">City</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      value={profileForm.city}
                      onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">State</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      value={profileForm.state}
                      onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })}
                    />
                  </div>

                  {isAgent && (
                    <>
                      <div className="col-md-6">
                        <label className="form-label small fw-semibold">Agency Name</label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          value={profileForm.agencyName}
                          onChange={(e) => setProfileForm({ ...profileForm, agencyName: e.target.value })}
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label small fw-semibold">RERA Registration No.</label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          value={profileForm.reraNumber}
                          onChange={(e) => setProfileForm({ ...profileForm, reraNumber: e.target.value })}
                        />
                      </div>
                    </>
                  )}

                  <div className="col-12">
                    <label className="form-label small fw-semibold">Address</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      value={profileForm.address}
                      onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                    />
                  </div>

                  <div className="col-12 pt-1">
                    <button type="submit" disabled={savingProfile} className="btn btn-averon-primary btn-sm px-4">
                      {savingProfile ? 'Saving Profile...' : 'Save Profile Changes'}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </>
        )}
        </div>
      </section>
    </div>
  );
}
