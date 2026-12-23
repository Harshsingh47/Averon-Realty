import EditorialHeader from '@/components/EditorialHeader';

export const metadata = {
  title: 'Privacy Policy',
  description:
    'Privacy Policy for AVERON Property Consultants covering enquiry handling, owner contact confidentiality, and supporting document storage.',
  alternates: { canonical: '/privacy-policy' },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-averon-ivory">
      <EditorialHeader
        eyebrow="Legal & Confidentiality"
        title="Privacy Policy"
        subtitle="How AVERON Property Consultants safeguards buyer enquiries, seller contact confidentiality, and supporting verification records."
      />

      <section className="py-5">
        <div className="container py-2" style={{ maxWidth: '860px' }}>
          <div className="bg-white border border-averon rounded-2 p-4 p-md-5 shadow-sm d-flex flex-column gap-4 small text-dark">
            <div>
              <h2 className="h5 font-serif text-averon-green">1. Information We Collect</h2>
              <p className="text-averon-muted mb-0">
                AVERON Property Consultants collects contact details, property preferences, and submission information
                voluntarily provided by prospective buyers, property owners, authorized agents, and builders through our
                enquiry forms, WhatsApp desk, and property submission portal.
              </p>
            </div>

            <div>
              <h2 className="h5 font-serif text-averon-green">2. Protection of Owner &amp; Seller Contact Details</h2>
              <p className="text-averon-muted mb-0">
                Personal mobile numbers, private email addresses, complete private addresses, and supporting ownership
                documents submitted to AVERON are never displayed publicly on property pages. AVERON serves as the
                central advisory contact point for all buyer enquiries.
              </p>
            </div>

            <div>
              <h2 className="h5 font-serif text-averon-green">3. Supporting Documents &amp; Access Control</h2>
              <p className="text-averon-muted mb-0">
                Uploaded ownership records or identity confirmations are stored in restricted non-public storage for
                internal administrative review only and are accessed solely by authorized AVERON personnel.
              </p>
            </div>

            <div>
              <h2 className="h5 font-serif text-averon-green">4. Use of Information</h2>
              <p className="text-averon-muted mb-0">
                Collected data is used exclusively to review property submissions, coordinate buyer-seller enquiries,
                schedule site visits, manage brokerage transactions, and maintain statutory records. We do not sell
                personal data to third parties.
              </p>
            </div>

            <div>
              <h2 className="h5 font-serif text-averon-green">5. Contact for Privacy Requests</h2>
              <p className="text-averon-muted mb-0">
                To update or request deletion of your personal records, contact AVERON Property Consultants at{' '}
                <strong>consult@averon.in</strong>.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
