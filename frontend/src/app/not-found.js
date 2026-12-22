import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="py-5 bg-averon-ivory">
      <div className="container py-5 text-center">
        <span className="averon-eyebrow">404</span>
        <h1 className="averon-section-title mb-3">Page or Property Not Found</h1>
        <p className="text-averon-muted mb-4 mx-auto" style={{ maxWidth: '520px' }}>
          The listing you requested may have been archived, sold, or moved. Browse all currently approved
          properties on AVERON.
        </p>
        <div className="d-flex justify-content-center gap-3">
          <Link href="/" className="btn btn-averon-outline">
            Return Home
          </Link>
          <Link href="/buy-properties" className="btn btn-averon-primary">
            Browse Properties
          </Link>
        </div>
      </div>
    </section>
  );
}
