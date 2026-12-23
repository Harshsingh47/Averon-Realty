import EditorialHeader from '@/components/EditorialHeader';

export const metadata = {
  title: 'Terms and Conditions',
  description:
    'Terms and Conditions governing property listings, advisory services, and submissions on AVERON Property Consultants.',
  alternates: { canonical: '/terms-and-conditions' },
};

export default function TermsAndConditionsPage() {
  return (
    <div className="bg-averon-ivory">
      <EditorialHeader
        eyebrow="Advisory Terms"
        title="Terms and Conditions"
        subtitle="Terms governing property listings, review gates, independent buyer due diligence, and consultancy mandates."
      />

      <section className="py-5">
        <div className="container py-2" style={{ maxWidth: '860px' }}>
          <div className="bg-white border border-averon rounded-2 p-4 p-md-5 shadow-sm d-flex flex-column gap-4 small text-dark">
            <div>
              <h2 className="h5 font-serif text-averon-green">1. Scope of Platform</h2>
              <p className="text-averon-muted mb-0">
                AVERON Property Consultants operates strictly as a buying and selling real estate consultancy across
                Himachal Pradesh, Chandigarh, Mohali, and Panchkula. Rental or short-term lease listings are outside
                platform scope.
              </p>
            </div>

            <div>
              <h2 className="h5 font-serif text-averon-green">2. Submission Review &amp; Publication</h2>
              <p className="text-averon-muted mb-0">
                Submission of a property through the AVERON portal does not guarantee automatic publication. All external
                submissions enter a review queue and are published solely upon AVERON administrative verification of
                listing clarity and authorization.
              </p>
            </div>

            <div>
              <h2 className="h5 font-serif text-averon-green">3. Accuracy &amp; Independent Due Diligence</h2>
              <p className="text-averon-muted mb-0">
                While AVERON reviews submitted listing information and coordinates document checks, prospective buyers are
                advised to conduct independent legal, revenue-record, and regulatory verification prior to executing any
                agreement to sell or conveyance deed.
              </p>
            </div>

            <div>
              <h2 className="h5 font-serif text-averon-green">4. Brokerage &amp; Co-Brokerage Terms</h2>
              <p className="text-averon-muted mb-0">
                Consultancy fees, brokerage commissions, and co-brokerage or referral arrangements with authorized agents
                are governed by written agreements recorded with AVERON prior to transaction closure.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
