import Link from 'next/link';
import { ArrowRight, CheckCircle2, MapPin, Maximize2, PlayCircle } from 'lucide-react';
import { resolveMediaUrl } from '@/lib/api';
import { formatArea, formatIndianCurrency } from '@/lib/formatters';

export default function PropertyCard({ property }) {
  const locationLabel = [property.locality, property.city, property.district]
    .filter(Boolean)
    .filter((item, idx, arr) => arr.indexOf(item) === idx)
    .join(', ');

  const shortExcerpt = property.description
    ? property.description.length > 108
      ? `${property.description.slice(0, 105).trim()}...`
      : property.description
    : '';

  return (
    <article className="averon-property-card">
      <Link href={`/property/${property.slug}`} className="averon-card-media d-block text-decoration-none">
        <img
          src={resolveMediaUrl(property.images?.[0])}
          alt={property.title}
          loading="lazy"
        />
        <div className="position-absolute top-0 start-0 end-0 p-3 d-flex justify-content-between align-items-start gap-2 averon-card-media-overlay">
          <span className="averon-badge-category">{property.category}</span>
          <div className="d-flex flex-column align-items-end gap-1">
            {property.isFeatured && <span className="averon-badge-status">Featured</span>}
            {property.status !== 'Available' && (
              <span className="badge bg-dark bg-opacity-85 text-light fw-medium">{property.status}</span>
            )}
          </div>
        </div>

        <div className="position-absolute bottom-0 start-0 end-0 p-3 d-flex justify-content-between align-items-center averon-card-media-overlay">
          <span
            className="text-light text-opacity-90 font-monospace fw-medium"
            style={{ fontSize: '0.7rem', letterSpacing: '0.07em' }}
          >
            {property.id}
          </span>
          {property.hasVideoWalkthrough && (
            <span className="badge bg-dark bg-opacity-75 text-averon-gold border border-averon-gold d-inline-flex align-items-center gap-1 fw-normal">
              <PlayCircle size={12} />
              Walkthrough
            </span>
          )}
        </div>
      </Link>

      <div className="p-4 d-flex flex-column flex-grow-1">
        <div className="d-flex justify-content-between align-items-center gap-2 mb-2">
          <span className="averon-badge-verified d-inline-flex align-items-center gap-1">
            <CheckCircle2 size={12} />
            {property.verificationBadge}
          </span>
          <span className="small text-averon-muted d-inline-flex align-items-center gap-1 tabular-nums">
            <Maximize2 size={12} className="text-averon-gold-dark" />
            <strong className="text-dark">{formatArea(property.areaValue, property.areaUnit)}</strong>
          </span>
        </div>

        <h3 className="h4 font-serif fw-semibold mb-2 lh-sm">
          <Link href={`/property/${property.slug}`} className="text-decoration-none averon-card-title-link">
            {property.title}
          </Link>
        </h3>

        <p className="small text-averon-muted d-flex align-items-start gap-1 mb-2">
          <MapPin size={14} className="text-averon-gold-dark flex-shrink-0 mt-1" />
          <span>{locationLabel}</span>
        </p>

        {shortExcerpt && (
          <p className="small text-averon-muted mb-3" style={{ lineHeight: 1.58 }}>
            {shortExcerpt}
          </p>
        )}

        {/* Footer Price + View Property CTA */}
        <div className="mt-auto pt-3 border-top border-averon d-flex justify-content-between align-items-end gap-2">
          <div>
            <div
              className="text-uppercase text-averon-muted fw-semibold"
              style={{ fontSize: '0.65rem', letterSpacing: '0.14em' }}
            >
              Asking Price
            </div>
            <div className="fs-4 fw-bold text-averon-green font-serif tabular-nums lh-1 mt-1">
              {formatIndianCurrency(property.askingPrice, property.priceOnRequest)}
            </div>
          </div>

          <Link
            href={`/property/${property.slug}`}
            className="btn btn-averon-outline btn-sm d-inline-flex align-items-center gap-1 averon-arrow-shift"
          >
            <span>View Property</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </article>
  );
}
