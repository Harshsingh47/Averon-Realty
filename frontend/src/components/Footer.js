import Link from 'next/link';
import { Mail, MapPin, MessageCircle, ShieldCheck } from 'lucide-react';
import { SITE_CONFIG, buildWhatsAppUrl } from '@/lib/config';

export default function Footer() {
  const whatsappHref = buildWhatsAppUrl({
    customMessage: 'Hello AVERON Property Consultants, I would like advisory assistance on buying or selling a property.',
  });

  return (
    <footer
      className="bg-averon-dark text-light pt-5 mt-auto averon-footer-safe"
      style={{ borderTop: '1.5px solid rgba(195, 165, 104, 0.45)' }}
    >
      <div className="container pt-3">
        <div className="row g-4 g-lg-5 pb-5 border-bottom border-light border-opacity-10">
          {/* Column 1: Brand & Consultancy Mandate */}
          <div className="col-lg-4 pe-lg-4">
            <Link href="/" className="d-inline-block mb-3">
              <img
                src="/images/averon-logo-light.svg"
                alt="AVERON Property Consultants"
                height={42}
                style={{ width: 'auto' }}
              />
            </Link>
            <p className="small text-light text-opacity-75 mb-3" style={{ lineHeight: 1.7 }}>
              AVERON Property Consultants is a boutique real estate advisory dedicated exclusively to buying and selling
              land, residential plots, villas, cottages, hotels, resorts, orchards, and commercial assets across Himachal
              Pradesh and the Chandigarh Tricity region.
            </p>
            <div className="d-inline-flex align-items-center gap-2 small text-averon-gold">
              <ShieldCheck size={15} />
              <span>Exclusively Buying &amp; Selling — Zero Rental Listings</span>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="col-6 col-md-4 col-lg-2">
            <h6
              className="text-uppercase text-averon-gold fw-semibold mb-3"
              style={{ fontSize: '0.7rem', letterSpacing: '0.16em' }}
            >
              Quick Links
            </h6>
            <ul className="list-unstyled small d-flex flex-column gap-2 mb-0">
              <li>
                <Link href="/" className="link-light link-opacity-75 link-opacity-100-hover text-decoration-none">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/buy-properties" className="link-light link-opacity-75 link-opacity-100-hover text-decoration-none">
                  Buy Properties
                </Link>
              </li>
              <li>
                <Link href="/buy-properties#categories" className="link-light link-opacity-75 link-opacity-100-hover text-decoration-none">
                  Property Categories
                </Link>
              </li>
              <li>
                <Link href="/list-your-property" className="link-light link-opacity-75 link-opacity-100-hover text-decoration-none">
                  List Your Property
                </Link>
              </li>
              <li>
                <Link href="/about" className="link-light link-opacity-75 link-opacity-100-hover text-decoration-none">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="link-light link-opacity-75 link-opacity-100-hover text-decoration-none">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/login" className="link-light link-opacity-75 link-opacity-100-hover text-decoration-none">
                  Owner / Agent Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Property Categories */}
          <div className="col-6 col-md-4 col-lg-3">
            <h6
              className="text-uppercase text-averon-gold fw-semibold mb-3"
              style={{ fontSize: '0.7rem', letterSpacing: '0.16em' }}
            >
              Property Categories
            </h6>
            <ul className="list-unstyled small d-flex flex-column gap-2 mb-0">
              <li>
                <Link href="/land-and-plots" className="link-light link-opacity-75 link-opacity-100-hover text-decoration-none">
                  Land &amp; Plots
                </Link>
              </li>
              <li>
                <Link href="/villas-and-cottages" className="link-light link-opacity-75 link-opacity-100-hover text-decoration-none">
                  Villas &amp; Cottages
                </Link>
              </li>
              <li>
                <Link href="/hotels-and-resorts" className="link-light link-opacity-75 link-opacity-100-hover text-decoration-none">
                  Hotels &amp; Resorts
                </Link>
              </li>
              <li>
                <Link href="/commercial-properties" className="link-light link-opacity-75 link-opacity-100-hover text-decoration-none">
                  Commercial Properties
                </Link>
              </li>
              <li>
                <Link href="/residential-properties" className="link-light link-opacity-75 link-opacity-100-hover text-decoration-none">
                  Residential Houses &amp; Apartments
                </Link>
              </li>
              <li>
                <Link
                  href="/land-and-plots?category=Orchards+and+Estates"
                  className="link-light link-opacity-75 link-opacity-100-hover text-decoration-none"
                >
                  Orchards &amp; Agricultural Estates
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Service Markets */}
          <div className="col-md-4 col-lg-3">
            <h6
              className="text-uppercase text-averon-gold fw-semibold mb-3"
              style={{ fontSize: '0.7rem', letterSpacing: '0.16em' }}
            >
              Advisory Desk &amp; Markets
            </h6>
            <div className="d-flex flex-wrap gap-1 mb-3">
              {SITE_CONFIG.featuredLocations.map((loc) => (
                <Link
                  key={loc.slug}
                  href={`/locations/${loc.slug}`}
                  className="badge bg-transparent border border-light border-opacity-25 text-light text-decoration-none fw-normal px-2 py-1"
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
                <Mail size={14} className="text-averon-gold" />
                <span>{SITE_CONFIG.officialEmail}</span>
              </a>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-averon-gold btn-sm d-inline-flex align-items-center justify-content-center gap-2 mt-2"
              >
                <MessageCircle size={14} />
                <span>WhatsApp Advisory Desk</span>
              </a>
            </div>

            <div className="d-flex gap-3 mt-3 pt-1 small">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="link-light link-opacity-75 link-opacity-100-hover text-decoration-none"
                aria-label="AVERON Instagram"
              >
                Instagram
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                className="link-light link-opacity-75 link-opacity-100-hover text-decoration-none"
                aria-label="AVERON LinkedIn"
              >
                LinkedIn
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="link-light link-opacity-75 link-opacity-100-hover text-decoration-none"
                aria-label="AVERON Facebook"
              >
                Facebook
              </a>
            </div>
          </div>
        </div>

        {/* Legal & Disclosure Bottom Bar */}
        <div className="d-flex flex-column flex-lg-row justify-content-between align-items-start align-items-lg-center pt-4 gap-3 small text-light text-opacity-60">
          <div>
            <div>&copy; {new Date().getFullYear()} AVERON Property Consultants. All rights reserved.</div>
            <div style={{ fontSize: '0.73rem' }}>
              Listing information is reviewed internally prior to publication; independent legal due diligence is facilitated during formal buyer engagement.
            </div>
          </div>
          <div className="d-flex gap-4 flex-shrink-0">
            <Link href="/privacy-policy" className="link-light link-opacity-75 link-opacity-100-hover text-decoration-none">
              Privacy Policy
            </Link>
            <Link href="/terms-and-conditions" className="link-light link-opacity-75 link-opacity-100-hover text-decoration-none">
              Terms and Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
