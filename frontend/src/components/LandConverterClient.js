'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeftRight,
  ArrowRight,
  Calculator,
  Check,
  Copy,
  Info,
  MessageCircle,
} from 'lucide-react';
import AveronSelect from '@/components/AveronSelect';
import { buildWhatsAppUrl } from '@/lib/config';
import { formatIndianCurrency } from '@/lib/formatters';

const STANDARDS = [
  {
    id: 'hp_standard',
    label: 'Himachal Pradesh (Solan · Shimla · Sirmaur)',
    shortLabel: 'Himachal Pradesh Standard',
    note: 'Uses Himachal revenue Kachcha Bigha (1 Bigha = 8,073 sq ft / 20 Biswa / 897 Gaj) alongside standard Kanal (5,445 sq ft).',
    factors: {
      Bigha: 8073,
      Biswa: 403.65,
      Biswansi: 20.1825,
      Acre: 43560,
      Kanal: 5445,
      Marla: 272.25,
      'Sq Yards': 9,
      'Sq Ft': 1,
      'Sq Metre': 10.7639104167,
      Hectare: 107639.104167,
    },
  },
  {
    id: 'tricity_plotted',
    label: 'Tricity Plotted (Chandigarh · Mohali · Panchkula)',
    shortLabel: 'Tricity Plotted Standard',
    note: 'Uses urban plotted Marla (25 Gaj = 225 sq ft) & Kanal (500 Gaj = 4,500 sq ft) matching plotted city sectors and AVERON catalog sorting.',
    factors: {
      Bigha: 8073,
      Biswa: 403.65,
      Biswansi: 20.1825,
      Acre: 43560,
      Kanal: 4500,
      Marla: 225,
      'Sq Yards': 9,
      'Sq Ft': 1,
      'Sq Metre': 10.7639104167,
      Hectare: 107639.104167,
    },
  },
  {
    id: 'pucca_bigha',
    label: 'Pucca Bigha (Plains / Parts of Punjab & Haryana)',
    shortLabel: 'Pucca Bigha Standard',
    note: 'Uses Pucca Bigha (1 Bigha = 27,225 sq ft / 3,025 Gaj / 5/8 Acre) and Pucca Biswa (1,361.25 sq ft).',
    factors: {
      Bigha: 27225,
      Biswa: 1361.25,
      Biswansi: 68.0625,
      Acre: 43560,
      Kanal: 5445,
      Marla: 272.25,
      'Sq Yards': 9,
      'Sq Ft': 1,
      'Sq Metre': 10.7639104167,
      Hectare: 107639.104167,
    },
  },
];

const UNIT_META = [
  { value: 'Bigha', label: 'Bigha', subtitle: 'Hill & Agricultural Standard' },
  { value: 'Biswa', label: 'Biswa', subtitle: '1/20th of a Bigha' },
  { value: 'Biswansi', label: 'Biswansi / Kachwansi', subtitle: '1/20th of a Biswa' },
  { value: 'Sq Yards', label: 'Gaj / Sq Yards', subtitle: '1 Gaj = 9 Sq Ft' },
  { value: 'Sq Ft', label: 'Square Feet (Sq Ft)', subtitle: 'Standard Built & Plot Unit' },
  { value: 'Acre', label: 'Acre (Killa)', subtitle: '43,560 Sq Ft' },
  { value: 'Kanal', label: 'Kanal', subtitle: '20 Marla' },
  { value: 'Marla', label: 'Marla', subtitle: 'Tricity & Kangra Plots' },
  { value: 'Sq Metre', label: 'Square Metre (m²)', subtitle: 'Metric Revenue Unit' },
  { value: 'Hectare', label: 'Hectare (Ha)', subtitle: 'Official Fard / Jamabandi Unit' },
];

const UNIT_OPTIONS = UNIT_META.map((u) => ({ value: u.value, label: u.label }));

const QUICK_PRESETS = [
  { label: '1 Bigha', value: '1', unit: 'Bigha' },
  { label: '2 Bigha', value: '2', unit: 'Bigha' },
  { label: '7 Bigha', value: '7', unit: 'Bigha' },
  { label: '23 Biswa', value: '23', unit: 'Biswa' },
  { label: '1 Acre', value: '1', unit: 'Acre' },
  { label: '1 Kanal', value: '1', unit: 'Kanal' },
  { label: '500 Gaj', value: '500', unit: 'Sq Yards' },
  { label: '1 Hectare', value: '1', unit: 'Hectare' },
];

function formatNumberClean(num, maxDecimals = 4) {
  if (!Number.isFinite(num)) return '0';
  if (Math.abs(num) >= 1000) {
    return Number(num.toFixed(2)).toLocaleString('en-IN', { maximumFractionDigits: 2 });
  }
  const rounded = Number(num.toFixed(maxDecimals));
  return rounded.toLocaleString('en-IN', { maximumFractionDigits: maxDecimals });
}

function normalizeUnitParam(raw) {
  if (!raw) return 'Bigha';
  const match = UNIT_META.find(
    (u) => u.value.toLowerCase() === raw.toLowerCase() || u.label.toLowerCase() === raw.toLowerCase()
  );
  if (match) return match.value;
  if (raw.toLowerCase() === 'gaj') return 'Sq Yards';
  return 'Bigha';
}

export default function LandConverterClient({ initialValue = '2', initialUnit = 'Bigha' }) {
  const [standardId, setStandardId] = useState('hp_standard');
  const [amountInput, setAmountInput] = useState(
    initialValue && !Number.isNaN(Number(initialValue)) ? String(initialValue) : '2'
  );
  const [fromUnit, setFromUnit] = useState(() => normalizeUnitParam(initialUnit));
  const [toUnit, setToUnit] = useState(() => (normalizeUnitParam(initialUnit) === 'Biswa' ? 'Sq Ft' : 'Biswa'));
  const [ratePerFromUnit, setRatePerFromUnit] = useState('');
  const [copied, setCopied] = useState(false);

  const activeStandard = useMemo(
    () => STANDARDS.find((s) => s.id === standardId) || STANDARDS[0],
    [standardId]
  );

  const numericAmount = useMemo(() => {
    const parsed = Number(amountInput);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  }, [amountInput]);

  const totalSqFt = useMemo(() => {
    const fromFactor = activeStandard.factors[fromUnit] || 1;
    return numericAmount * fromFactor;
  }, [activeStandard, fromUnit, numericAmount]);

  const convertedTarget = useMemo(() => {
    const toFactor = activeStandard.factors[toUnit] || 1;
    return totalSqFt / toFactor;
  }, [activeStandard, toUnit, totalSqFt]);

  const allEquivalents = useMemo(
    () =>
      UNIT_META.map((unit) => {
        const factor = activeStandard.factors[unit.value] || 1;
        return {
          ...unit,
          convertedValue: totalSqFt / factor,
        };
      }),
    [activeStandard, totalSqFt]
  );

  const valuationMetrics = useMemo(() => {
    const rate = Number(ratePerFromUnit);
    if (!Number.isFinite(rate) || rate <= 0 || numericAmount <= 0 || totalSqFt <= 0) {
      return null;
    }
    const totalValuation = numericAmount * rate;
    const ratePerSqFt = totalValuation / totalSqFt;
    return {
      totalValuation,
      perSqFt: ratePerSqFt,
      perGaj: ratePerSqFt * activeStandard.factors['Sq Yards'],
      perBiswa: ratePerSqFt * activeStandard.factors.Biswa,
      perBigha: ratePerSqFt * activeStandard.factors.Bigha,
      perAcre: ratePerSqFt * activeStandard.factors.Acre,
      perKanal: ratePerSqFt * activeStandard.factors.Kanal,
    };
  }, [ratePerFromUnit, numericAmount, totalSqFt, activeStandard]);

  const fromLabel = UNIT_META.find((u) => u.value === fromUnit)?.label || fromUnit;
  const toLabel = UNIT_META.find((u) => u.value === toUnit)?.label || toUnit;

  const handleSwap = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  };

  const handleCopyResult = async () => {
    const text = `${formatNumberClean(numericAmount)} ${fromLabel} = ${formatNumberClean(convertedTarget)} ${toLabel} (${formatNumberClean(totalSqFt)} Sq Ft) — ${activeStandard.shortLabel}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const whatsappHelperHref = buildWhatsAppUrl({
    customMessage: `Hello AVERON Property Consultants, I am reviewing a ${formatNumberClean(numericAmount)} ${fromUnit} property (${formatNumberClean(totalSqFt)} Sq Ft approx) and would like land measurement or buying assistance.`,
  });

  return (
    <div className="bg-averon-ivory py-5">
      <div className="container py-2">
        {/* Regional Standard Switcher */}
        <div
          className="bg-white border border-averon rounded-2 p-3 p-md-4 shadow-sm mb-4"
          style={{ borderTop: '2px solid var(--averon-gold)' }}
        >
          <div className="d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-3">
            <div>
              <div
                className="text-uppercase text-averon-gold-dark fw-semibold mb-1"
                style={{ fontSize: '0.68rem', letterSpacing: '0.15em' }}
              >
                Step 1 · Select Regional Revenue Standard
              </div>
              <p className="small text-averon-muted mb-0 d-flex align-items-start gap-2">
                <Info size={15} className="text-averon-gold-dark flex-shrink-0 mt-1" />
                <span>{activeStandard.note}</span>
              </p>
            </div>
            <div className="d-flex flex-wrap gap-2 flex-shrink-0">
              {STANDARDS.map((std) => {
                const active = std.id === standardId;
                return (
                  <button
                    key={std.id}
                    type="button"
                    onClick={() => setStandardId(std.id)}
                    className={`btn btn-sm rounded-pill px-3 ${
                      active ? 'btn-averon-primary' : 'btn-averon-outline'
                    }`}
                  >
                    {std.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Main Calculator & Result Card */}
        <div className="row g-4 mb-5">
          <div className="col-lg-7">
            <div className="bg-white border border-averon rounded-2 p-4 p-md-5 shadow-sm h-100">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="h4 font-serif text-averon-green mb-0 d-flex align-items-center gap-2">
                  <Calculator size={20} className="text-averon-gold-dark" />
                  <span>Convert Land Area</span>
                </h2>
                <span
                  className="badge rounded-pill border border-averon bg-averon-offwhite text-averon-green px-3 py-2 fw-semibold text-uppercase"
                  style={{ fontSize: '0.66rem', letterSpacing: '0.1em' }}
                >
                  Live Conversion
                </span>
              </div>

              <div className="mb-3">
                <label htmlFor="converter-amount" className="form-label small fw-semibold">
                  Enter Area Value
                </label>
                <input
                  id="converter-amount"
                  type="number"
                  min="0"
                  step="any"
                  className="form-control form-control-lg fw-semibold tabular-nums"
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  placeholder="Enter land area e.g. 2, 7, 23"
                />
              </div>

              {/* Quick Presets matching Himachal & Tricity norms */}
              <div className="d-flex flex-wrap align-items-center gap-2 mb-4">
                <span className="small text-averon-muted fw-medium me-1">Quick Presets:</span>
                {QUICK_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setAmountInput(preset.value);
                      setFromUnit(preset.unit);
                    }}
                    className="averon-quick-pill"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="row g-3 align-items-end">
                <div className="col-md-5">
                  <label htmlFor="converter-from-unit" className="form-label small fw-semibold">
                    From Unit
                  </label>
                  <AveronSelect
                    id="converter-from-unit"
                    variant="ivory"
                    value={fromUnit}
                    onChange={setFromUnit}
                    options={UNIT_OPTIONS}
                    placeholder="Select Unit"
                    searchable={false}
                  />
                </div>

                <div className="col-md-2 d-flex justify-content-center">
                  <button
                    type="button"
                    onClick={handleSwap}
                    aria-label="Swap From and To units"
                    title="Swap units"
                    className="btn btn-averon-outline d-inline-flex align-items-center justify-content-center"
                    style={{ height: '46px', width: '46px', padding: 0 }}
                  >
                    <ArrowLeftRight size={17} />
                  </button>
                </div>

                <div className="col-md-5">
                  <label htmlFor="converter-to-unit" className="form-label small fw-semibold">
                    To Unit
                  </label>
                  <AveronSelect
                    id="converter-to-unit"
                    variant="ivory"
                    value={toUnit}
                    onChange={setToUnit}
                    options={UNIT_OPTIONS}
                    placeholder="Select Target Unit"
                    searchable={false}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Spotlight Conversion Output Panel */}
          <div className="col-lg-5">
            <div className="bg-averon-atelier text-light rounded-2 p-4 p-md-5 border border-averon-gold shadow-sm h-100 d-flex flex-column justify-content-between">
              <div>
                <div
                  className="text-uppercase text-averon-gold fw-semibold mb-2"
                  style={{ fontSize: '0.68rem', letterSpacing: '0.16em' }}
                >
                  Converted Output · {activeStandard.shortLabel}
                </div>

                <div className="small text-light text-opacity-75 mb-1 tabular-nums">
                  {formatNumberClean(numericAmount)} {fromLabel} equals
                </div>

                <div className="display-5 font-serif text-white fw-semibold tabular-nums mb-2 lh-sm">
                  {formatNumberClean(convertedTarget)}{' '}
                  <span className="text-averon-gold fst-italic">{toUnit}</span>
                </div>

                <div className="small text-light text-opacity-85 mb-4 tabular-nums">
                  Square Feet Equivalent: <strong className="text-white">{formatNumberClean(totalSqFt)} Sq Ft</strong>{' '}
                  · Gaj: <strong className="text-white">{formatNumberClean(totalSqFt / 9)} Gaj</strong>
                </div>
              </div>

              <div className="d-flex flex-column gap-2 pt-3 border-top border-light border-opacity-15">
                <button
                  type="button"
                  onClick={handleCopyResult}
                  className="btn btn-averon-gold d-inline-flex align-items-center justify-content-center gap-2"
                >
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                  <span>{copied ? 'Conversion Copied' : 'Copy Conversion Result'}</span>
                </button>
                <a
                  href={whatsappHelperHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-averon-outline-light d-inline-flex align-items-center justify-content-center gap-2"
                >
                  <MessageCircle size={15} />
                  <span>Discuss This Land Size on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* All-10-Units Simultaneous Breakdown */}
        <div className="mb-5">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-2 mb-3">
            <div>
              <span className="averon-eyebrow">Simultaneous Breakdown</span>
              <h2 className="h3 font-serif text-averon-green mb-0">
                Equivalent Values Across All Units
              </h2>
            </div>
            <span className="small text-averon-muted">
              Click any unit card to set it as your primary target output
            </span>
          </div>

          <div className="row g-3">
            {allEquivalents.map((item) => {
              const isTarget = item.value === toUnit;
              const isSource = item.value === fromUnit;
              return (
                <div key={item.value} className="col-6 col-md-4 col-lg-3">
                  <button
                    type="button"
                    onClick={() => setToUnit(item.value)}
                    className={`w-100 h-100 text-start p-3 rounded-2 border transition-all ${
                      isTarget
                        ? 'bg-white border-averon-gold shadow-sm'
                        : isSource
                          ? 'bg-averon-offwhite border-averon-gold'
                          : 'bg-white border-averon'
                    }`}
                    style={isTarget ? { borderTop: '2.5px solid var(--averon-gold)' } : undefined}
                  >
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span
                        className="text-uppercase fw-semibold text-averon-gold-dark"
                        style={{ fontSize: '0.66rem', letterSpacing: '0.12em' }}
                      >
                        {item.value === 'Sq Yards' ? 'Gaj / Sq Yards' : item.value}
                      </span>
                      {isSource && (
                        <span className="badge bg-averon-green text-white" style={{ fontSize: '0.6rem' }}>
                          Input
                        </span>
                      )}
                      {isTarget && !isSource && (
                        <span className="badge text-dark" style={{ fontSize: '0.6rem', backgroundColor: 'var(--averon-gold-tint)' }}>
                          Target
                        </span>
                      )}
                    </div>
                    <div className="h5 font-serif fw-bold text-averon-green mb-1 tabular-nums">
                      {formatNumberClean(item.convertedValue)}
                    </div>
                    <div className="text-averon-muted" style={{ fontSize: '0.74rem' }}>
                      {item.subtitle}
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Rate Per Unit / Valuation Estimator */}
        <div className="row g-4 mb-5">
          <div className="col-lg-6">
            <div className="bg-white border border-averon rounded-2 p-4 shadow-sm h-100">
              <span className="averon-eyebrow">Negotiation Helper</span>
              <h2 className="h4 font-serif text-averon-green mb-2">Price-Per-Unit Rate Calculator</h2>
              <p className="small text-averon-muted mb-3">
                Enter an expected asking rate per <strong>{fromUnit}</strong> to calculate the total deal value and
                effective rate per Biswa, Gaj, Sq Ft, Acre, and Kanal.
              </p>

              <div className="mb-3">
                <label htmlFor="rate-per-unit" className="form-label small fw-semibold">
                  Rate per {fromLabel} (₹)
                </label>
                <input
                  id="rate-per-unit"
                  type="number"
                  min="0"
                  step="any"
                  className="form-control tabular-nums"
                  value={ratePerFromUnit}
                  onChange={(e) => setRatePerFromUnit(e.target.value)}
                  placeholder={`e.g. 6000000 per ${fromUnit}`}
                />
              </div>

              {valuationMetrics ? (
                <div className="bg-averon-offwhite border border-averon rounded-2 p-3">
                  <div className="small text-averon-muted mb-1">
                    Estimated Total for {formatNumberClean(numericAmount)} {fromLabel}:
                  </div>
                  <div className="h3 font-serif fw-bold text-averon-green mb-3 tabular-nums">
                    {formatIndianCurrency(valuationMetrics.totalValuation)}
                  </div>
                  <div className="row g-2 small tabular-nums">
                    <div className="col-6">
                      Per Sq Ft: <strong className="text-dark">{formatIndianCurrency(Math.round(valuationMetrics.perSqFt))}</strong>
                    </div>
                    <div className="col-6">
                      Per Gaj: <strong className="text-dark">{formatIndianCurrency(Math.round(valuationMetrics.perGaj))}</strong>
                    </div>
                    <div className="col-6">
                      Per Biswa: <strong className="text-dark">{formatIndianCurrency(Math.round(valuationMetrics.perBiswa))}</strong>
                    </div>
                    <div className="col-6">
                      Per Bigha: <strong className="text-dark">{formatIndianCurrency(Math.round(valuationMetrics.perBigha))}</strong>
                    </div>
                    <div className="col-6">
                      Per Kanal: <strong className="text-dark">{formatIndianCurrency(Math.round(valuationMetrics.perKanal))}</strong>
                    </div>
                    <div className="col-6">
                      Per Acre: <strong className="text-dark">{formatIndianCurrency(Math.round(valuationMetrics.perAcre))}</strong>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="border border-dashed rounded-2 p-3 small text-averon-muted">
                  Enter a numeric rate above (for example `6000000` for ₹60 Lakh) to compare effective per-unit rates
                  instantly.
                </div>
              )}
            </div>
          </div>

          {/* Standard Reference Guide */}
          <div className="col-lg-6">
            <div className="bg-white border border-averon rounded-2 p-4 shadow-sm h-100 d-flex flex-column justify-content-between">
              <div>
                <span className="averon-eyebrow">Revenue Reference</span>
                <h2 className="h4 font-serif text-averon-green mb-3">Quick Conversion Reference</h2>
                <div className="table-responsive">
                  <table className="table table-sm small mb-3 align-middle">
                    <thead className="table-light">
                      <tr>
                        <th>Standard Unit</th>
                        <th>Local Relation</th>
                        <th className="text-end">Sq Ft Equivalent</th>
                      </tr>
                    </thead>
                    <tbody className="tabular-nums">
                      <tr>
                        <td className="fw-semibold text-averon-green">1 Bigha (HP)</td>
                        <td>20 Biswa · 897 Gaj</td>
                        <td className="text-end fw-semibold">8,073 Sq Ft</td>
                      </tr>
                      <tr>
                        <td className="fw-semibold text-averon-green">1 Biswa (HP)</td>
                        <td>20 Biswansi · 44.85 Gaj</td>
                        <td className="text-end fw-semibold">403.65 Sq Ft</td>
                      </tr>
                      <tr>
                        <td className="fw-semibold text-averon-green">1 Acre (Killa)</td>
                        <td>8 Kanal · 160 Marla · 4,840 Gaj</td>
                        <td className="text-end fw-semibold">43,560 Sq Ft</td>
                      </tr>
                      <tr>
                        <td className="fw-semibold text-averon-green">1 Kanal (Standard / Plotted)</td>
                        <td>20 Marla (605 / 500 Gaj)</td>
                        <td className="text-end fw-semibold">5,445 / 4,500 Sq Ft</td>
                      </tr>
                      <tr>
                        <td className="fw-semibold text-averon-green">1 Hectare (Jamabandi)</td>
                        <td>~12.388 HP Bigha · 2.471 Acres</td>
                        <td className="text-end fw-semibold">1,07,639.1 Sq Ft</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p className="text-averon-muted mb-0" style={{ fontSize: '0.78rem', lineHeight: 1.55 }}>
                  <strong>Advisory Note:</strong> Traditional revenue measurements (especially Bigha and Kanal) vary by
                  district and tehsil settlement records. Always verify final dimensions against the official
                  <em> Jamabandi / Tatima</em> or allotment documents prior to purchase.
                </p>
              </div>

              <div className="d-flex flex-wrap gap-2 pt-3 mt-3 border-top border-averon">
                <Link
                  href="/buy-properties"
                  className="btn btn-averon-primary btn-sm d-inline-flex align-items-center gap-2 averon-arrow-shift"
                >
                  <span>Browse Properties</span>
                  <ArrowRight size={14} />
                </Link>
                <Link href="/list-your-property" className="btn btn-averon-outline btn-sm">
                  Submit Property to AVERON
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
