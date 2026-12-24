'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, Filter, Loader2, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import EditorialHeader from '@/components/EditorialHeader';
import PropertyCard from '@/components/PropertyCard';
import { AREA_UNITS, CATEGORY_GROUPS, LOCATION_OPTION_GROUPS, PROPERTY_CATEGORIES } from '@/data/properties';
import AveronSelect from '@/components/AveronSelect';
import { fetchPublicProperties } from '@/lib/api';

const PAGE_SIZE = 6;

const CATEGORY_FILTER_OPTIONS = [
  { label: 'All Categories', value: '' },
  ...PROPERTY_CATEGORIES.map((cat) => ({ label: cat.name, value: cat.name })),
];

const DISTRICT_DEFAULT_OPTION = [{ label: 'All Districts', value: '' }];

const AREA_UNIT_OPTIONS = [
  { label: 'Any Measurement Unit', value: '' },
  ...AREA_UNITS.map((unit) => ({ label: unit, value: unit })),
];

const STATUS_OPTIONS = [
  { label: 'All Available & Active', value: '' },
  { label: 'Available', value: 'Available' },
  { label: 'Under Negotiation', value: 'Under Negotiation' },
];

const SORT_OPTIONS = [
  { label: 'Recently Added', value: 'recent' },
  { label: 'Featured Listings', value: 'featured' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
  { label: 'Largest Area', value: 'area_desc' },
];

export default function PropertyExplorer({
  initialProperties = [],
  initialTotal = 0,
  initialGroup = '',
  initialCategory = '',
  initialSearchParams = {},
  pageTitle = 'Buy Verified Properties',
  pageSubtitle = 'Explore curated land, plots, luxury villas, cottages, hospitality assets, and commercial holdings across Himachal Pradesh and Chandigarh Tricity.',
  lockedGroup = '',
  compactHeader = false,
}) {
  const [filters, setFilters] = useState({
    q: initialSearchParams.q || '',
    category: initialSearchParams.category || initialCategory || '',
    group: lockedGroup || initialSearchParams.group || initialGroup || '',
    district: initialSearchParams.district || '',
    city: initialSearchParams.city || '',
    locality: initialSearchParams.locality || '',
    minPrice: initialSearchParams.minPrice || '',
    maxPrice: initialSearchParams.maxPrice || '',
    minArea: initialSearchParams.minArea || '',
    maxArea: initialSearchParams.maxArea || '',
    areaUnit: initialSearchParams.areaUnit || '',
    roadAccess: initialSearchParams.roadAccess || '',
    waterFacility: initialSearchParams.waterFacility || '',
    electricityFacility: initialSearchParams.electricityFacility || '',
    status: initialSearchParams.status || '',
    featured: initialSearchParams.featured || '',
    sort: initialSearchParams.sort || 'recent',
  });

  const [items, setItems] = useState(initialProperties);
  const [total, setTotal] = useState(initialTotal || initialProperties.length);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const data = await fetchPublicProperties(
          { ...filters, limit: '50' },
          { signal: controller.signal }
        );
        setItems(data.items || []);
        setTotal(data.total ?? (data.items || []).length);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Unable to filter properties right now.');
        }
      } finally {
        setLoading(false);
      }
    }, 220);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [filters]);

  const visibleItems = items.slice(0, visibleCount);

  const updateFilter = (key, value) => {
    setVisibleCount(PAGE_SIZE);
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const resetFilters = () => {
    setVisibleCount(PAGE_SIZE);
    setFilters({
      q: '',
      category: initialCategory || '',
      group: lockedGroup || '',
      district: '',
      city: '',
      locality: '',
      minPrice: '',
      maxPrice: '',
      minArea: '',
      maxArea: '',
      areaUnit: '',
      roadAccess: '',
      waterFacility: '',
      electricityFacility: '',
      status: '',
      featured: '',
      sort: 'recent',
    });
  };

  return (
    <div className="bg-averon-ivory">
      {!compactHeader && (
        <EditorialHeader
          eyebrow="AVERON Property Portfolio"
          title={pageTitle}
          subtitle={pageSubtitle}
        />
      )}

      {!lockedGroup && !compactHeader && (
        <div id="categories" className="bg-white border-bottom border-averon py-3">
          <div className="container d-flex flex-wrap align-items-center gap-2">
            <span
              className="text-uppercase text-averon-muted fw-semibold me-1"
              style={{ fontSize: '0.68rem', letterSpacing: '0.14em' }}
            >
              Asset Classes:
            </span>
            <Link href="/buy-properties" className="averon-quick-pill">
              All Properties
            </Link>
            {CATEGORY_GROUPS.map((grp) => (
              <Link key={grp.slug} href={grp.route} className="averon-quick-pill">
                {grp.title}
              </Link>
            ))}
          </div>
        </div>
      )}

      <section className="py-5">
        <div className="container">
          <div className="d-lg-none mb-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              className="btn btn-averon-outline w-100 d-flex justify-content-between align-items-center"
              aria-expanded={mobileFiltersOpen}
            >
              <span className="d-inline-flex align-items-center gap-2">
                <Filter size={15} />
                <span>Filter &amp; Refine Properties</span>
              </span>
              <ChevronDown
                size={16}
                style={{
                  transform: mobileFiltersOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s ease',
                }}
              />
            </button>
          </div>

          <div className="row g-4">
            <aside className={`col-lg-3 ${mobileFiltersOpen ? 'd-block' : 'd-none d-lg-block'}`}>
              <div
                className="bg-white border border-averon rounded-2 p-4 shadow-sm averon-sticky-sidebar"
                style={{ borderTop: '2px solid var(--averon-gold)' }}
              >
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="h5 font-serif fw-semibold mb-0 d-inline-flex align-items-center gap-2">
                  <Filter size={17} className="text-averon-green" />
                  <span>Filter Properties</span>
                </h2>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="btn btn-link btn-sm text-decoration-none text-averon-green p-0 d-inline-flex align-items-center gap-1"
                >
                  <RotateCcw size={13} />
                  <span>Reset</span>
                </button>
              </div>

              <div className="d-flex flex-column gap-3">
                <div>
                  <label className="form-label small fw-semibold mb-1">Keyword / ID</label>
                  <div className="input-group input-group-sm">
                    <span className="input-group-text bg-white border-averon">
                      <Search size={14} />
                    </span>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Title, locality or AVR-PROP..."
                      value={filters.q}
                      onChange={(e) => updateFilter('q', e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="filter-cat-select" className="form-label small fw-semibold mb-1">
                    Property Category
                  </label>
                  <AveronSelect
                    id="filter-cat-select"
                    variant="ivory-sm"
                    value={filters.category}
                    onChange={(val) => updateFilter('category', val)}
                    options={CATEGORY_FILTER_OPTIONS}
                    placeholder="All Categories"
                    searchable={false}
                  />
                </div>

                <div>
                  <label htmlFor="filter-district-select" className="form-label small fw-semibold mb-1">
                    District
                  </label>
                  <AveronSelect
                    id="filter-district-select"
                    variant="ivory-sm"
                    value={filters.district}
                    onChange={(val) => updateFilter('district', val)}
                    options={DISTRICT_DEFAULT_OPTION}
                    groups={LOCATION_OPTION_GROUPS}
                    placeholder="All Districts"
                    searchPlaceholder="Search district..."
                    searchable
                  />
                </div>

                <div className="row g-2">
                  <div className="col-6">
                    <label className="form-label small fw-semibold mb-1">City / Town</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="e.g. Solan"
                      value={filters.city}
                      onChange={(e) => updateFilter('city', e.target.value)}
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label small fw-semibold mb-1">Locality</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="e.g. Chandi"
                      value={filters.locality}
                      onChange={(e) => updateFilter('locality', e.target.value)}
                    />
                  </div>
                </div>

                <div className="row g-2">
                  <div className="col-6">
                    <label className="form-label small fw-semibold mb-1">Min Price (₹)</label>
                    <input
                      type="number"
                      min="0"
                      className="form-control form-control-sm"
                      placeholder="e.g. 5000000"
                      value={filters.minPrice}
                      onChange={(e) => updateFilter('minPrice', e.target.value)}
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label small fw-semibold mb-1">Max Price (₹)</label>
                    <input
                      type="number"
                      min="0"
                      className="form-control form-control-sm"
                      placeholder="e.g. 50000000"
                      value={filters.maxPrice}
                      onChange={(e) => updateFilter('maxPrice', e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="filter-unit-select" className="form-label small fw-semibold mb-1">
                    Area Measurement Unit
                  </label>
                  <AveronSelect
                    id="filter-unit-select"
                    variant="ivory-sm"
                    value={filters.areaUnit}
                    onChange={(val) => updateFilter('areaUnit', val)}
                    options={AREA_UNIT_OPTIONS}
                    placeholder="Any Measurement Unit"
                    searchable={false}
                  />
                </div>

                <div className="row g-2">
                  <div className="col-6">
                    <label className="form-label small fw-semibold mb-1">Min Area</label>
                    <input
                      type="number"
                      min="0"
                      className="form-control form-control-sm"
                      placeholder={filters.areaUnit ? `Min ${filters.areaUnit}` : 'Min Sq Ft'}
                      value={filters.minArea}
                      onChange={(e) => updateFilter('minArea', e.target.value)}
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label small fw-semibold mb-1">Max Area</label>
                    <input
                      type="number"
                      min="0"
                      className="form-control form-control-sm"
                      placeholder={filters.areaUnit ? `Max ${filters.areaUnit}` : 'Max Sq Ft'}
                      value={filters.maxArea}
                      onChange={(e) => updateFilter('maxArea', e.target.value)}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowAdvanced((s) => !s)}
                  className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center justify-content-center gap-2"
                >
                  <SlidersHorizontal size={14} />
                  <span>{showAdvanced ? 'Hide Facility Filters' : 'Facilities & Status'}</span>
                </button>

                {showAdvanced && (
                  <div className="d-flex flex-column gap-2 pt-2 border-top border-averon">
                    <div className="form-check small">
                      <input
                        id="filter-road"
                        className="form-check-input"
                        type="checkbox"
                        checked={filters.roadAccess === 'yes'}
                        onChange={(e) => updateFilter('roadAccess', e.target.checked ? 'yes' : '')}
                      />
                      <label className="form-check-label" htmlFor="filter-road">
                        Verified Road Access
                      </label>
                    </div>
                    <div className="form-check small">
                      <input
                        id="filter-water"
                        className="form-check-input"
                        type="checkbox"
                        checked={filters.waterFacility === 'yes'}
                        onChange={(e) => updateFilter('waterFacility', e.target.checked ? 'yes' : '')}
                      />
                      <label className="form-check-label" htmlFor="filter-water">
                        Water Facility Available
                      </label>
                    </div>
                    <div className="form-check small">
                      <input
                        id="filter-electricity"
                        className="form-check-input"
                        type="checkbox"
                        checked={filters.electricityFacility === 'yes'}
                        onChange={(e) => updateFilter('electricityFacility', e.target.checked ? 'yes' : '')}
                      />
                      <label className="form-check-label" htmlFor="filter-electricity">
                        Electricity Facility Available
                      </label>
                    </div>

                    <div className="mt-1">
                      <label htmlFor="filter-status-select" className="form-label small fw-semibold mb-1">
                        Property Status
                      </label>
                      <AveronSelect
                        id="filter-status-select"
                        variant="ivory-sm"
                        value={filters.status}
                        onChange={(val) => updateFilter('status', val)}
                        options={STATUS_OPTIONS}
                        placeholder="All Available & Active"
                        searchable={false}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </aside>

          <div className="col-lg-9">
            <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 bg-white border border-averon rounded-3 px-3 py-2 mb-4 shadow-sm">
              <div className="small text-averon-muted d-flex align-items-center gap-2">
                {loading && <Loader2 size={14} className="spin" />}
                <span>
                  Showing <strong className="text-dark">{visibleItems.length}</strong> of{' '}
                  <strong className="text-dark">{total}</strong> approved properties for sale
                </span>
              </div>

              <div className="d-flex align-items-center gap-2">
                <label htmlFor="sort-select" className="small text-averon-muted text-nowrap mb-0">
                  Sort by:
                </label>
                <div style={{ minWidth: '185px' }}>
                  <AveronSelect
                    id="sort-select"
                    variant="ivory-sm"
                    align="right"
                    value={filters.sort}
                    onChange={(val) => updateFilter('sort', val)}
                    options={SORT_OPTIONS}
                    placeholder="Recently Added"
                    searchable={false}
                  />
                </div>
              </div>
            </div>

            {error && <div className="alert alert-danger small mb-4">{error}</div>}

            {items.length === 0 ? (
              <div className="bg-white border border-averon rounded-3 p-5 text-center shadow-sm">
                <h3 className="h4 font-serif text-averon-green mb-2">No Matching Properties Found</h3>
                <p className="small text-averon-muted mb-4">
                  Try widening your budget, clearing location keywords, or resetting the filters to browse all
                  approved AVERON listings.
                </p>
                <button type="button" onClick={resetFilters} className="btn btn-averon-primary btn-sm">
                  Reset All Filters
                </button>
              </div>
            ) : (
              <>
                <div className="row g-4">
                  {visibleItems.map((property) => (
                    <div key={property.id} className="col-md-6">
                      <PropertyCard property={property} />
                    </div>
                  ))}
                </div>

                {visibleCount < items.length && (
                  <div className="text-center mt-5">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                      className="btn btn-averon-outline px-4"
                    >
                      Load More Properties ({items.length - visibleCount} remaining)
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
    </div>
  );
}
