import Link from 'next/link';
import { ArrowRight, Building2, CheckCircle2, Compass, Handshake, MapPin, ShieldCheck } from 'lucide-react';
import { SITE_CONFIG } from '@/lib/config';

export const metadata = {
  title: 'About AVERON Property Consultants',
  description:
    'Learn about AVERON Property Consultants — our buying and selling advisory practice across Himachal Pradesh, Chandigarh, Mohali, and Panchkula.',
  alternates: { canonical: '/about' },
};

export default function AboutPage() {
  return (
    <div className="bg-averon-ivory">
      <section className="py-5 bg-averon-atelier text-light border-bottom border-averon-gold">
        <div className="container py-4">
          <div className="row align-items-center g-4">
            <div className="col-lg-8">
              <span className="averon-eyebrow averon-eyebrow-light">About The Consultancy</span>
              <h1 className="averon-section-title text-white mb-3">
                Structured Property Advisory Across Himachal &amp; Chandigarh Tricity
              </h1>
              <p className="lead text-light text-opacity-85 mb-0">
                AVERON Property Consultants operates as a focused buying and selling consultancy, guiding buyers,
                property owners, authorized agents, and institutional stakeholders through transparent real estate
                transactions.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-5">
        <div className="container py-3">
          <div className="row g-5 align-items-center">
            <div className="col-lg-6">
              <span className="averon-eyebrow">Our Mandate</span>
              <h2 className="averon-section-title mb-3">Dedicated Exclusively to Property Sales &amp; Acquisitions</h2>
              <div className="averon-divider mb-4" />
              <p className="text-averon-muted mb-3">
                Unlike unorganized listing portals or rental aggregators, AVERON focuses exclusively on property buying
                and selling. From terraced agricultural land and orchards in Solan and Shimla to mountain villas in
                Kasauli, boutique hospitality resorts, and planned residential or commercial holdings in Chandigarh,
                Mohali, and Panchkula, every mandate is handled with structured oversight.
              </p>
              <p className="text-averon-muted mb-4">
                All externally submitted properties go through our internal review workflow before publication. Owner
                contact information and supporting documents remain confidential with AVERON, ensuring disciplined
                communication and privacy for every seller.
              </p>

              <div className="d-flex flex-wrap gap-3">
                <Link href="/buy-properties" className="btn btn-averon-primary d-inline-flex align-items-center gap-2">
                  <span>Explore Properties</span>
                  <ArrowRight size={15} />
                </Link>
                <Link href="/list-your-property" className="btn btn-averon-outline">
                  List Your Property
                </Link>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="rounded-3 overflow-hidden border border-averon shadow-sm">
                <img
                  src="/images/villa-kasauli.jpg"
                  alt="AVERON Property Consultants Himachal architecture"
                  className="w-100 object-fit-cover"
                  style={{ maxHeight: '420px' }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-5 bg-averon-offwhite border-top border-bottom border-averon">
        <div className="container py-2">
          <div className="text-center mb-5">
            <span className="averon-eyebrow">How We Operate</span>
            <h2 className="averon-section-title mb-2">Core Operating Principles</h2>
            <div className="averon-divider mx-auto" />
          </div>

          <div className="row g-4">
            <div className="col-md-6 col-lg-3">
              <div className="bg-white border border-averon rounded-3 p-4 h-100 shadow-sm">
                <ShieldCheck size={24} className="text-averon-green mb-3" />
                <h3 className="h5 font-serif text-averon-green mb-2">Pre-Publication Review</h3>
                <p className="small text-averon-muted mb-0">
                  No external listing is auto-published. Submissions are reviewed for completeness, clarity, and owner
                  authorization before going live.
                </p>
              </div>
            </div>

            <div className="col-md-6 col-lg-3">
              <div className="bg-white border border-averon rounded-3 p-4 h-100 shadow-sm">
                <Handshake size={24} className="text-averon-green mb-3" />
                <h3 className="h5 font-serif text-averon-green mb-2">Single-Point Advisory</h3>
                <p className="small text-averon-muted mb-0">
                  AVERON remains the central contact point for buyer enquiries, safeguarding seller privacy and
                  streamlining negotiation.
                </p>
              </div>
            </div>

            <div className="col-md-6 col-lg-3">
              <div className="bg-white border border-averon rounded-3 p-4 h-100 shadow-sm">
                <Building2 size={24} className="text-averon-green mb-3" />
                <h3 className="h5 font-serif text-averon-green mb-2">10 Asset Categories</h3>
                <p className="small text-averon-muted mb-0">
                  Coverage spans agricultural land, plots, villas, cottages, houses, apartments, hotels, resorts,
                  commercial buildings, and orchards.
                </p>
              </div>
            </div>

            <div className="col-md-6 col-lg-3">
              <div className="bg-white border border-averon rounded-3 p-4 h-100 shadow-sm">
                <Compass size={24} className="text-averon-green mb-3" />
                <h3 className="h5 font-serif text-averon-green mb-2">Coordinated Inspections</h3>
                <p className="small text-averon-muted mb-0">
                  Scheduled, accompanied property visits across {SITE_CONFIG.markets.join(', ')}.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-5">
        <div className="container py-2">
          <div className="bg-white border border-averon rounded-3 p-4 p-md-5 shadow-sm">
            <div className="row align-items-center g-4">
              <div className="col-lg-8">
                <span className="averon-eyebrow">Regional Coverage</span>
                <h2 className="h3 font-serif text-averon-green mb-2">Primary Advisory Markets</h2>
                <p className="small text-averon-muted mb-3">
                  Our consultancy desk actively coordinates property transactions across the Himalayan foothills and
                  Chandigarh Tricity urban corridor.
                </p>
                <div className="d-flex flex-wrap gap-2">
                  {SITE_CONFIG.featuredLocations.map((loc) => (
                    <span
                      key={loc.slug}
                      className="badge bg-averon-offwhite text-averon-green border border-averon px-3 py-2 fw-medium d-inline-flex align-items-center gap-1"
                    >
                      <MapPin size={13} />
                      <span>{loc.name}</span>
                    </span>
                  ))}
                </div>
              </div>
              <div className="col-lg-4 text-lg-end">
                <Link href="/contact" className="btn btn-averon-gold px-4">
                  Speak With AVERON
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
