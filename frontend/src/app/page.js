import Link from 'next/link';
import {
  ArrowRight,
  Building,
  CalendarCheck2,
  CheckCircle2,
  Compass,
  FileCheck2,
  Handshake,
  Layers,
  MapPin,
  MessageCircle,
  MessageSquareQuote,
  PhoneCall,
  PlusCircle,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import PropertyCard from '@/components/PropertyCard';
import PropertySearchBar from '@/components/PropertySearchBar';
import { CATEGORY_GROUPS } from '@/data/properties';
import { SITE_CONFIG, buildWhatsAppUrl } from '@/lib/config';
import { fetchPublicProperties, fetchPublishedTestimonials } from '@/lib/api';

export const dynamic = 'force-dynamic';

export const metadata = {
  alternates: { canonical: '/' },
};

const WHY_CHOOSE_ITEMS = [
  {
    icon: UserCheck,
    title: 'Professional Property Assistance',
    text: 'Structured advisory from initial shortlisting through private inspection and transaction coordination.',
  },
  {
    icon: Layers,
    title: 'Multiple Property Categories',
    text: 'Focused expertise across land, plots, villas, cottages, orchards, hotels, resorts, and commercial holdings.',
  },
  {
    icon: FileCheck2,
    title: 'Verified Listing Information',
    text: 'Every externally submitted property undergoes AVERON listing review and information checks prior to publication.',
  },
  {
    icon: Compass,
    title: 'Dedicated Buyer Support',
    text: 'Single-point buyer representation without exposing private owner contacts or unvetted claims.',
  },
  {
    icon: Handshake,
    title: 'Transparent Communication',
    text: 'Clear discussion of pricing expectations, site utilities, road access, and documented terms.',
  },
  {
    icon: CalendarCheck2,
    title: 'Property Visit Coordination',
    text: 'Scheduled, accompanied site inspections arranged cleanly across Himachal Pradesh and Chandigarh Tricity.',
  },
];

const BUYER_STEPS = [
  { step: '01', title: 'Discover', text: 'Browse curated land, homes, villas, resorts, and commercial assets.' },
  { step: '02', title: 'Enquire', text: 'Submit your requirement or connect directly via AVERON WhatsApp.' },
  { step: '03', title: 'Connect', text: 'Discuss property specifications, access, and price alignment with our advisor.' },
  { step: '04', title: 'Visit', text: 'Complete an accompanied, scheduled site visit coordinated by AVERON.' },
  { step: '05', title: 'Purchase', text: 'Proceed through structured negotiation and documented transaction closure.' },
];

const SELLER_STEPS = [
  { step: '01', title: 'Submit', text: 'Share property details, facilities, and photographs via our 5-step portal.' },
  { step: '02', title: 'Review', text: 'AVERON reviews ownership declarations, specifications, and site clarity.' },
  { step: '03', title: 'Approve', text: 'Approved listings are prepared with clean, privacy-protected presentation.' },
  { step: '04', title: 'Market', text: 'Published across AVERON channels without disclosing your personal phone number.' },
  { step: '05', title: 'Connect with Buyers', text: 'AVERON qualifies buyers and coordinates inspections and closing.' },
];

export default async function HomePage() {
  const [featuredRes, recentRes, testimonials] = await Promise.all([
    fetchPublicProperties({ featured: 'true', sort: 'recent', limit: 3 }),
    fetchPublicProperties({ sort: 'recent', limit: 6 }),
    fetchPublishedTestimonials(),
  ]);

  const featuredProperties = featuredRes.items || [];
  const recentProperties = recentRes.items || [];

  const whatsappGeneralHref = buildWhatsAppUrl({
    customMessage: 'Hello AVERON Property Consultants, I would like advisory assistance on buying or selling a property.',
  });

  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    name: SITE_CONFIG.businessName,
    url: SITE_CONFIG.siteUrl,
    email: SITE_CONFIG.officialEmail,
    areaServed: SITE_CONFIG.markets,
    description:
      'Real estate and property consultancy exclusively for buying and selling land, plots, villas, cottages, hotels, resorts, orchards, and commercial properties.',
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
      />
      {/* SECTION 1 & SECTION 2: HERO + PROPERTY SEARCH */}
      <section className="averon-hero">
        <div className="averon-hero-bg" aria-hidden="true" />
        <div className="averon-hero-overlay" aria-hidden="true" />

        <div className="container averon-hero-content averon-animate-fade">
          <div className="row align-items-center g-4 g-xl-5 mb-4 mb-lg-5">
            <div className="col-lg-8">
              <span className="averon-eyebrow averon-eyebrow-light">
                Himachal Pradesh · Chandigarh · Mohali · Panchkula
              </span>
              <h1 className="averon-hero-title mb-3">
                Find the Right Property.
                <span className="averon-hero-title-accent">Make the Right Move.</span>
              </h1>
              <p className="lead text-light text-opacity-90 mb-4" style={{ maxWidth: '610px', fontSize: '1.12rem' }}>
                Discover land, villas, hotels, resorts and commercial properties with AVERON Property Consultants.
              </p>

              <div className="d-flex flex-wrap gap-3">
                <Link href="/buy-properties" className="btn btn-averon-gold d-inline-flex align-items-center gap-2 px-4">
                  <span>Buy Property</span>
                  <ArrowRight size={16} />
                </Link>
                <Link
                  href="/list-your-property"
                  className="btn btn-averon-outline-light d-inline-flex align-items-center gap-2 px-4"
                >
                  <PlusCircle size={16} />
                  <span>List Your Property</span>
                </Link>
              </div>
            </div>

            <div className="col-lg-4 d-none d-lg-block">
              <div className="averon-hero-mandate-card p-4 text-light">
                <div className="d-flex align-items-center justify-content-between pb-3 mb-3 border-bottom border-light border-opacity-15">
                  <span className="small text-uppercase text-averon-gold fw-bold" style={{ letterSpacing: '0.14em', fontSize: '0.7rem' }}>
                    Consultancy Mandate
                  </span>
                  <ShieldCheck size={18} className="text-averon-gold" />
                </div>
                <ul className="list-unstyled d-flex flex-column gap-3 mb-0 small text-light text-opacity-85">
                  <li className="d-flex gap-2 align-items-start">
                    <CheckCircle2 size={15} className="text-averon-gold flex-shrink-0 mt-1" />
                    <span>Exclusively focused on property acquisitions and sales — zero rental noise.</span>
                  </li>
                  <li className="d-flex gap-2 align-items-start">
                    <CheckCircle2 size={15} className="text-averon-gold flex-shrink-0 mt-1" />
                    <span>Every external submission passes AVERON review prior to publication.</span>
                  </li>
                  <li className="d-flex gap-2 align-items-start">
                    <CheckCircle2 size={15} className="text-averon-gold flex-shrink-0 mt-1" />
                    <span>Private owner contacts stay protected with single-point advisor coordination.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* SECTION 2: PROPERTY SEARCH */}
          <div id="property-search">
            <PropertySearchBar variant="hero" />
          </div>
        </div>
      </section>

      {/* SECTION 3: PROPERTY CATEGORIES */}
      <section className="py-5 bg-averon-ivory">
        <div className="container py-3">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4 gap-3">
            <div>
              <span className="averon-eyebrow">Curated Asset Classes</span>
              <h2 className="averon-section-title mb-2">Explore Property Categories</h2>
              <div className="averon-divider" />
            </div>
            <Link href="/buy-properties" className="btn btn-averon-outline btn-sm d-inline-flex align-items-center gap-2">
              <span>View All Properties</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="row g-4">
            {CATEGORY_GROUPS.map((cat) => (
              <div key={cat.slug} className="col-md-6 col-lg-4">
                <Link href={cat.route} className="averon-category-card">
                  <img src={cat.image} alt={cat.title} loading="lazy" />
                  <div className="averon-category-overlay">
                    <span className="small text-averon-gold text-uppercase fw-semibold mb-1" style={{ fontSize: '0.7rem', letterSpacing: '0.12em' }}>
                      Buy &amp; Sell Advisory
                    </span>
                    <h3 className="h4 font-serif text-white fw-semibold mb-1">{cat.title}</h3>
                    <p className="small text-light text-opacity-85 mb-2">{cat.description}</p>
                    <span className="small text-averon-gold d-inline-flex align-items-center gap-1 fw-semibold">
                      <span>Explore Category</span>
                      <ArrowRight size={14} />
                    </span>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: FEATURED PROPERTIES */}
      <section className="py-5 bg-averon-offwhite border-top border-bottom border-averon">
        <div className="container py-3">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4 gap-3">
            <div>
              <span className="averon-eyebrow">Selected Mandates</span>
              <h2 className="averon-section-title mb-2">Featured Properties</h2>
              <div className="averon-divider" />
            </div>
            <Link
              href="/buy-properties?featured=true"
              className="btn btn-averon-outline btn-sm d-inline-flex align-items-center gap-2"
            >
              <span>All Featured Listings</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="row g-4">
            {featuredProperties.map((property) => (
              <div key={property.id} className="col-md-6 col-lg-4">
                <PropertyCard property={property} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5: RECENTLY ADDED PROPERTIES */}
      <section className="py-5 bg-averon-ivory">
        <div className="container py-3">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4 gap-3">
            <div>
              <span className="averon-eyebrow">Latest Approved Listings</span>
              <h2 className="averon-section-title mb-2">Recently Added Properties</h2>
              <div className="averon-divider" />
            </div>
            <Link href="/buy-properties" className="btn btn-averon-primary btn-sm d-inline-flex align-items-center gap-2">
              <span>Search All Listings</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="row g-4">
            {recentProperties.map((property) => (
              <div key={property.id} className="col-md-6 col-lg-4">
                <PropertyCard property={property} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6: WHY CHOOSE AVERON */}
      <section className="py-5 bg-averon-atelier">
        <div className="container py-3">
          <div className="row mb-5 align-items-end">
            <div className="col-lg-7">
              <span className="averon-eyebrow averon-eyebrow-light">Our Consultancy Standard</span>
              <h2 className="averon-section-title text-white mb-2">Why Choose AVERON</h2>
              <div className="averon-divider mb-3" />
              <p className="text-light text-opacity-80 mb-0">
                Built around disciplined property review, transparent communication, and coordinated buyer-seller
                advisory across Himachal Pradesh and the Chandigarh Tricity region.
              </p>
            </div>
          </div>

          <div className="row g-4">
            {WHY_CHOOSE_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              const numLabel = String(idx + 1).padStart(2, '0');
              return (
                <div key={item.title} className="col-md-6 col-lg-4">
                  <div className="averon-pillar-card">
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <div
                        className="d-inline-flex align-items-center justify-content-center rounded-2 border border-averon-gold"
                        style={{ width: 46, height: 46, backgroundColor: 'rgba(197, 160, 89, 0.14)' }}
                      >
                        <Icon size={21} className="text-averon-gold" />
                      </div>
                      <span className="averon-pillar-numeral">{numLabel}</span>
                    </div>
                    <h3 className="h4 font-serif text-white fw-semibold mb-2">{item.title}</h3>
                    <p className="small text-light text-opacity-75 mb-0">{item.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 7: HOW IT WORKS */}
      <section className="py-5 bg-averon-offwhite border-bottom border-averon">
        <div className="container py-3">
          <div className="text-center mb-5">
            <span className="averon-eyebrow">Structured Workflow</span>
            <h2 className="averon-section-title mb-2">How AVERON Works</h2>
            <div className="averon-divider mx-auto" />
          </div>

          <div className="row g-4">
            {/* Buyers Flow */}
            <div className="col-lg-6">
              <div className="bg-white border border-averon rounded-3 p-4 p-md-5 h-100 shadow-sm">
                <div className="d-flex align-items-center justify-content-between mb-4 pb-3 border-bottom border-averon">
                  <div>
                    <span className="averon-eyebrow mb-1">For Property Buyers</span>
                    <h3 className="h3 font-serif text-averon-green mb-0">Acquisition Journey</h3>
                  </div>
                  <Building size={26} className="text-averon-gold" />
                </div>

                <div className="d-flex flex-column gap-4">
                  {BUYER_STEPS.map((item) => (
                    <div key={item.step} className="d-flex gap-3 align-items-start averon-step-row">
                      <span
                        className="badge rounded-pill px-2 py-2 flex-shrink-0 position-relative z-1 tabular-nums"
                        style={{ backgroundColor: 'var(--averon-green)', color: 'var(--averon-gold)', minWidth: 36 }}
                      >
                        {item.step}
                      </span>
                      <div>
                        <h4 className="h6 fw-bold text-averon-green mb-1 font-sans">{item.title}</h4>
                        <p className="small text-averon-muted mb-0">{item.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sellers Flow */}
            <div className="col-lg-6">
              <div className="bg-white border border-averon rounded-3 p-4 p-md-5 h-100 shadow-sm">
                <div className="d-flex align-items-center justify-content-between mb-4 pb-3 border-bottom border-averon">
                  <div>
                    <span className="averon-eyebrow mb-1">For Property Owners &amp; Brokers</span>
                    <h3 className="h3 font-serif text-averon-green mb-0">Listing &amp; Sale Journey</h3>
                  </div>
                  <ShieldCheck size={26} className="text-averon-gold" />
                </div>

                <div className="d-flex flex-column gap-4">
                  {SELLER_STEPS.map((item) => (
                    <div key={item.step} className="d-flex gap-3 align-items-start averon-step-row">
                      <span
                        className="badge rounded-pill px-2 py-2 flex-shrink-0 position-relative z-1 tabular-nums"
                        style={{ backgroundColor: 'var(--averon-gold)', color: 'var(--averon-charcoal)', minWidth: 36 }}
                      >
                        {item.step}
                      </span>
                      <div>
                        <h4 className="h6 fw-bold text-averon-green mb-1 font-sans">{item.title}</h4>
                        <p className="small text-averon-muted mb-0">{item.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 8: LIST YOUR PROPERTY CTA */}
      <section className="py-5 bg-averon-ivory">
        <div className="container py-2">
          <div className="rounded-3 overflow-hidden border border-averon bg-white shadow-sm">
            <div className="row g-0 align-items-center">
              <div className="col-lg-7 p-4 p-md-5">
                <span className="averon-eyebrow">Owners · Authorized Agents · Builders</span>
                <h2 className="averon-section-title mb-3">
                  Have a Property to Sell? List It With AVERON.
                </h2>
                <p className="text-averon-muted mb-4">
                  Submit agricultural land, residential plots, villas, cottages, hotels, resorts, orchards, or
                  commercial holdings through our confidential 5-step portal. Every submission is reviewed by AVERON
                  before publication, and your personal contact number is never displayed publicly.
                </p>

                <div className="d-flex flex-wrap gap-3 align-items-center">
                  <Link href="/list-your-property" className="btn btn-averon-primary d-inline-flex align-items-center gap-2 px-4">
                    <PlusCircle size={16} />
                    <span>Submit Your Property</span>
                  </Link>
                  <span className="small text-averon-muted d-inline-flex align-items-center gap-1">
                    <CheckCircle2 size={15} className="text-averon-green" />
                    <span>Mandatory AVERON Review Before Listing</span>
                  </span>
                </div>
              </div>

              <div className="col-lg-5 h-100">
                <img
                  src="/images/cottage-chail.jpg"
                  alt="Mountain cottage property listed with AVERON"
                  className="w-100 h-100 object-fit-cover"
                  style={{ minHeight: '300px', maxHeight: '400px' }}
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 9: LOCATIONS */}
      <section className="py-5 bg-averon-offwhite border-top border-bottom border-averon">
        <div className="container py-3">
          <div className="mb-4">
            <span className="averon-eyebrow">Primary Operating Markets</span>
            <h2 className="averon-section-title mb-2">Locations We Serve</h2>
            <div className="averon-divider" />
          </div>

          <div className="row g-4">
            {SITE_CONFIG.featuredLocations.map((loc) => (
              <div key={loc.slug} className="col-md-6 col-lg-4">
                <Link
                  href={`/locations/${loc.slug}`}
                  className="text-decoration-none text-dark d-block h-100"
                >
                  <div className="averon-location-card">
                    <div className="averon-location-media">
                      <img src={loc.image || '/images/hero-himachal.jpg'} alt={`${loc.name} real estate market`} loading="lazy" />
                      <div className="position-absolute bottom-0 start-0 end-0 p-3 d-flex justify-content-between align-items-end z-1">
                        <div>
                          <span
                            className="d-block text-uppercase text-averon-gold fw-semibold"
                            style={{ fontSize: '0.68rem', letterSpacing: '0.14em' }}
                          >
                            {loc.state}
                          </span>
                          <h3 className="h3 font-serif text-white fw-semibold mb-0">{loc.name}</h3>
                        </div>
                        <span className="badge bg-dark bg-opacity-75 border border-averon-gold text-averon-gold">
                          <MapPin size={13} />
                        </span>
                      </div>
                    </div>

                    <div className="p-4 d-flex flex-column flex-grow-1">
                      <div className="small fw-semibold text-averon-green mb-2">{loc.subtitle}</div>
                      <p className="small text-averon-muted mb-3 flex-grow-1">{loc.description}</p>
                      <span className="small fw-semibold text-averon-green d-inline-flex align-items-center gap-1 pt-2 border-top border-averon">
                        <span>Explore {loc.name} Properties</span>
                        <ArrowRight size={14} className="text-averon-gold-dark" />
                      </span>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 10: TESTIMONIALS (Genuine Admin-Curated Only — No Fabricated Reviews) */}
      <section className="py-5 bg-averon-ivory">
        <div className="container py-3">
          <div className="text-center mb-4">
            <span className="averon-eyebrow">Client Perspectives</span>
            <h2 className="averon-section-title mb-2">Verified Client Feedback</h2>
            <div className="averon-divider mx-auto" />
          </div>

          {testimonials.length > 0 ? (
            <div className="row g-4">
              {testimonials.map((item) => (
                <div key={item.id} className="col-md-6 col-lg-4">
                  <div className="bg-white border border-averon rounded-3 p-4 h-100 shadow-sm">
                    <p className="small text-dark mb-3">&ldquo;{item.quote}&rdquo;</p>
                    <div className="small fw-bold text-averon-green">{item.clientName}</div>
                    <div className="small text-averon-muted">{item.market}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white border border-averon rounded-3 p-4 p-md-5 text-center mx-auto shadow-sm" style={{ maxWidth: '760px' }}>
              <MessageSquareQuote size={28} className="text-averon-gold mb-3" />
              <h3 className="h5 font-serif text-averon-green mb-2">
                Genuine Client Testimonials Managed by AVERON
              </h3>
              <p className="small text-averon-muted mb-0">
                AVERON publishes only verified client feedback added directly by our administration after completed
                property transactions. No placeholder quotes or unverified ratings are displayed on this platform.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 11: CONTACT CTA */}
      <section className="py-5 bg-averon-atelier">
        <div className="container py-3">
          <div className="row align-items-center g-4">
            <div className="col-lg-8">
              <span className="averon-eyebrow averon-eyebrow-light">Speak With An Advisor</span>
              <h2 className="averon-section-title text-white mb-2">
                Planning a Property Acquisition or Sale?
              </h2>
              <p className="text-light text-opacity-85 mb-0">
                Connect with AVERON Property Consultants for private requirement briefings, verified property packs,
                or coordinated site visits in Solan, Kasauli, Shimla, Chandigarh, Mohali, and Panchkula.
              </p>
            </div>
            <div className="col-lg-4 d-flex flex-wrap justify-content-lg-end gap-3">
              <Link href="/contact" className="btn btn-averon-gold d-inline-flex align-items-center gap-2 px-4">
                <PhoneCall size={16} />
                <span>Contact AVERON</span>
              </Link>
              <a
                href={whatsappGeneralHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-averon-outline-light d-inline-flex align-items-center gap-2 px-4"
              >
                <MessageCircle size={16} />
                <span>WhatsApp Desk</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
