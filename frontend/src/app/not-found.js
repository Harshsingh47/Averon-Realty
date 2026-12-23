import Link from 'next/link';
import EditorialHeader from '@/components/EditorialHeader';

export default function NotFound() {
  return (
    <div className="bg-averon-ivory">
      <EditorialHeader
        eyebrow="404 · Not Found"
        title="Page or Property Not Found"
        subtitle="The listing or page you requested may have been archived, sold, or moved."
        centered
      />

      <section className="py-5">
        <div className="container py-4 text-center">
          <p className="text-averon-muted mb-4 mx-auto" style={{ maxWidth: '520px' }}>
            Explore all currently approved buying opportunities across Himachal Pradesh and Chandigarh Tricity, or
            return to the AVERON homepage.
          </p>
          <div className="d-flex flex-wrap justify-content-center gap-3">
            <Link href="/" className="btn btn-averon-outline">
              Return Home
            </Link>
            <Link href="/buy-properties" className="btn btn-averon-primary">
              Browse Properties
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
