export default function AveronBrand({
  variant = 'dark',
  size = 'md',
  showWordmark = true,
  className = '',
}) {
  const emblemSizes = {
    sm: 38,
    md: 42,
    lg: 60,
  };
  const dim = emblemSizes[size] || 42;
  const isLight = variant === 'light';

  return (
    <span className={`d-inline-flex align-items-center flex-nowrap ${className}`} style={{ gap: size === 'lg' ? '0.85rem' : '0.68rem' }}>
      <img
        src="/images/averon-emblem.png"
        alt="AVERON Property Consultants Emblem"
        width={dim}
        height={dim}
        className="flex-shrink-0 rounded-circle"
        style={{
          width: `${dim}px`,
          height: `${dim}px`,
          objectFit: 'contain',
        }}
      />
      {showWordmark && (
        <span className="d-flex flex-column lh-1 text-start text-nowrap">
          <span
            className="font-serif fw-semibold"
            style={{
              fontSize: size === 'lg' ? '1.5rem' : '1.22rem',
              letterSpacing: '0.2em',
              color: isLight ? 'var(--averon-ivory)' : 'var(--averon-green)',
            }}
          >
            AVERON
          </span>
          <span
            className="font-sans fw-semibold text-uppercase"
            style={{
              fontSize: size === 'lg' ? '0.6rem' : '0.52rem',
              letterSpacing: '0.22em',
              marginTop: '3px',
              color: isLight ? 'var(--averon-gold)' : 'var(--averon-gold-muted)',
            }}
          >
            Property Consultants
          </span>
        </span>
      )}
    </span>
  );
}
