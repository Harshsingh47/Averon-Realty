'use client';

import { MapPin, ShieldCheck } from 'lucide-react';

export default function PropertyMapSection({ property, whatsappUrl }) {
  const hasPublicCoords =
    property.showMapPublicly &&
    typeof property.publicLatitude === 'number' &&
    typeof property.publicLongitude === 'number';

  const googleKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const lat = property.publicLatitude;
  const lon = property.publicLongitude;

  const osmUrl = hasPublicCoords
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${lon - 0.025}%2C${lat - 0.02}%2C${lon + 0.025}%2C${lat + 0.02}&layer=mapnik&marker=${lat}%2C${lon}`
    : '';

  const googleEmbedUrl =
    hasPublicCoords && googleKey
      ? `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(googleKey)}&q=${lat},${lon}&zoom=13`
      : '';

  return (
    <div className="bg-white border border-averon rounded-3 p-4 shadow-sm">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
        <h2 className="h4 font-serif text-averon-green mb-0">Location &amp; Site Inspection</h2>
        {hasPublicCoords && (
          <span className="badge bg-averon-offwhite text-averon-green border border-averon fw-normal">
            Approximate Public Corridor
          </span>
        )}
      </div>

      <p className="small text-averon-muted mb-3">
        {property.showMapPublicly
          ? `Approximate corridor: ${property.approximateAreaLabel}. Exact site coordinates and accompanied entry are shared upon confirmed visit scheduling with AVERON.`
          : `Map coordinates restricted by owner privacy preference (${property.approximateAreaLabel}). Please enquire with AVERON to arrange an accompanied inspection.`}
      </p>

      {hasPublicCoords ? (
        <div
          className="rounded-2 overflow-hidden border border-averon mb-3 position-relative"
          style={{ height: '280px', zIndex: 1, isolation: 'isolate' }}
        >
          <iframe
            title={`Approximate map for ${property.title}`}
            src={googleEmbedUrl || osmUrl}
            className="w-100 h-100 border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      ) : (
        <div className="p-4 rounded-2 bg-averon-offwhite border border-averon mb-3 d-flex align-items-center gap-3 small text-averon-muted">
          <ShieldCheck size={20} className="text-averon-green flex-shrink-0" />
          <span>Exact location pin withheld publicly for owner confidentiality.</span>
        </div>
      )}

      <div className="p-3 rounded-2 bg-averon-offwhite border border-averon d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3">
        <div className="d-flex align-items-center gap-2 small">
          <MapPin size={18} className="text-averon-green flex-shrink-0" />
          <span className="fw-semibold text-dark">{property.approximateAreaLabel}</span>
        </div>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-averon-outline btn-sm text-nowrap"
        >
          Schedule Accompanied Visit
        </a>
      </div>
    </div>
  );
}
