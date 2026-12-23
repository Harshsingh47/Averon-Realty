import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function EditorialHeader({
  eyebrow,
  title,
  subtitle,
  backHref = '',
  backLabel = '',
  centered = false,
  badgeText = '',
  maxWidth = '740px',
}) {
  return (
    <section className="averon-editorial-header">
      <div className="container">
        <div className={centered ? 'mx-auto text-center' : ''} style={{ maxWidth }}>
          {backHref && backLabel && (
            <Link
              href={backHref}
              className="averon-back-link d-inline-flex align-items-center gap-2 mb-3 text-decoration-none"
            >
              <ArrowLeft size={14} />
              <span>{backLabel}</span>
            </Link>
          )}

          {(eyebrow || badgeText) && (
            <div className={`d-flex flex-wrap align-items-center gap-2 mb-2 ${centered ? 'justify-content-center' : ''}`}>
              {eyebrow && <span className="averon-eyebrow averon-eyebrow-light mb-0">{eyebrow}</span>}
              {badgeText && (
                <span className="averon-micro-pill">{badgeText}</span>
              )}
            </div>
          )}

          <h1 className="averon-editorial-title text-white mb-3">{title}</h1>
          <div className={`averon-divider mb-3 ${centered ? 'mx-auto' : ''}`} />
          {subtitle && (
            <p className="averon-editorial-subtitle mb-0">{subtitle}</p>
          )}
        </div>
      </div>
    </section>
  );
}
