import Link from 'next/link';
import {
  ArrowRight,
  Building2,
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
import { Reveal, StaggerGrid, StaggerItem, SubtleEntrance } from '@/components/MotionPrimitives';
import { CATEGORY_GROUPS } from '@/data/properties';
import { SITE_CONFIG, buildWhatsAppUrl } from '@/lib/config';
import { fetchPublicProperties, fetchPublishedTestimonials } from '@/lib/api';

export const dynamic = 'force-dynamic';

export const metadata = {
  alternates: { canonical: '/' },
};

const WHY_CHOOSE_ITEMS = [
  {
    step: '01',
    icon: UserCheck,
    title: 'Professional Property Assistance',
    text: 'Structured advisory from initial requirement briefing through site inspection and transaction coordination.',
  },
  {
    step: '02',
    icon: Layers,
    title: 'Multiple Property Categories',
    text: 'Dedicated domain focus across land, residential plots, villas, cottages, orchards, hospitality, and commercial holdings.',
  },
  {
    step: '03',
    icon: FileCheck2,
    title: 'Verified Listing Information',
    text: 'Every externally submitted property undergoes AVERON listing review and completeness checks prior to publication.',
  },
  {
    step: '04',
    icon: Compass,
    title: 'Dedicated Buyer Support',
    text: 'Single-point buyer representation without exposing private owner contacts or unvetted listing claims.',
  },
  {
    step: '05',
    icon: Handshake,
    title: 'Transparent Communication',
    text: 'Clear alignment on asking price expectations, site utilities, road access, and written transaction terms.',
  },
  {
    step: '06',
    icon: CalendarCheck2,
    title: 'Property Visit Coordination',
    text: 'Scheduled, accompanied site inspections coordinated across Himachal Pradesh and the Chandigarh Tricity belt.',
  },
];

const CONSULTANCY_PROCESS_STEPS = [
  {
    step: '01',
    title: 'Discover',
    text: "Understand the buyer's property requirements, preferred corridor, and acquisition timeline.",
  },
  {
    step: '02',
    title: 'Review',
    text: 'Identify suitable properties and review available listing information internally.',
  },
  {
    step: '03',
    title: 'Shortlist',
    text: 'Present relevant options based on location, budget, access, and requirements.',
  },
  {
    step: '04',
    title: 'Visit',
    text: 'Coordinate accompanied property inspections and on-ground site visits.',
  },
  {
    step: '05',
    title: 'Coordinate',
    text: 'Assist with communication, negotiation, and structured transaction coordination.',
  },
];

function countListingsForMarket(properties, marketSlug) {
  const key = marketSlug.toLowerCase();
  return properties.filter((item) => {
    const city = (item.city || '').toLowerCase();
    const district = (item.district || '').toLowerCase();
    return city.includes(key) || district.includes(key);
  }).length;
}

export default async function HomePage() {
  const [catalogRes, testimonials] = await Promise.all([
    fetchPublicProperties({ sort: 'recent', limit: 100 }),
    fetchPublishedTestimonials(),
  ]);

  const allPublished = catalogRes.items || [];
  const featuredProperties = allPublished.filter((item) => item.isFeatured).slice(0, 3);
  const recentProperties = allPublished.slice(0, 6);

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

      {/* SECTION 1: CINEMATIC HERO */}
      <section className="averon-hero-section">
        <div className="averon-hero-bg" aria-hidden="true" />
        <div className="averon-hero-overlay" aria-hidden="true" />

        <div className="container position-relative" style={{ zIndex: 2 }}>
          <div className="row align-items-center g-4 g-xl-5">
            <div className="col-lg-8">
              <SubtleEntrance delay={0.05} y={10}>
                <span className="averon-eyebrow averon-eyebrow-light">
                  Himachal Pradesh · Chandigarh · Mohali · Panchkula
                </span>
              </SubtleEntrance>

              <SubtleEntrance delay={0.12} y={16}>
                <h1 className="averon-hero-title mb-3">
                  Find the Right Property.
                  <span className="averon-hero-title-accent">Make the Right Move.</span>
                </h1>
              </SubtleEntrance>

              <SubtleEntrance delay={0.2} y={14}>
                <p className="lead text-light text-opacity-90 mb-4" style={{ maxWidth: '580px', fontSize: '1.08rem' }}>
                  Discover land, villas, hotels, resorts and commercial properties with AVERON Property Consultants.
                </p>
              </SubtleEntrance>

              <SubtleEntrance delay={0.28} y={12}>
                <div className="d-flex flex-wrap gap-3">
                  <Link
                    href="/buy-properties"
                    className="btn btn-averon-gold d-inline-flex align-items-center gap-2 averon-arrow-shift"
                  >
                    <span>Buy Property</span>
                    <ArrowRight size={15} />
                  </Link>
                  <Link
                    href="/list-your-property"
                    className="btn btn-averon-outline-light d-inline-flex align-items-center gap-2"
                  >
                    <PlusCircle size={15} />
                    <span>List Your Property</span>
                  </Link>
                </div>
              </SubtleEntrance>
            </div>

            <div className="col-lg-4">
              <SubtleEntrance delay={0.32} y={14}>
                <div className="averon-hero-mandate-card p-4 text-light">
                  <div className="d-flex align-items-center justify-content-between pb-3 mb-3 border-bottom border-light border-opacity-15">
                    <span
                      className="text-uppercase text-averon-gold fw-semibold"
                      style={{ fontSize: '0.68rem', letterSpacing: '0.18em' }}
                    >
                      Consultancy Mandate
                    </span>
                    <ShieldCheck size={17} className="text-averon-gold" />
                  </div>
                  <ul className="list-unstyled d-flex flex-column gap-3 mb-0 small text-light text-opacity-85">
                    <li className="d-flex gap-2 align-items-start">
                      <CheckCircle2 size={15} className="text-averon-gold flex-shrink-0 mt-1" />
                      <span>Exclusively focused on property acquisitions and sales.</span>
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
              </SubtleEntrance>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: OVERLAPPING IVORY PROPERTY SEARCH PANEL */}
      <div id="property-search" className="averon-search-overlap-wrap pb-4">
        <div className="container">
          <PropertySearchBar variant="hero" />
        </div>
      </div>

      {/* SECTION 3: FEATURED PROPERTIES */}
      <section className="py-5 bg-averon-ivory">
        <div className="container py-3">
          <Reveal className="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4 gap-3">
            <div>
              <span className="averon-eyebrow">Selected Mandates</span>
              <h2 className="averon-section-title mb-2">Featured Properties</h2>
              <div className="averon-divider" />
            </div>
            <Link
              href="/buy-properties?featured=true"
              className="btn btn-averon-outline btn-sm d-inline-flex align-items-center gap-2 averon-arrow-shift"
            >
              <span>All Featured Listings</span>
              <ArrowRight size={14} />
            </Link>
          </Reveal>

          {featuredProperties.length > 0 ? (
            <StaggerGrid className="row g-4">
              {featuredProperties.map((property) => (
                <StaggerItem key={property.id} className="col-md-6 col-lg-4">
                  <PropertyCard property={property} />
                </StaggerItem>
              ))}
            </StaggerGrid>
          ) : (
            <div className="bg-white border border-averon rounded-2 p-5 text-center">
              <Building2 size={28} className="text-averon-gold-dark mb-3" />
              <h3 className="h4 font-serif text-averon-green mb-2">
                Curated Mandates Available Upon Advisory Request
              </h3>
              <p className="small text-averon-muted mx-auto mb-4" style={{ maxWidth: '540px' }}>
                Share your target corridor, asset class, and acquisition budget with AVERON Property Consultants to
                receive currently reviewed opportunities matching your mandate.
              </p>
              <div className="d-flex flex-wrap justify-content-center gap-3">
                <Link href="/contact" className="btn btn-averon-primary btn-sm">
                  Submit Property Enquiry
                </Link>
                <Link href="/buy-properties" className="btn btn-averon-outline btn-sm">
                  Browse All Listings
                </Link>
              </div>
            </div>
          )}

          {recentProperties.length > 0 && (
            <div className="mt-5 pt-5 border-top border-averon">
              <Reveal className="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4 gap-3">
                <div>
                  <span className="averon-eyebrow">Latest Approved Mandates</span>
                  <h2 className="h2 font-serif text-averon-green fw-medium mb-1">Recently Added Properties</h2>
                </div>
                <Link
                  href="/buy-properties"
                  className="btn btn-averon-primary btn-sm d-inline-flex align-items-center gap-2 averon-arrow-shift"
                >
                  <span>Search All Properties</span>
                  <ArrowRight size={14} />
                </Link>
              </Reveal>

              <StaggerGrid className="row g-4">
                {recentProperties.map((property) => (
                  <StaggerItem key={property.id} className="col-md-6 col-lg-4">
                    <PropertyCard property={property} />
                  </StaggerItem>
                ))}
              </StaggerGrid>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 4: PROPERTY CATEGORIES */}
      <section className="py-5 bg-averon-offwhite border-top border-bottom border-averon">
        <div className="container py-3">
          <Reveal className="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4 gap-3">
            <div>
              <span className="averon-eyebrow">Curated Asset Classes</span>
              <h2 className="averon-section-title mb-2">Explore Property Categories</h2>
              <div className="averon-divider" />
            </div>
            <Link
              href="/buy-properties"
              className="btn btn-averon-outline btn-sm d-inline-flex align-items-center gap-2 averon-arrow-shift"
            >
              <span>View All 10 Categories</span>
              <ArrowRight size={14} />
            </Link>
          </Reveal>

          <StaggerGrid className="row g-4">
            {CATEGORY_GROUPS.map((cat) => (
              <StaggerItem key={cat.slug} className="col-md-6 col-lg-4">
                <Link href={cat.route} className="averon-category-card averon-arrow-shift">
                  <img src={cat.image} alt={cat.title} loading="lazy" />
                  <div className="averon-category-overlay">
                    <div className="averon-category-inner">
                      <span
                        className="d-block text-averon-gold text-uppercase fw-semibold mb-1"
                        style={{ fontSize: '0.67rem', letterSpacing: '0.18em' }}
                      >
                        Buy &amp; Sell Advisory
                      </span>
                      <h3 className="h3 font-serif text-white fw-medium mb-1">{cat.title}</h3>
                      <p className="small text-light text-opacity-85 mb-2" style={{ lineHeight: 1.55 }}>
                        {cat.description}
                      </p>
                      <span className="small text-averon-gold d-inline-flex align-items-center gap-1 fw-semibold">
                        <span>Explore Category</span>
                        <ArrowRight size={14} />
                      </span>
                    </div>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* SECTION 5: EXPLORE LOCATIONS */}
      <section className="py-5 bg-averon-ivory">
        <div className="container py-3">
          <Reveal className="mb-4">
            <span className="averon-eyebrow">Primary Operating Markets</span>
            <h2 className="averon-section-title mb-2">Explore Locations</h2>
            <div className="averon-divider" />
          </Reveal>

          <StaggerGrid className="row g-4">
            {SITE_CONFIG.featuredLocations.map((loc) => {
              const liveCount = countListingsForMarket(allPublished, loc.slug);
              return (
                <StaggerItem key={loc.slug} className="col-md-6 col-lg-4">
                  <Link
                    href={`/locations/${loc.slug}`}
                    className="text-decoration-none text-dark d-block h-100 averon-arrow-shift"
                  >
                    <div className="averon-location-card">
                      <div className="averon-location-media">
                        <img
                          src={loc.image || '/images/hero-himachal.jpg'}
                          alt={`${loc.name}, ${loc.state} property market`}
                          loading="lazy"
                        />
                        <div className="position-absolute bottom-0 start-0 end-0 p-3 d-flex justify-content-between align-items-end z-1">
                          <div>
                            <span
                              className="d-block text-uppercase text-averon-gold fw-semibold"
                              style={{ fontSize: '0.67rem', letterSpacing: '0.16em' }}
                            >
                              {loc.state}
                            </span>
                            <h3 className="h3 font-serif text-white fw-medium mb-0">{loc.name}</h3>
                          </div>
                          {liveCount > 0 && (
                            <span className="badge bg-dark bg-opacity-80 border border-averon-gold text-averon-gold fw-semibold tabular-nums">
                              {liveCount} {liveCount === 1 ? 'Listing' : 'Listings'}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="p-4 d-flex flex-column flex-grow-1">
                        <div className="small fw-semibold text-averon-green mb-1">{loc.subtitle}</div>
                        <p className="small text-averon-muted mb-3 flex-grow-1">{loc.description}</p>
                        <span className="small fw-semibold text-averon-green d-inline-flex align-items-center gap-1 pt-2 border-top border-averon">
                          <MapPin size={13} className="text-averon-gold-dark" />
                          <span>Explore Properties</span>
                          <ArrowRight size={14} className="ms-auto text-averon-gold-dark" />
                        </span>
                      </div>
                    </div>
                  </Link>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>
      </section>

      {/* SECTION 6: WHY CHOOSE AVERON (EDITORIAL SPLIT LAYOUT) */}
      <section className="py-5 bg-averon-offwhite border-top border-bottom border-averon">
        <div className="container py-3">
          <div className="row g-4 g-lg-5 align-items-start">
            <div className="col-lg-5">
              <Reveal className="averon-sticky-sidebar">
                <span className="averon-eyebrow">Our Consultancy Standard</span>
                <h2 className="averon-section-title mb-3">
                  More Than Property Listings.{' '}
                  <span className="fst-italic fw-normal">A More Considered Advisory Experience.</span>
                </h2>
                <div className="averon-divider mb-3" />
                <p className="text-averon-muted mb-4">
                  Built around disciplined property review, transparent communication, and coordinated buyer-seller
                  advisory across Himachal Pradesh and the Chandigarh Tricity region.
                </p>

                <div className="rounded-2 overflow-hidden border border-averon bg-white">
                  <div style={{ aspectRatio: '4 / 3', overflow: 'hidden' }}>
                    <img
                      src="/images/villa-kasauli.jpg"
                      alt="AVERON curated luxury architectural villa in Himachal Pradesh"
                      className="w-100 h-100 object-fit-cover"
                      loading="lazy"
                    />
                  </div>
                  <div className="p-3 border-top border-averon bg-averon-ivory d-flex justify-content-between align-items-center small">
                    <span className="text-averon-green fw-semibold">Private Advisory Representation</span>
                    <span className="text-averon-gold-dark text-uppercase fw-semibold" style={{ fontSize: '0.68rem', letterSpacing: '0.14em' }}>
                      Himachal · Tricity
                    </span>
                  </div>
                </div>
              </Reveal>
            </div>

            <div className="col-lg-7">
              <Reveal delay={0.08}>
                <div>
                  {WHY_CHOOSE_ITEMS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div key={item.step} className="averon-advisory-row d-flex gap-3 gap-md-4 align-items-start">
                        <span
                          className="font-serif fw-semibold text-averon-gold-dark tabular-nums flex-shrink-0"
                          style={{ fontSize: '1.5rem', lineHeight: 1.1, minWidth: '34px' }}
                        >
                          {item.step}
                        </span>
                        <div className="flex-grow-1">
                          <div className="d-flex align-items-center gap-2 mb-1">
                            <Icon size={16} className="text-averon-green flex-shrink-0" />
                            <h3 className="h4 font-serif fw-semibold text-averon-green mb-0">{item.title}</h3>
                          </div>
                          <p className="small text-averon-muted mb-0">{item.text}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: HOW AVERON WORKS (HORIZONTAL DESKTOP / VERTICAL MOBILE TIMELINE) */}
      <section className="py-5 bg-averon-ivory border-bottom border-averon">
        <div className="container py-3">
          <Reveal className="text-center mx-auto mb-5" style={{ maxWidth: '640px' }}>
            <span className="averon-eyebrow">Structured Consultancy Workflow</span>
            <h2 className="averon-section-title mb-2">How AVERON Works</h2>
            <div className="averon-divider mx-auto mb-3" />
            <p className="small text-averon-muted mb-0">
              Every mandate and buyer enquiry follows a disciplined five-stage advisory progression from discovery to closure.
            </p>
          </Reveal>

          <StaggerGrid className="row g-4 averon-timeline-track">
            {CONSULTANCY_PROCESS_STEPS.map((item) => (
              <StaggerItem key={item.step} className="col-12 col-md-6 col-lg">
                <div className="h-100 d-flex flex-row flex-lg-column align-items-start align-items-lg-center text-start text-lg-center gap-3 gap-lg-2 bg-white bg-lg-transparent p-3 p-lg-0 rounded-2 border border-averon border-lg-0">
                  <div className="averon-timeline-step-node flex-shrink-0 tabular-nums mb-lg-2">
                    {item.step}
                  </div>
                  <div>
                    <h3 className="h4 font-serif fw-semibold text-averon-green mb-1">{item.title}</h3>
                    <p className="small text-averon-muted mb-0" style={{ lineHeight: 1.6 }}>
                      {item.text}
                    </p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* SECTION 8: LIST YOUR PROPERTY (DEEP FOREST GREEN SHOWCASE) */}
      <section className="py-5 bg-averon-atelier border-bottom border-averon-gold">
        <div className="container py-3">
          <Reveal className="row g-4 g-lg-5 align-items-center">
            <div className="col-lg-7">
              <span className="averon-eyebrow averon-eyebrow-light">
                Owners · Authorized Agents · Builders
              </span>
              <h2 className="averon-section-title text-white mb-3">
                Your Property Deserves the Right Exposure.
              </h2>
              <div className="averon-divider mb-4" />
              <p className="text-light text-opacity-85 mb-4" style={{ maxWidth: '590px', fontSize: '1.02rem' }}>
                Submit your property to AVERON for review and potential marketing through our property consultancy
                network. All externally submitted listings enter our review queue prior to publication, and private
                contact details are never exposed publicly.
              </p>

              <div className="d-flex flex-wrap gap-3 align-items-center">
                <Link
                  href="/list-your-property"
                  className="btn btn-averon-gold d-inline-flex align-items-center gap-2 averon-arrow-shift"
                >
                  <span>Submit Your Property</span>
                  <ArrowRight size={15} />
                </Link>
                <span className="small text-light text-opacity-80 d-inline-flex align-items-center gap-2">
                  <CheckCircle2 size={15} className="text-averon-gold" />
                  <span>Reviewed Prior to Publication</span>
                </span>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="rounded-2 overflow-hidden border border-averon-gold">
                <img
                  src="/images/cottage-chail.jpg"
                  alt="Mountain estate curated by AVERON Property Consultants"
                  className="w-100 object-fit-cover"
                  style={{ aspectRatio: '4 / 3' }}
                  loading="lazy"
                />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* SECTION 9: ABOUT AVERON BRAND STORYTELLING */}
      <section className="py-5 bg-averon-ivory border-bottom border-averon">
        <div className="container py-3">
          <Reveal className="row g-4 g-lg-5 align-items-center">
            <div className="col-lg-5 order-2 order-lg-1">
              <div className="rounded-2 overflow-hidden border border-averon bg-white p-2">
                <img
                  src="/images/resort-shimla.jpg"
                  alt="AVERON Himachal and Tricity real estate advisory"
                  className="w-100 object-fit-cover rounded-1"
                  style={{ aspectRatio: '16 / 11' }}
                  loading="lazy"
                />
              </div>
            </div>

            <div className="col-lg-7 order-1 order-lg-2">
              <span className="averon-eyebrow">About AVERON Property Consultants</span>
              <h2 className="averon-section-title mb-3">
                Boutique Property Advisory Rooted in Privacy &amp; Discipline
              </h2>
              <div className="averon-divider mb-3" />
              <p className="text-averon-muted mb-3">
                AVERON operates exclusively in property buying and selling across Himachal Pradesh, Chandigarh, Mohali,
                and Panchkula. Rather than operating as an open classifieds feed, our team manages property sourcing,
                internal listing review, curated marketing, buyer qualification, and accompanied site visit coordination
                under a single structured roof.
              </p>
              <p className="text-averon-muted mb-4">
                Whether coordinating private hillside land sales, mountain residences, hospitality holdings, or urban
                commercial properties, we maintain transparent communication and structured transaction assistance for
                both buyers and sellers.
              </p>

              <Link
                href="/about"
                className="btn btn-averon-outline d-inline-flex align-items-center gap-2 averon-arrow-shift"
              >
                <span>Our Consultancy Practice</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* SECTION 10: GENUINE ADMIN-CURATED CLIENT FEEDBACK */}
      {testimonials.length > 0 && (
        <section className="py-5 bg-averon-offwhite border-bottom border-averon">
          <div className="container py-3">
            <Reveal className="text-center mb-4">
              <span className="averon-eyebrow">Client Perspectives</span>
              <h2 className="averon-section-title mb-2">Verified Client Feedback</h2>
              <div className="averon-divider mx-auto" />
            </Reveal>

            <StaggerGrid className="row g-4">
              {testimonials.map((item) => (
                <StaggerItem key={item.id} className="col-md-6 col-lg-4">
                  <div className="bg-white border border-averon rounded-2 p-4 h-100">
                    <MessageSquareQuote size={20} className="text-averon-gold-dark mb-2" />
                    <p className="small text-dark mb-3">&ldquo;{item.quote}&rdquo;</p>
                    <div className="small fw-semibold text-averon-green">{item.clientName}</div>
                    <div className="small text-averon-muted">{item.market}</div>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </section>
      )}

      {/* SECTION 11: ADVISORY CONTACT CTA */}
      <section className="py-5 bg-averon-offwhite">
        <div className="container py-2">
          <Reveal className="bg-white border border-averon rounded-2 p-4 p-md-5 d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-4">
            <div style={{ maxWidth: '660px' }}>
              <span className="averon-eyebrow">Speak With An Advisor</span>
              <h2 className="h2 font-serif text-averon-green fw-medium mb-2">
                Planning a Property Acquisition or Sale?
              </h2>
              <p className="small text-averon-muted mb-0">
                Connect with AVERON Property Consultants for private requirement briefings, reviewed property briefs, or
                coordinated site visits in Solan, Kasauli, Shimla, Chandigarh, Mohali, and Panchkula.
              </p>
            </div>
            <div className="d-flex flex-wrap gap-3 flex-shrink-0">
              <Link href="/contact" className="btn btn-averon-primary d-inline-flex align-items-center gap-2">
                <PhoneCall size={15} />
                <span>Contact AVERON</span>
              </Link>
              <a
                href={whatsappGeneralHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-averon-outline d-inline-flex align-items-center gap-2"
              >
                <MessageCircle size={15} />
                <span>WhatsApp Desk</span>
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
