'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, Filter, Loader2, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import EditorialHeader from '@/components/EditorialHeader';
import PropertyCard from '@/components/PropertyCard';
import { CATEGORY_GROUPS, AREA_UNITS, PROPERTY_CATEGORIES } from '@/data/properties';
import { fetchPublicProperties } from '@/lib/api';

const DISTRICTS = ['Solan', 'Shimla', 'Chandigarh', 'SAS Nagar (Mohali)', 'Panchkula'];
const PAGE_SIZE = 6;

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
                  <label className="form-label small fw-semibold mb-1">Property Category</label>
                  <select
                    className="form-select form-select-sm"
                    value={filters.category}
                    onChange={(e) => updateFilter('category', e.target.value)}
                  >
                    <option value="">All Categories</option>
                    {PROPERTY_CATEGORIES.map((cat) => (
                      <option key={cat.slug} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="form-label small fw-semibold mb-1">District</label>
                  <select
                    className="form-select form-select-sm"
                    value={filters.district}
                    onChange={(e) => updateFilter('district', e.target.value)}
                  >
                    <option value="">All Districts</option>
                    {DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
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
                  <label className="form-label small fw-semibold mb-1">Area Measurement Unit</label>
                  <select
                    className="form-select form-select-sm"
                    value={filters.areaUnit}
                    onChange={(e) => updateFilter('areaUnit', e.target.value)}
                  >
                    <option value="">Any Measurement Unit</option>
                    {AREA_UNITS.map((unit) => (
                      <option key={unit} value={unit}>
                        {unit}
                      </option>
                    ))}
                  </select>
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
                      <label className="form-label small fw-semibold mb-1">Property Status</label>
                      <select
                        className="form-select form-select-sm"
                        value={filters.status}
                        onChange={(e) => updateFilter('status', e.target.value)}
                      >
                        <option value="">All Available &amp; Active</option>
                        <option value="Available">Available</option>
                        <option value="Under Negotiation">Under Negotiation</option>
                      </select>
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
                <select
                  id="sort-select"
                  className="form-select form-select-sm"
                  value={filters.sort}
                  onChange={(e) => updateFilter('sort', e.target.value)}
                >
                  <option value="recent">Recently Added</option>
                  <option value="featured">Featured Listings</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="area_desc">Largest Area</option>
                </select>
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
