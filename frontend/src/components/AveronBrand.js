export default function AveronBrand({
  variant = 'dark',
  size = 'md',
  showWordmark = true,
  className = '',
}) {
  const emblemSizes = {
    sm: 40,
    md: 44,
    lg: 64,
  };
  const dim = emblemSizes[size] || 44;
  const isLight = variant === 'light';

  return (
    <span className={`d-inline-flex align-items-center gap-2 gap-sm-3 ${className}`}>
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
        <span className="d-flex flex-column lh-1 text-start">
          <span
            className="font-serif fw-semibold"
            style={{
              fontSize: size === 'lg' ? '1.55rem' : '1.28rem',
              letterSpacing: '0.2em',
              color: isLight ? 'var(--averon-ivory)' : 'var(--averon-green)',
            }}
          >
            AVERON
          </span>
          <span
            className="font-sans fw-semibold text-uppercase mt-1"
            style={{
              fontSize: size === 'lg' ? '0.62rem' : '0.56rem',
              letterSpacing: '0.22em',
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
