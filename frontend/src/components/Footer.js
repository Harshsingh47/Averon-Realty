import Link from 'next/link';
import { Mail, MapPin, MessageCircle, ShieldCheck } from 'lucide-react';
import { SITE_CONFIG, buildWhatsAppUrl } from '@/lib/config';

export default function Footer() {
  const whatsappHref = buildWhatsAppUrl({
    customMessage: 'Hello AVERON team, I would like to discuss buying or selling a property.',
  });

  return (
    <footer
      className="bg-averon-charcoal text-light pt-5 pb-4 mt-auto"
      style={{ borderTop: '2px solid rgba(197, 160, 89, 0.55)' }}
    >
      <div className="container pt-2">
        <div className="row g-4 pb-4 border-bottom border-secondary border-opacity-25">
          {/* Brand Column */}
          <div className="col-lg-4 pe-lg-4">
            <Link href="/" className="d-inline-block mb-3">
              <img
                src="/images/averon-logo-light.svg"
                alt="AVERON Property Consultants"
                height={46}
                style={{ width: 'auto' }}
              />
            </Link>
            <p className="small text-light text-opacity-75 mb-3">
              AVERON Property Consultants is a dedicated real estate consultancy for property buying and selling across
              Himachal Pradesh, Chandigarh, Mohali, and Panchkula. We connect qualified buyers and verified property
              listings through transparent, centralised advisory.
            </p>
            <div className="d-inline-flex align-items-center gap-2 small text-averon-gold">
              <ShieldCheck size={16} />
              <span>Exclusively Buying &amp; Selling — Zero Rental Listings</span>
            </div>
          </div>

          {/* Navigation */}
          <div className="col-6 col-md-4 col-lg-2">
            <h6 className="text-uppercase small fw-bold letter-spacing-1 text-averon-gold mb-3">Navigation</h6>
            <ul className="list-unstyled small d-flex flex-column gap-2 mb-0">
              <li><Link href="/" className="link-light link-opacity-75 link-opacity-100-hover text-decoration-none">Home</Link></li>
              <li><Link href="/buy-properties" className="link-light link-opacity-75 link-opacity-100-hover text-decoration-none">Buy Properties</Link></li>
              <li><Link href="/list-your-property" className="link-light link-opacity-75 link-opacity-100-hover text-decoration-none">List Your Property</Link></li>
              <li><Link href="/about" className="link-light link-opacity-75 link-opacity-100-hover text-decoration-none">About AVERON</Link></li>
              <li><Link href="/contact" className="link-light link-opacity-75 link-opacity-100-hover text-decoration-none">Contact Us</Link></li>
              <li><Link href="/login" className="link-light link-opacity-75 link-opacity-100-hover text-decoration-none">Owner / Agent Login</Link></li>
            </ul>
          </div>

          {/* Property Categories */}
          <div className="col-6 col-md-4 col-lg-3">
            <h6 className="text-uppercase small fw-bold text-averon-gold mb-3">Property Categories</h6>
            <ul className="list-unstyled small d-flex flex-column gap-2 mb-0">
              <li><Link href="/land-and-plots" className="link-light link-opacity-75 link-opacity-100-hover text-decoration-none">Land &amp; Residential Plots</Link></li>
              <li><Link href="/villas-and-cottages" className="link-light link-opacity-75 link-opacity-100-hover text-decoration-none">Villas &amp; Cottages</Link></li>
              <li><Link href="/hotels-and-resorts" className="link-light link-opacity-75 link-opacity-100-hover text-decoration-none">Hotels &amp; Resorts</Link></li>
              <li><Link href="/residential-properties" className="link-light link-opacity-75 link-opacity-100-hover text-decoration-none">Residential Houses &amp; Apartments</Link></li>
              <li><Link href="/commercial-properties" className="link-light link-opacity-75 link-opacity-100-hover text-decoration-none">Commercial Properties</Link></li>
              <li><Link href="/land-and-plots?category=Orchards+and+Estates" className="link-light link-opacity-75 link-opacity-100-hover text-decoration-none">Orchards &amp; Agricultural Estates</Link></li>
            </ul>
          </div>

          {/* Service Locations & Contact */}
          <div className="col-md-4 col-lg-3">
            <h6 className="text-uppercase small fw-bold text-averon-gold mb-3">Service Markets &amp; Contact</h6>
            <div className="d-flex flex-wrap gap-1 mb-3">
              {SITE_CONFIG.featuredLocations.map((loc) => (
                <Link
                  key={loc.slug}
                  href={`/locations/${loc.slug}`}
                  className="badge bg-dark border border-secondary border-opacity-50 text-light text-decoration-none fw-normal px-2 py-1"
                >
                  <MapPin size={10} className="me-1 text-averon-gold" />
                  {loc.name}
                </Link>
              ))}
            </div>

            <div className="d-flex flex-column gap-2 small">
              <a
                href={`mailto:${SITE_CONFIG.officialEmail}`}
                className="link-light link-opacity-85 text-decoration-none d-inline-flex align-items-center gap-2"
              >
                <Mail size={15} className="text-averon-gold" />
                <span>{SITE_CONFIG.officialEmail}</span>
              </a>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-averon-gold btn-sm d-inline-flex align-items-center justify-content-center gap-2 mt-1 w-fit"
              >
                <MessageCircle size={15} />
                <span>Enquire on WhatsApp</span>
              </a>
            </div>

            <div className="d-flex gap-3 mt-3 small">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="link-light link-opacity-75 text-decoration-none"
                aria-label="AVERON Instagram"
              >
                Instagram
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                className="link-light link-opacity-75 text-decoration-none"
                aria-label="AVERON LinkedIn"
              >
                LinkedIn
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="link-light link-opacity-75 text-decoration-none"
                aria-label="AVERON Facebook"
              >
                Facebook
              </a>
            </div>
          </div>
        </div>

        {/* Legal Bottom Row */}
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-center pt-3 gap-2 small text-light text-opacity-60">
          <div>
            &copy; {new Date().getFullYear()} AVERON Property Consultants. All rights reserved.
          </div>
          <div className="d-flex gap-4">
            <Link href="/privacy-policy" className="link-light link-opacity-75 text-decoration-none">
              Privacy Policy
            </Link>
            <Link href="/terms-and-conditions" className="link-light link-opacity-75 text-decoration-none">
              Terms and Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
