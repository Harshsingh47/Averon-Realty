'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Droplets,
  Expand,
  FileCheck2,
  Loader2,
  MapPin,
  Maximize2,
  MessageCircle,
  Mountain,
  PlayCircle,
  Route,
  Send,
  ShieldCheck,
  X,
  Zap,
} from 'lucide-react';
import PropertyCard from '@/components/PropertyCard';
import PropertyMapSection from '@/components/PropertyMapSection';
import { fetchSiteConfig, postPropertyEnquiry, resolveMediaUrl } from '@/lib/api';
import { SITE_CONFIG, buildWhatsAppUrl } from '@/lib/config';
import { formatArea, formatIndianCurrency } from '@/lib/formatters';

export default function PropertyDetailClient({ property, similarProperties }) {
  const images = property.images?.length ? property.images : ['/images/land-solan.jpg'];
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [liveWhatsAppNumber, setLiveWhatsAppNumber] = useState(SITE_CONFIG.whatsappNumber);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    message: `I am interested in ${property.title} (ID: ${property.id}). Please share next steps.`,
  });
  const [submitting, setSubmitting] = useState(false);
  const [whatsappLoading, setWhatsappLoading] = useState(false);
  const [showWaQuickPrompt, setShowWaQuickPrompt] = useState(false);
  const [submittedRef, setSubmittedRef] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    fetchSiteConfig().then((cfg) => {
      if (cfg?.whatsappNumber) setLiveWhatsAppNumber(cfg.whatsappNumber);
    });
  }, []);

  const nextImage = useCallback(() => {
    setActiveMediaIndex((prev) => (prev + 1) % images.length);
  }, [images.length]);

  const prevImage = useCallback(() => {
    setActiveMediaIndex((prev) => (prev - 1 + images.length) % images.length);
  }, [images.length]);

  useEffect(() => {
    if (!lightboxOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight') nextImage();
      if (e.key === 'ArrowLeft') prevImage();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, nextImage, prevImage]);

  const propertyUrl = `${SITE_CONFIG.siteUrl}/property/${property.slug}`;
  const whatsappUrl = buildWhatsAppUrl({
    numberOverride: liveWhatsAppNumber,
    propertyTitle: property.title,
    propertyId: property.id,
    propertyUrl,
    customMessage: formData.message,
  });

  const handleEnquirySubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!formData.name.trim() || !formData.phone.trim()) {
      setFormError('Please provide your full name and phone number so an AVERON advisor can contact you.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await postPropertyEnquiry({
        propertyId: property.id,
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        message: formData.message,
        channel: 'FORM',
      });
      setSubmittedRef(data.leadCode);
    } catch (err) {
      setFormError(err.message || 'Unable to submit enquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleWhatsAppEnquiry = async () => {
    setFormError('');
    if (!formData.name.trim() || !formData.phone.trim()) {
      setShowWaQuickPrompt(true);
      return;
    }

    setWhatsappLoading(true);
    try {
      const data = await postPropertyEnquiry({
        propertyId: property.id,
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        message: formData.message,
        channel: 'WHATSAPP',
      });
      setSubmittedRef(data.leadCode);
      setShowWaQuickPrompt(false);
      window.open(data.whatsappUrl || whatsappUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setFormError(err.message || 'Unable to record WhatsApp enquiry.');
    } finally {
      setWhatsappLoading(false);
    }
  };

  const locationDisplay = [property.locality, property.city, property.district, property.state]
    .filter(Boolean)
    .filter((v, i, a) => a.indexOf(v) === i)
    .join(', ');

  return (
    <div className="bg-averon-ivory pb-5">
      {/* Breadcrumb Bar */}
      <div className="bg-averon-offwhite border-bottom border-averon py-3">
        <div className="container d-flex flex-wrap justify-content-between align-items-center gap-2 small">
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb mb-0">
              <li className="breadcrumb-item">
                <Link href="/" className="text-averon-green text-decoration-none">
                  Home
                </Link>
              </li>
              <li className="breadcrumb-item">
                <Link href="/buy-properties" className="text-averon-green text-decoration-none">
                  Buy Properties
                </Link>
              </li>
              <li className="breadcrumb-item active text-averon-muted font-monospace" aria-current="page">
                {property.id}
              </li>
            </ol>
          </nav>

          <Link
            href="/buy-properties"
            className="text-averon-green text-decoration-none d-inline-flex align-items-center gap-1 fw-semibold"
          >
            <ArrowLeft size={14} />
            <span>Back to All Properties</span>
          </Link>
        </div>
      </div>

      <div className="container py-4 py-lg-5">
        {/* Brochure Header + Price Dossier */}
        <div className="row g-4 align-items-end mb-4 pb-3 border-bottom border-averon">
          <div className="col-lg-8">
            <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
              <span className="averon-badge-category">{property.category}</span>
              <span
                className="badge bg-averon-dark text-averon-gold font-monospace border border-averon-gold"
                style={{ fontSize: '0.72rem' }}
              >
                ID: {property.id}
              </span>
              <span className="averon-badge-verified d-inline-flex align-items-center gap-1">
                <CheckCircle2 size={12} />
                {property.verificationBadge}
              </span>
              {property.status !== 'Available' && (
                <span className="badge bg-averon-gold text-dark">{property.status}</span>
              )}
            </div>

            <h1 className="averon-section-title mb-2">{property.title}</h1>

            <p className="text-averon-muted d-flex align-items-center gap-2 mb-0">
              <MapPin size={16} className="text-averon-gold-dark flex-shrink-0" />
              <span>{locationDisplay}</span>
            </p>
          </div>

          <div className="col-lg-4">
            <div
              className="bg-white border border-averon rounded-2 p-4 shadow-sm"
              style={{ borderTop: '2px solid var(--averon-gold)' }}
            >
              <div
                className="text-uppercase text-averon-muted fw-semibold mb-1"
                style={{ fontSize: '0.68rem', letterSpacing: '0.14em' }}
              >
                Asking Price {property.isNegotiable ? '· Negotiable' : ''}
              </div>
              <div className="display-6 font-serif fw-bold text-averon-green tabular-nums lh-sm mb-1">
                {formatIndianCurrency(property.askingPrice, property.priceOnRequest)}
              </div>
              <div className="small text-averon-muted d-flex flex-wrap align-items-center justify-content-between gap-2">
                <span>
                  Measured Area: <strong className="text-dark">{formatArea(property.areaValue, property.areaUnit)}</strong>
                </span>
                {Number(property.areaValue) > 0 && (
                  <Link
                    href={`/land-converter?value=${encodeURIComponent(property.areaValue)}&unit=${encodeURIComponent(property.areaUnit)}`}
                    className="text-averon-green fw-semibold text-decoration-underline"
                    style={{ fontSize: '0.78rem' }}
                  >
                    Convert units
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="row g-4">
          {/* Left Brochure Column */}
          <div className="col-lg-8">
            {/* Gallery Card with Full-Screen Viewing */}
            <div className="bg-white border border-averon rounded-2 p-3 p-md-4 shadow-sm mb-4">
              <div
                className="position-relative rounded-1 overflow-hidden bg-averon-offwhite mb-3"
                style={{ aspectRatio: '16 / 10' }}
              >
                <AnimatePresence mode="wait">
                  <motion.img
                    key={images[activeMediaIndex] + activeMediaIndex}
                    src={resolveMediaUrl(images[activeMediaIndex])}
                    alt={`${property.title} view ${activeMediaIndex + 1}`}
                    initial={{ opacity: 0.35 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0.35 }}
                    transition={{ duration: 0.25 }}
                    className="w-100 h-100 object-fit-cover"
                    style={{ cursor: 'zoom-in' }}
                    onClick={() => setLightboxOpen(true)}
                  />
                </AnimatePresence>

                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="btn btn-sm position-absolute top-0 end-0 m-3 bg-averon-dark bg-opacity-85 text-light border border-averon-gold d-inline-flex align-items-center gap-1"
                  aria-label="Open full-screen property gallery"
                >
                  <Expand size={14} className="text-averon-gold" />
                  <span className="small">Full Screen</span>
                </button>

                {images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={prevImage}
                      className="btn btn-sm position-absolute top-50 start-0 translate-middle-y ms-2 bg-averon-dark bg-opacity-75 text-light rounded-circle p-2 border border-light border-opacity-25"
                      aria-label="Previous property photograph"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      type="button"
                      onClick={nextImage}
                      className="btn btn-sm position-absolute top-50 end-0 translate-middle-y me-2 bg-averon-dark bg-opacity-75 text-light rounded-circle p-2 border border-light border-opacity-25"
                      aria-label="Next property photograph"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </>
                )}

                <span className="badge position-absolute bottom-0 end-0 m-3 bg-averon-dark bg-opacity-80 text-light tabular-nums">
                  {activeMediaIndex + 1} / {images.length}
                </span>
              </div>

              <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
                <div className="d-flex flex-wrap gap-2">
                  {images.map((img, idx) => (
                    <button
                      key={img + idx}
                      type="button"
                      onClick={() => setActiveMediaIndex(idx)}
                      className={`p-0 border rounded-1 overflow-hidden ${
                        activeMediaIndex === idx ? 'border-2 opacity-100' : 'border-averon opacity-65'
                      }`}
                      style={{
                        width: 82,
                        height: 58,
                        borderColor: activeMediaIndex === idx ? 'var(--averon-gold)' : undefined,
                        transition: 'opacity 0.2s ease, border-color 0.2s ease',
                      }}
                      aria-label={`View image ${idx + 1}`}
                    >
                      <img src={resolveMediaUrl(img)} alt="" className="w-100 h-100 object-fit-cover" />
                    </button>
                  ))}
                </div>

                {property.hasVideoWalkthrough && (
                  <button
                    type="button"
                    onClick={handleWhatsAppEnquiry}
                    className="btn btn-averon-outline btn-sm d-inline-flex align-items-center gap-2"
                  >
                    <PlayCircle size={15} />
                    <span>Request Video Walkthrough</span>
                  </button>
                )}
              </div>
            </div>

            {/* Specifications Grid */}
            <div className="bg-white border border-averon rounded-2 p-4 shadow-sm mb-4">
              <span className="averon-eyebrow">Site &amp; Infrastructure</span>
              <h2 className="h3 font-serif text-averon-green mb-3">Property Specifications &amp; Facilities</h2>
              <div className="row g-3">
                <div className="col-sm-6 col-md-4">
                  <div className="p-3 bg-averon-ivory border border-averon rounded-1 h-100">
                    <div className="small text-averon-muted d-flex align-items-center gap-1 mb-1">
                      <Maximize2 size={14} className="text-averon-gold-dark" />
                      <span>Measured Area</span>
                    </div>
                    <div className="fw-semibold text-averon-green">
                      {formatArea(property.areaValue, property.areaUnit)}
                    </div>
                  </div>
                </div>

                <div className="col-sm-6 col-md-4">
                  <div className="p-3 bg-averon-ivory border border-averon rounded-1 h-100">
                    <div className="small text-averon-muted d-flex align-items-center gap-1 mb-1">
                      <Route size={14} className="text-averon-gold-dark" />
                      <span>Road Accessibility</span>
                    </div>
                    <div className="fw-semibold">{property.roadAccess}</div>
                    {property.roadWidth && <div className="small text-averon-muted">{property.roadWidth}</div>}
                  </div>
                </div>

                <div className="col-sm-6 col-md-4">
                  <div className="p-3 bg-averon-ivory border border-averon rounded-1 h-100">
                    <div className="small text-averon-muted d-flex align-items-center gap-1 mb-1">
                      <Droplets size={14} className="text-averon-gold-dark" />
                      <span>Water Availability</span>
                    </div>
                    <div className="fw-semibold">{property.waterFacility}</div>
                  </div>
                </div>

                <div className="col-sm-6 col-md-4">
                  <div className="p-3 bg-averon-ivory border border-averon rounded-1 h-100">
                    <div className="small text-averon-muted d-flex align-items-center gap-1 mb-1">
                      <Zap size={14} className="text-averon-gold-dark" />
                      <span>Electricity</span>
                    </div>
                    <div className="fw-semibold">{property.electricityFacility}</div>
                  </div>
                </div>

                <div className="col-sm-6 col-md-4">
                  <div className="p-3 bg-averon-ivory border border-averon rounded-1 h-100">
                    <div className="small text-averon-muted d-flex align-items-center gap-1 mb-1">
                      <Mountain size={14} className="text-averon-gold-dark" />
                      <span>Terrain &amp; Boundary</span>
                    </div>
                    <div className="fw-semibold">{property.terrain}</div>
                    {property.boundaryStatus && (
                      <div className="small text-averon-muted">{property.boundaryStatus}</div>
                    )}
                  </div>
                </div>

                <div className="col-sm-6 col-md-4">
                  <div className="p-3 bg-averon-ivory border border-averon rounded-1 h-100">
                    <div className="small text-averon-muted d-flex align-items-center gap-1 mb-1">
                      <Compass size={14} className="text-averon-gold-dark" />
                      <span>Nearby Landmarks</span>
                    </div>
                    <div className="fw-semibold">{property.nearbyLandmarks}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Editorial Overview */}
            <div className="bg-white border border-averon rounded-2 p-4 shadow-sm mb-4">
              <span className="averon-eyebrow">Editorial Dossier</span>
              <h2 className="h3 font-serif text-averon-green mb-3">Property Overview</h2>
              <p className="text-dark mb-3" style={{ lineHeight: 1.75 }}>
                {property.description}
              </p>
              <div className="d-flex flex-wrap gap-2">
                {property.features?.map((feat) => (
                  <span key={feat} className="averon-feature-pill">
                    {feat}
                  </span>
                ))}
              </div>
            </div>

            {/* Verification & Advisory Protocol */}
            <div className="bg-white border border-averon rounded-2 p-4 shadow-sm mb-4">
              <h2 className="h4 font-serif text-averon-green mb-3 d-flex align-items-center gap-2">
                <FileCheck2 size={20} className="text-averon-gold-dark" />
                <span>Verification &amp; Advisory Protocol</span>
              </h2>
              <div className="row g-3">
                <div className="col-md-6">
                  <div className="p-3 border border-averon rounded-1 h-100 bg-averon-ivory">
                    <div className="small text-averon-muted mb-1">AVERON Review Status</div>
                    <div className="fw-semibold text-averon-green">{property.verificationBadge}</div>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="p-3 border border-averon rounded-1 h-100 bg-averon-ivory">
                    <div className="small text-averon-muted mb-1">Document Review Status</div>
                    <div className="fw-semibold text-dark">{property.documentReviewStatus}</div>
                  </div>
                </div>
              </div>
              <p className="small text-averon-muted mt-3 mb-0 d-flex align-items-start gap-2">
                <ShieldCheck size={16} className="text-averon-green flex-shrink-0 mt-1" />
                <span>
                  To safeguard owner privacy and transaction integrity, AVERON never displays private owner phone
                  numbers, email addresses, or title documents publicly. Listing information review confirms submission
                  completeness only; independent legal and revenue-record due diligence is facilitated during formal
                  buyer engagement.
                </span>
              </p>
            </div>

            <PropertyMapSection property={property} whatsappUrl={whatsappUrl} />
          </div>

          {/* Right Sticky Enquiry Card */}
          <div className="col-lg-4">
            <div
              id="property-enquiry-form"
              className="bg-white border border-averon rounded-2 p-4 shadow-sm averon-sticky-sidebar"
              style={{ borderTop: '2px solid var(--averon-gold)' }}
            >
              <span className="averon-eyebrow">Centralised Advisory Desk</span>
              <h2 className="h4 font-serif text-averon-green mb-2">Enquire About This Property</h2>
              <p className="small text-averon-muted mb-3">
                All enquiries are handled confidentially by AVERON Property Consultants and recorded in the AVERON CRM.
              </p>

              {submittedRef ? (
                <div className="alert alert-success border border-averon-gold bg-averon-ivory text-averon-green">
                  <h3 className="h6 fw-bold mb-1">Enquiry Recorded ({submittedRef})</h3>
                  <p className="small mb-3">
                    Thank you, {formData.name}. Your enquiry for <strong>{property.id}</strong> has been logged in our
                    CRM and an AVERON consultant will reach out shortly.
                  </p>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-averon-primary btn-sm w-100 d-inline-flex align-items-center justify-content-center gap-2"
                  >
                    <MessageCircle size={15} />
                    <span>Open AVERON WhatsApp Chat</span>
                  </a>
                </div>
              ) : (
                <form onSubmit={handleEnquirySubmit} className="d-flex flex-column gap-3">
                  {formError && <div className="alert alert-danger small py-2 mb-0">{formError}</div>}

                  {showWaQuickPrompt && (
                    <div className="alert alert-warning small py-2 mb-0">
                      Enter your name and phone number below so AVERON records your enquiry before opening WhatsApp.{' '}
                      <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="fw-semibold text-dark">
                        Or open WhatsApp directly &rarr;
                      </a>
                    </div>
                  )}

                  <div>
                    <label htmlFor="enq-name" className="form-label small fw-semibold mb-1">
                      Full Name *
                    </label>
                    <input
                      id="enq-name"
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="Your full name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="enq-phone" className="form-label small fw-semibold mb-1">
                      Phone / WhatsApp Number *
                    </label>
                    <input
                      id="enq-phone"
                      type="tel"
                      className="form-control form-control-sm"
                      placeholder="+91 98XXX XXXXX"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="enq-email" className="form-label small fw-semibold mb-1">
                      Email Address
                    </label>
                    <input
                      id="enq-email"
                      type="email"
                      className="form-control form-control-sm"
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>

                  <div>
                    <label htmlFor="enq-msg" className="form-label small fw-semibold mb-1">
                      Enquiry Note
                    </label>
                    <textarea
                      id="enq-msg"
                      rows={3}
                      className="form-control form-control-sm"
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn btn-averon-primary d-inline-flex align-items-center justify-content-center gap-2"
                  >
                    {submitting ? <Loader2 size={15} /> : <Send size={15} />}
                    <span>{submitting ? 'Recording Enquiry...' : 'Submit Property Enquiry'}</span>
                  </button>

                  <div className="text-center small text-averon-muted">or record &amp; continue via WhatsApp</div>

                  <button
                    type="button"
                    disabled={whatsappLoading}
                    onClick={handleWhatsAppEnquiry}
                    className="btn btn-averon-gold d-inline-flex align-items-center justify-content-center gap-2"
                  >
                    {whatsappLoading ? <Loader2 size={16} /> : <MessageCircle size={16} />}
                    <span>{whatsappLoading ? 'Connecting...' : 'WhatsApp AVERON Desk'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Similar Properties */}
        {similarProperties.length > 0 && (
          <section className="mt-5 pt-4 border-top border-averon">
            <span className="averon-eyebrow">More Approved Listings</span>
            <h2 className="averon-section-title mb-4">Similar Properties</h2>
            <div className="row g-4">
              {similarProperties.map((item) => (
                <div key={item.id} className="col-md-6 col-lg-4">
                  <PropertyCard property={item} />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Mobile Sticky Bottom Enquiry CTA */}
      <div className="d-lg-none averon-mobile-sticky-cta">
        <div className="d-flex align-items-center justify-content-between gap-2">
          <div>
            <div className="text-averon-muted font-monospace" style={{ fontSize: '0.68rem' }}>
              {property.id}
            </div>
            <div className="fw-bold text-averon-green font-serif tabular-nums">
              {formatIndianCurrency(property.askingPrice, property.priceOnRequest)}
            </div>
          </div>
          <div className="d-flex gap-2">
            <a href="#property-enquiry-form" className="btn btn-averon-primary btn-sm px-3">
              Enquire
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-averon-gold btn-sm px-3 d-inline-flex align-items-center gap-1"
            >
              <MessageCircle size={14} />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </div>

      {/* Full-Screen Gallery Lightbox */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="position-fixed top-0 start-0 w-100 h-100 d-flex flex-column justify-content-between p-3 p-md-4"
            style={{ zIndex: 1060, backgroundColor: 'rgba(11, 28, 22, 0.96)' }}
            role="dialog"
            aria-modal="true"
            aria-label="Full-screen property gallery"
          >
            <div className="d-flex justify-content-between align-items-center text-light">
              <div>
                <span className="small text-averon-gold font-monospace me-2">{property.id}</span>
                <span className="small text-light text-opacity-85 d-none d-sm-inline">{property.title}</span>
              </div>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                className="btn btn-sm btn-averon-outline-light d-inline-flex align-items-center gap-1 px-3"
              >
                <X size={16} />
                <span>Close</span>
              </button>
            </div>

            <div className="position-relative flex-grow-1 d-flex align-items-center justify-content-center my-3 overflow-hidden">
              <img
                src={resolveMediaUrl(images[activeMediaIndex])}
                alt={`${property.title} full view ${activeMediaIndex + 1}`}
                className="rounded-1 object-fit-contain"
                style={{ maxHeight: '76vh', maxWidth: '100%' }}
              />

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={prevImage}
                    className="btn position-absolute start-0 ms-2 bg-averon-dark text-light border border-averon-gold rounded-circle p-2"
                    aria-label="Previous image"
                  >
                    <ChevronLeft size={22} />
                  </button>
                  <button
                    type="button"
                    onClick={nextImage}
                    className="btn position-absolute end-0 me-2 bg-averon-dark text-light border border-averon-gold rounded-circle p-2"
                    aria-label="Next image"
                  >
                    <ChevronRight size={22} />
                  </button>
                </>
              )}
            </div>

            <div className="d-flex flex-column align-items-center gap-2">
              <div className="small text-averon-gold tabular-nums">
                Image {activeMediaIndex + 1} of {images.length}
              </div>
              <div className="d-flex flex-wrap justify-content-center gap-2">
                {images.map((img, idx) => (
                  <button
                    key={img + idx}
                    type="button"
                    onClick={() => setActiveMediaIndex(idx)}
                    className={`p-0 border rounded-1 overflow-hidden ${
                      activeMediaIndex === idx ? 'border-2 opacity-100' : 'opacity-50'
                    }`}
                    style={{
                      width: 64,
                      height: 46,
                      borderColor: activeMediaIndex === idx ? 'var(--averon-gold)' : 'rgba(255,255,255,0.2)',
                    }}
                    aria-label={`Select gallery image ${idx + 1}`}
                  >
                    <img src={resolveMediaUrl(img)} alt="" className="w-100 h-100 object-fit-cover" />
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
