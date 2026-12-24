'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  FileText,
  Loader2,
  Lock,
  ShieldCheck,
  UploadCloud,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { AREA_UNITS, PROPERTY_CATEGORIES } from '@/data/properties';
import { postPropertySubmission, resolveMediaUrl, uploadSubmissionMedia } from '@/lib/api';

const SUBMITTER_TYPES = [
  {
    value: 'INDIVIDUAL_OWNER',
    title: 'Individual Property Owner',
    desc: 'Direct property owner submitting residential, agricultural, land, or hospitality assets.',
  },
  {
    value: 'AUTHORIZED_AGENT',
    title: 'Authorized Property Agent / Broker',
    desc: 'Authorized intermediary submitting a verified mandate for collaboration with AVERON.',
  },
  {
    value: 'BUILDER_DEVELOPER',
    title: 'Builder / Developer / Business Representative',
    desc: 'Authorized company or project representative submitting inventory or commercial assets.',
  },
];

const STEPS = [
  { number: 1, title: 'Submitter Info' },
  { number: 2, title: 'Property Info' },
  { number: 3, title: 'Facilities' },
  { number: 4, title: 'Media Upload' },
  { number: 5, title: 'Authorization' },
];

const sanitizePhoneDigits = (raw) => String(raw || '').replace(/\D/g, '').slice(0, 15);

export default function SubmissionPortalClient() {
  const { user } = useAuth();
  return <SubmissionPortalForm key={user?.id || 'guest'} user={user} />;
}

function SubmissionPortalForm({ user }) {
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [uploadingField, setUploadingField] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submissionRef, setSubmissionRef] = useState('');

  const initialMobile = sanitizePhoneDigits(user?.phone);
  const initialWhatsapp = sanitizePhoneDigits(user?.profile?.whatsappNumber || user?.phone);
  const [sameAsMobile, setSameAsMobile] = useState(
    Boolean(initialMobile && initialMobile === initialWhatsapp)
  );

  const [form, setForm] = useState(() => ({
    submitterType: user?.role === 'AGENT_BROKER' ? 'AUTHORIZED_AGENT' : 'INDIVIDUAL_OWNER',
    fullName: user?.name || '',
    mobileNumber: initialMobile,
    whatsappNumber: initialWhatsapp,
    email: user?.email || '',
    preferredContact: user?.profile?.preferredContactMethod || 'WhatsApp',
    title: '',
    category: '',
    description: '',
    state: 'Himachal Pradesh',
    district: '',
    cityTehsil: '',
    villageLocality: '',
    privateAddress: '',
    mapCoordinates: '',
    areaValue: '',
    areaUnit: 'Bigha',
    expectedPrice: '',
    isNegotiable: 'Yes',
    roadAccess: 'Paved Motorable Road',
    roadWidth: '',
    waterAvailability: 'Available',
    electricityAvailability: 'Available',
    terrain: '',
    boundaryStatus: 'Demarcated',
    nearbyFacilities: '',
    photos: [],
    videos: [],
    droneFootage: [],
    supportingDocs: [],
    ownershipDeclaration: false,
    contactConsent: false,
    marketingPermission: false,
    listingTermsAgreed: false,
    privacyConsent: false,
  }));

  const updateField = (field, value) => {
    setError('');
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleMobileChange = (e) => {
    const digits = sanitizePhoneDigits(e.target.value);
    setError('');
    setForm((prev) => ({
      ...prev,
      mobileNumber: digits,
      whatsappNumber: sameAsMobile ? digits : prev.whatsappNumber,
    }));
  };

  const handleWhatsappChange = (e) => {
    const digits = sanitizePhoneDigits(e.target.value);
    setError('');
    setForm((prev) => ({ ...prev, whatsappNumber: digits }));
  };

  const handleSameAsMobileToggle = (e) => {
    const checked = e.target.checked;
    setError('');
    setSameAsMobile(checked);
    if (checked) {
      setForm((prev) => ({ ...prev, whatsappNumber: prev.mobileNumber }));
    }
  };

  const handleUploadFiles = async (field, kind, filesList) => {
    if (!filesList || filesList.length === 0) return;
    setError('');
    setUploadingField(field);
    try {
      const uploaded = await uploadSubmissionMedia(filesList, kind);
      setForm((prev) => ({
        ...prev,
        [field]: [...(prev[field] || []), ...uploaded],
      }));
    } catch (err) {
      setError(err.message || 'File upload failed.');
    } finally {
      setUploadingField('');
    }
  };

  const validateCurrentStep = () => {
    if (step === 1) {
      if (!form.fullName.trim() || !form.mobileNumber.trim() || !form.email.trim()) {
        return 'Please complete your full name, mobile number, and email address.';
      }
      if (!/^\d{10,15}$/.test(form.mobileNumber)) {
        return 'Please enter a valid 10-to-15 digit mobile number (numbers only).';
      }
      if (form.whatsappNumber && !/^\d{10,15}$/.test(form.whatsappNumber)) {
        return 'Please enter a valid 10-to-15 digit WhatsApp number (numbers only).';
      }
    }
    if (step === 2) {
      if (!form.title.trim() || !form.category || !form.district.trim() || !form.cityTehsil.trim() || !form.areaValue) {
        return 'Please provide property title, category, district, city/tehsil, and property area.';
      }
    }
    if (step === 3) {
      if (!form.roadAccess || !form.waterAvailability || !form.electricityAvailability) {
        return 'Please specify road access, water availability, and electricity availability.';
      }
    }
    if (step === 5) {
      if (
        !form.ownershipDeclaration ||
        !form.contactConsent ||
        !form.marketingPermission ||
        !form.listingTermsAgreed ||
        !form.privacyConsent
      ) {
        return 'All five ownership, marketing, terms, and privacy declarations must be accepted before submitting.';
      }
    }
    return '';
  };

  const nextStep = () => {
    const msg = validateCurrentStep();
    if (msg) {
      setError(msg);
      return;
    }
    setStep((s) => Math.min(5, s + 1));
  };

  const prevStep = () => {
    setError('');
    setStep((s) => Math.max(1, s - 1));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const msg = validateCurrentStep();
    if (msg) {
      setError(msg);
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const data = await postPropertySubmission(form);
      setSubmissionRef(data.referenceCode);
    } catch (err) {
      setError(err.message || 'Unable to submit property. Please verify your inputs and retry.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submissionRef) {
    return (
      <div className="bg-averon-ivory py-5">
        <div className="container py-4">
          <div className="bg-white border border-averon rounded-3 p-4 p-md-5 mx-auto shadow-sm text-center" style={{ maxWidth: '720px' }}>
            <div
              className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
              style={{ width: 64, height: 64, backgroundColor: 'var(--averon-gold-tint)' }}
            >
              <CheckCircle2 size={34} className="text-averon-green" />
            </div>
            <span className="averon-eyebrow">Pending Approval Queue</span>
            <h1 className="averon-section-title mb-3">Submission Reference: {submissionRef}</h1>
            <p className="lead fs-6 text-dark mb-3">
              Thank you for submitting your property to AVERON. Our team will review your submission and contact you
              regarding the next steps.
            </p>
            <div className="bg-averon-offwhite border border-averon rounded-2 p-3 text-start small text-averon-muted mb-4">
              <div><strong>Property Title:</strong> {form.title}</div>
              <div><strong>Category:</strong> {form.category}</div>
              <div><strong>Location:</strong> {form.villageLocality ? `${form.villageLocality}, ` : ''}{form.cityTehsil}, {form.district}</div>
              <div><strong>Uploaded Media:</strong> {form.photos.length} photo(s), {form.videos.length} video(s), {form.supportingDocs.length} private doc(s)</div>
              <div><strong>Current Status:</strong> Submitted — Pending AVERON Admin Review (never auto-published)</div>
            </div>
            <div className="d-flex flex-wrap justify-content-center gap-3">
              {user && (
                <Link
                  href={user.role === 'AGENT_BROKER' ? '/dashboard/agent' : '/dashboard/owner'}
                  className="btn btn-averon-primary"
                >
                  View in My Dashboard
                </Link>
              )}
              <Link href="/buy-properties" className="btn btn-averon-outline">
                Browse Approved Properties
              </Link>
              <button
                type="button"
                className="btn btn-averon-gold"
                onClick={() => {
                  setSubmissionRef('');
                  setStep(1);
                }}
              >
                Submit Another Property
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-averon-ivory">
      <section className="bg-averon-atelier py-5 border-bottom border-averon-gold">
        <div className="container text-center mx-auto" style={{ maxWidth: '800px' }}>
          <span className="averon-eyebrow averon-eyebrow-light">Confidential Seller &amp; Mandate Intake</span>
          <h1 className="averon-section-title text-white mb-2">
            Have a Property to Sell? List It With AVERON.
          </h1>
          <div className="averon-divider mx-auto mb-3" />
          <p className="text-light text-opacity-85 mb-0">
            All externally submitted properties enter AVERON&apos;s review queue before publication. Your personal
            contact number and private ownership documents are never displayed publicly.
          </p>
        </div>
      </section>

      <section className="py-5">
        <div className="container">
          <div className="mx-auto mb-4" style={{ maxWidth: '900px' }}>
            <div className="row g-2">
              {STEPS.map((item) => {
                const active = step === item.number;
                const completed = step > item.number;
                return (
                  <div key={item.number} className="col">
                    <div
                      className={`p-2 px-3 rounded-2 border text-center small h-100 d-flex align-items-center justify-content-center gap-2 ${
                        active
                          ? 'bg-averon-green text-white border-averon-gold fw-semibold shadow-sm'
                          : completed
                            ? 'bg-white border-averon-gold text-averon-green fw-semibold'
                            : 'bg-white border-averon text-averon-muted'
                      }`}
                    >
                      <span
                        className="badge rounded-pill tabular-nums"
                        style={{
                          backgroundColor: active ? 'var(--averon-gold)' : 'var(--averon-offwhite)',
                          color: 'var(--averon-charcoal)',
                        }}
                      >
                        {item.number}
                      </span>
                      <span className="d-none d-md-inline">{item.title}</span>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white border border-averon rounded-3 p-4 p-md-5 mx-auto shadow-sm"
          style={{ maxWidth: '900px' }}
        >
          {error && <div className="alert alert-danger small mb-4">{error}</div>}

          {step === 1 && (
            <div>
              <h2 className="h4 font-serif text-averon-green mb-3 d-flex align-items-center gap-2">
                <UserCheck size={20} className="text-averon-gold-dark" />
                <span>Step 1: Submitter Information</span>
              </h2>

              <label className="form-label small fw-semibold mb-2">Select Submitter Role *</label>
              <div className="row g-3 mb-4">
                {SUBMITTER_TYPES.map((type) => {
                  const selected = form.submitterType === type.value;
                  return (
                    <div key={type.value} className="col-md-4">
                      <button
                        type="button"
                        onClick={() => updateField('submitterType', type.value)}
                        className={`w-100 h-100 text-start p-3 rounded-2 border ${
                          selected ? 'border-2 border-success bg-averon-offwhite' : 'border-averon bg-white'
                        }`}
                      >
                        <div className="fw-semibold small text-averon-green mb-1">{type.title}</div>
                        <div className="text-averon-muted" style={{ fontSize: '0.78rem' }}>
                          {type.desc}
                        </div>
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Full Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.fullName}
                    onChange={(e) => updateField('fullName', e.target.value)}
                    placeholder="Enter your full legal name"
                  />
                </div>
                <div className="col-md-6">
                  <label htmlFor="sub-mobile-number" className="form-label small fw-semibold">
                    Mobile Number (Private) *
                  </label>
                  <input
                    id="sub-mobile-number"
                    type="tel"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={15}
                    className="form-control"
                    value={form.mobileNumber}
                    onChange={handleMobileChange}
                    placeholder="e.g. 9876543210 (numbers only)"
                  />
                </div>
                <div className="col-md-6">
                  <div className="d-flex justify-content-between align-items-center mb-2 gap-2">
                    <label htmlFor="sub-whatsapp-number" className="form-label small fw-semibold mb-0">
                      WhatsApp Number
                    </label>
                    <div className="form-check form-check-inline m-0 d-inline-flex align-items-center gap-1">
                      <input
                        id="sub-whatsapp-same"
                        type="checkbox"
                        className="form-check-input mt-0"
                        checked={sameAsMobile}
                        onChange={handleSameAsMobileToggle}
                      />
                      <label
                        htmlFor="sub-whatsapp-same"
                        className="form-check-label text-averon-muted"
                        style={{ fontSize: '0.78rem', cursor: 'pointer' }}
                      >
                        Same as mobile
                      </label>
                    </div>
                  </div>
                  <input
                    id="sub-whatsapp-number"
                    type="tel"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={15}
                    readOnly={sameAsMobile}
                    className={`form-control ${sameAsMobile ? 'bg-averon-offwhite text-averon-muted' : ''}`}
                    value={form.whatsappNumber}
                    onChange={handleWhatsappChange}
                    placeholder={sameAsMobile ? 'Auto-filled from mobile number' : 'Numbers only or check same as mobile'}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Email Address *</label>
                  <input
                    type="email"
                    className="form-control"
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="name@example.com"
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Preferred Contact Method</label>
                  <select
                    className="form-select"
                    value={form.preferredContact}
                    onChange={(e) => updateField('preferredContact', e.target.value)}
                  >
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="Phone Call">Phone Call</option>
                    <option value="Email">Email</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="h4 font-serif text-averon-green mb-3 d-flex align-items-center gap-2">
                <Building2 size={20} className="text-averon-gold-dark" />
                <span>Step 2: Property Information</span>
              </h2>
              <div className="row g-3">
                <div className="col-md-8">
                  <label className="form-label small fw-semibold">Property Title *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.title}
                    onChange={(e) => updateField('title', e.target.value)}
                    placeholder="e.g. 2 Bigha Hillside Land in Chandi, Solan"
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Property Category *</label>
                  <select
                    className="form-select"
                    value={form.category}
                    onChange={(e) => updateField('category', e.target.value)}
                  >
                    <option value="">Select Category</option>
                    {PROPERTY_CATEGORIES.map((c) => (
                      <option key={c.slug} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-12">
                  <label className="form-label small fw-semibold">Property Description</label>
                  <textarea
                    rows={3}
                    className="form-control"
                    value={form.description}
                    onChange={(e) => updateField('description', e.target.value)}
                    placeholder="Describe topography, surroundings, structure details, and unique highlights..."
                  />
                </div>

                <div className="col-md-3">
                  <label className="form-label small fw-semibold">State</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.state}
                    onChange={(e) => updateField('state', e.target.value)}
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-semibold">District *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.district}
                    onChange={(e) => updateField('district', e.target.value)}
                    placeholder="e.g. Solan, Shimla"
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-semibold">City / Tehsil *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.cityTehsil}
                    onChange={(e) => updateField('cityTehsil', e.target.value)}
                    placeholder="e.g. Kasauli"
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-semibold">Village / Locality</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.villageLocality}
                    onChange={(e) => updateField('villageLocality', e.target.value)}
                    placeholder="e.g. Chandi"
                  />
                </div>

                <div className="col-md-8">
                  <label className="form-label small fw-semibold">Complete Private Address (Internal Only)</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.privateAddress}
                    onChange={(e) => updateField('privateAddress', e.target.value)}
                    placeholder="Khasra / Plot No. / Street — never shown publicly"
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Map Coordinates (Optional)</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.mapCoordinates}
                    onChange={(e) => updateField('mapCoordinates', e.target.value)}
                    placeholder="30.9045, 77.0967"
                  />
                </div>

                <div className="col-md-3">
                  <label className="form-label small fw-semibold">Property Area *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    className="form-control"
                    value={form.areaValue}
                    onChange={(e) => updateField('areaValue', e.target.value)}
                    placeholder="e.g. 2"
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-semibold">Measurement Unit</label>
                  <select
                    className="form-select"
                    value={form.areaUnit}
                    onChange={(e) => updateField('areaUnit', e.target.value)}
                  >
                    {AREA_UNITS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-semibold">Expected Selling Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className="form-control"
                    value={form.expectedPrice}
                    onChange={(e) => updateField('expectedPrice', e.target.value)}
                    placeholder="e.g. 12500000"
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-semibold">Negotiable Status</label>
                  <select
                    className="form-select"
                    value={form.isNegotiable}
                    onChange={(e) => updateField('isNegotiable', e.target.value)}
                  >
                    <option value="Yes">Negotiable</option>
                    <option value="No">Fixed Asking</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className="h4 font-serif text-averon-green mb-3 d-flex align-items-center gap-2">
                <ShieldCheck size={20} className="text-averon-gold-dark" />
                <span>Step 3: Property Facilities &amp; Site Details</span>
              </h2>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Road Access *</label>
                  <select
                    className="form-select"
                    value={form.roadAccess}
                    onChange={(e) => updateField('roadAccess', e.target.value)}
                  >
                    <option value="Paved Motorable Road">Paved Motorable Road</option>
                    <option value="Highway Frontage">Direct Highway Frontage</option>
                    <option value="Kachcha / Village Track">Village / Unpaved Track</option>
                    <option value="Pedestrian Path">Pedestrian Approach Only</option>
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Road Width (where known)</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.roadWidth}
                    onChange={(e) => updateField('roadWidth', e.target.value)}
                    placeholder="e.g. 16 ft Concrete Road"
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Water Availability *</label>
                  <select
                    className="form-select"
                    value={form.waterAvailability}
                    onChange={(e) => updateField('waterAvailability', e.target.value)}
                  >
                    <option value="Available">Municipal / IPH Line Connected</option>
                    <option value="Borewell / Natural Spring">Borewell / Natural Spring</option>
                    <option value="Nearby Connection Possible">Nearby Connection Available</option>
                    <option value="Not Yet Connected">Not Yet Connected</option>
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Electricity Availability *</label>
                  <select
                    className="form-select"
                    value={form.electricityAvailability}
                    onChange={(e) => updateField('electricityAvailability', e.target.value)}
                  >
                    <option value="Available">Connected Meter / 3-Phase</option>
                    <option value="LT/HT Line Adjacent">Line Adjacent to Site</option>
                    <option value="Not Yet Connected">Not Yet Connected</option>
                  </select>
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Terrain Information</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.terrain}
                    onChange={(e) => updateField('terrain', e.target.value)}
                    placeholder="e.g. Gentle slope, flat plot, valley-facing ridge"
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Boundary Status</label>
                  <select
                    className="form-select"
                    value={form.boundaryStatus}
                    onChange={(e) => updateField('boundaryStatus', e.target.value)}
                  >
                    <option value="Demarcated">Demarcated / Fenced</option>
                    <option value="Boundary Wall Completed">Complete Boundary Wall</option>
                    <option value="Partially Demarcated">Partially Demarcated</option>
                    <option value="Open Boundary">Open Boundary</option>
                  </select>
                </div>

                <div className="col-12">
                  <label className="form-label small fw-semibold">Nearby Facilities &amp; Landmarks</label>
                  <textarea
                    rows={2}
                    className="form-control"
                    value={form.nearbyFacilities}
                    onChange={(e) => updateField('nearbyFacilities', e.target.value)}
                    placeholder="Distance to main highway, schools, hospitals, market, or tourist hub..."
                  />
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <h2 className="h4 font-serif text-averon-green mb-3 d-flex align-items-center gap-2">
                <UploadCloud size={20} className="text-averon-gold-dark" />
                <span>Step 4: Media &amp; Supporting Documents</span>
              </h2>
              <p className="small text-averon-muted mb-4">
                Files upload immediately with type and size validation. Supporting ownership documents are stored in
                AVERON&apos;s private non-public storage for administrative verification only.
              </p>

              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Property Photographs (JPG / PNG / WebP, max 8MB)</label>
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    className="form-control"
                    disabled={Boolean(uploadingField)}
                    onChange={(e) => handleUploadFiles('photos', 'IMAGE', e.target.files)}
                  />
                  {uploadingField === 'photos' && (
                    <div className="small text-averon-muted mt-1 d-flex align-items-center gap-1">
                      <Loader2 size={13} /> Uploading photographs...
                    </div>
                  )}
                  {form.photos.length > 0 && (
                    <div className="d-flex flex-wrap gap-2 mt-2">
                      {form.photos.map((p) => (
                        <img
                          key={p.storageKey}
                          src={resolveMediaUrl(p.url)}
                          alt={p.originalFileName}
                          className="rounded border border-averon object-fit-cover"
                          style={{ width: 64, height: 48 }}
                        />
                      ))}
                    </div>
                  )}
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Property Walkthrough Videos (MP4 / MOV, max 50MB)</label>
                  <input
                    type="file"
                    multiple
                    accept="video/mp4,video/quicktime"
                    className="form-control"
                    disabled={Boolean(uploadingField)}
                    onChange={(e) => handleUploadFiles('videos', 'VIDEO', e.target.files)}
                  />
                  {uploadingField === 'videos' && (
                    <div className="small text-averon-muted mt-1 d-flex align-items-center gap-1">
                      <Loader2 size={13} /> Uploading videos...
                    </div>
                  )}
                  {form.videos.length > 0 && (
                    <div className="small text-averon-green mt-1">
                      {form.videos.length} video(s) uploaded
                    </div>
                  )}
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Drone Footage (Optional MP4 / MOV)</label>
                  <input
                    type="file"
                    multiple
                    accept="video/mp4,video/quicktime"
                    className="form-control"
                    disabled={Boolean(uploadingField)}
                    onChange={(e) => handleUploadFiles('droneFootage', 'DRONE', e.target.files)}
                  />
                  {form.droneFootage.length > 0 && (
                    <div className="small text-averon-green mt-1">
                      {form.droneFootage.length} drone clip(s) uploaded
                    </div>
                  )}
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-semibold d-flex align-items-center gap-1">
                    <Lock size={13} className="text-averon-green" />
                    <span>Supporting Documents (Private Review Only — PDF/JPG/PNG)</span>
                  </label>
                  <input
                    type="file"
                    multiple
                    accept=".pdf,image/jpeg,image/png"
                    className="form-control"
                    disabled={Boolean(uploadingField)}
                    onChange={(e) => handleUploadFiles('supportingDocs', 'DOCUMENT', e.target.files)}
                  />
                  {uploadingField === 'supportingDocs' && (
                    <div className="small text-averon-muted mt-1 d-flex align-items-center gap-1">
                      <Loader2 size={13} /> Storing private documents...
                    </div>
                  )}
                  {form.supportingDocs.length > 0 && (
                    <div className="small text-averon-green mt-1">
                      {form.supportingDocs.length} private document(s) stored securely
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {step === 5 && (
            <div>
              <h2 className="h4 font-serif text-averon-green mb-3 d-flex align-items-center gap-2">
                <FileText size={20} className="text-averon-gold-dark" />
                <span>Step 5: Ownership Declaration &amp; Authorization</span>
              </h2>
              <p className="small text-averon-muted mb-4">
                Please confirm the following authorizations so AVERON can record and review your property submission.
              </p>

              <div className="d-flex flex-column gap-3 bg-averon-offwhite border border-averon rounded-2 p-4">
                <div className="form-check">
                  <input
                    id="decl-owner"
                    type="checkbox"
                    className="form-check-input"
                    checked={form.ownershipDeclaration}
                    onChange={(e) => updateField('ownershipDeclaration', e.target.checked)}
                  />
                  <label htmlFor="decl-owner" className="form-check-label small">
                    I declare that I am the rightful owner or duly authorized representative/agent for this property
                    and all details submitted are accurate to the best of my knowledge.
                  </label>
                </div>

                <div className="form-check">
                  <input
                    id="decl-contact"
                    type="checkbox"
                    className="form-check-input"
                    checked={form.contactConsent}
                    onChange={(e) => updateField('contactConsent', e.target.checked)}
                  />
                  <label htmlFor="decl-contact" className="form-check-label small">
                    I consent to AVERON Property Consultants contacting me via phone, WhatsApp, or email regarding
                    verification, listing terms, and buyer enquiries.
                  </label>
                </div>

                <div className="form-check">
                  <input
                    id="decl-marketing"
                    type="checkbox"
                    className="form-check-input"
                    checked={form.marketingPermission}
                    onChange={(e) => updateField('marketingPermission', e.target.checked)}
                  />
                  <label htmlFor="decl-marketing" className="form-check-label small">
                    Upon AVERON approval, I grant permission to market the uploaded photographs, videos, and non-private
                    property summary on AVERON&apos;s website and advisory channels.
                  </label>
                </div>

                <div className="form-check">
                  <input
                    id="decl-terms"
                    type="checkbox"
                    className="form-check-input"
                    checked={form.listingTermsAgreed}
                    onChange={(e) => updateField('listingTermsAgreed', e.target.checked)}
                  />
                  <label htmlFor="decl-terms" className="form-check-label small">
                    I agree to AVERON&apos;s{' '}
                    <Link href="/terms-and-conditions" className="text-averon-green fw-semibold">
                      Terms and Conditions
                    </Link>{' '}
                    including mandatory pre-publication review.
                  </label>
                </div>

                <div className="form-check">
                  <input
                    id="decl-privacy"
                    type="checkbox"
                    className="form-check-input"
                    checked={form.privacyConsent}
                    onChange={(e) => updateField('privacyConsent', e.target.checked)}
                  />
                  <label htmlFor="decl-privacy" className="form-check-label small">
                    I have read and accept the{' '}
                    <Link href="/privacy-policy" className="text-averon-green fw-semibold">
                      Privacy Policy
                    </Link>
                    .
                  </label>
                </div>
              </div>
            </div>
          )}

          <div className="d-flex justify-content-between align-items-center mt-4 pt-4 border-top border-averon">
            {step > 1 ? (
              <button
                type="button"
                onClick={prevStep}
                className="btn btn-averon-outline d-inline-flex align-items-center gap-2"
              >
                <ArrowLeft size={15} />
                <span>Previous</span>
              </button>
            ) : (
              <div />
            )}

            {step < 5 ? (
              <button
                type="button"
                disabled={Boolean(uploadingField)}
                onClick={nextStep}
                className="btn btn-averon-primary d-inline-flex align-items-center gap-2"
              >
                <span>Continue to Step {step + 1}</span>
                <ArrowRight size={15} />
              </button>
            ) : (
              <button
                type="submit"
                disabled={submitting}
                className="btn btn-averon-gold d-inline-flex align-items-center gap-2 px-4"
              >
                {submitting ? <Loader2 size={16} /> : <CheckCircle2 size={16} />}
                <span>{submitting ? 'Submitting...' : 'Submit Property for Review'}</span>
              </button>
            )}
          </div>
        </form>
      </div>
      </section>
    </div>
  );
}
