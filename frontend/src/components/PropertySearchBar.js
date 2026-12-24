'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Building2, IndianRupee, MapPin, Maximize2, Search } from 'lucide-react';
import AveronSelect from '@/components/AveronSelect';
import { LOCATION_OPTION_GROUPS, PROPERTY_CATEGORIES } from '@/data/properties';

const PRICE_PRESETS = [
  { label: 'Any Min', value: '' },
  { label: '₹50 Lakh', value: '5000000' },
  { label: '₹1 Crore', value: '10000000' },
  { label: '₹2 Crore', value: '20000000' },
  { label: '₹5 Crore', value: '50000000' },
];

const MAX_PRICE_PRESETS = [
  { label: 'Any Max', value: '' },
  { label: '₹1 Crore', value: '10000000' },
  { label: '₹2.5 Crore', value: '25000000' },
  { label: '₹5 Crore', value: '50000000' },
  { label: '₹10 Crore', value: '100000000' },
  { label: '₹20 Crore+', value: '200000000' },
];

const QUICK_DISCOVERY_LINKS = [
  { label: 'All Properties', href: '/buy-properties' },
  { label: 'Solan Land & Plots', href: '/locations/solan' },
  { label: 'Kasauli Villas', href: '/locations/kasauli' },
  { label: 'Shimla Resorts', href: '/locations/shimla' },
  { label: 'Chandigarh Homes', href: '/locations/chandigarh' },
  { label: 'Mohali Commercial', href: '/locations/mohali' },
];

const LOCATION_DEFAULT_OPTION = [{ label: 'All Locations', value: '' }];

export default function PropertySearchBar({ variant = 'hero' }) {
  const router = useRouter();
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minArea, setMinArea] = useState('');

  const categoryOptions = useMemo(
    () => [
      { label: variant === 'hero' ? 'All Categories' : 'All Property Categories', value: '' },
      ...PROPERTY_CATEGORIES.map((cat) => ({ label: cat.name, value: cat.name })),
    ],
    [variant]
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (location.trim()) params.set('district', location.trim());
    if (category) params.set('category', category);
    if (minPrice) params.set('minPrice', minPrice);
    if (maxPrice) params.set('maxPrice', maxPrice);
    if (minArea) params.set('minArea', minArea);
    router.push(`/buy-properties?${params.toString()}`);
  };

  if (variant === 'hero') {
    return (
      <div className="averon-hero-search-dock">
        <form
          onSubmit={handleSubmit}
          className="averon-hero-glass-bar"
          aria-label="Search AVERON properties"
        >
          <div className="averon-glass-fields">
            <div className="averon-glass-field">
              <label htmlFor="search-loc-hero" className="averon-glass-label">
                Location
              </label>
              <AveronSelect
                id="search-loc-hero"
                variant="glass"
                value={location}
                onChange={setLocation}
                options={LOCATION_DEFAULT_OPTION}
                groups={LOCATION_OPTION_GROUPS}
                placeholder="All Locations"
                searchPlaceholder="Search district..."
                searchable
                ariaLabel="Location"
              />
            </div>

            <div className="averon-glass-field">
              <label htmlFor="search-cat-hero" className="averon-glass-label">
                Property Type
              </label>
              <AveronSelect
                id="search-cat-hero"
                variant="glass"
                value={category}
                onChange={setCategory}
                options={categoryOptions}
                placeholder="All Categories"
                searchable={false}
                ariaLabel="Property Type"
              />
            </div>

            <div className="averon-glass-field">
              <label htmlFor="search-min-hero" className="averon-glass-label">
                Min Price
              </label>
              <AveronSelect
                id="search-min-hero"
                variant="glass"
                value={minPrice}
                onChange={setMinPrice}
                options={PRICE_PRESETS}
                placeholder="Any Min"
                searchable={false}
                ariaLabel="Min Price"
              />
            </div>

            <div className="averon-glass-field">
              <label htmlFor="search-max-hero" className="averon-glass-label">
                Max Price
              </label>
              <AveronSelect
                id="search-max-hero"
                variant="glass"
                value={maxPrice}
                onChange={setMaxPrice}
                options={MAX_PRICE_PRESETS}
                placeholder="Any Max"
                searchable={false}
                ariaLabel="Max Price"
              />
            </div>

            <div className="averon-glass-field averon-glass-field-last">
              <label htmlFor="search-area-hero" className="averon-glass-label">
                Min Area (Sq Ft)
              </label>
              <input
                id="search-area-hero"
                type="number"
                min="0"
                className="averon-glass-input"
                placeholder="e.g. 2500"
                value={minArea}
                onChange={(e) => setMinArea(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" className="averon-glass-search-btn">
            <Search size={15} />
            <span>Search</span>
          </button>
        </form>

        <div className="averon-hero-suggestions">
          <span className="averon-hero-suggest-label">Curated Markets:</span>
          <div className="d-flex flex-wrap justify-content-center gap-2">
            {QUICK_DISCOVERY_LINKS.map((item) => (
              <Link key={item.href} href={item.href} className="averon-hero-chip">
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-averon rounded-2 p-4 shadow-sm"
      aria-label="Search AVERON properties"
    >
      <div className="row g-3 align-items-end">
        <div className="col-12 col-md-6 col-lg-3">
          <label
            htmlFor={`search-loc-${variant}`}
            className="form-label text-uppercase text-averon-green fw-semibold d-flex align-items-center gap-1 mb-1"
            style={{ fontSize: '0.69rem', letterSpacing: '0.12em' }}
          >
            <MapPin size={12} className="text-averon-gold-dark" />
            <span>Location</span>
          </label>
          <AveronSelect
            id={`search-loc-${variant}`}
            variant="ivory"
            value={location}
            onChange={setLocation}
            options={LOCATION_DEFAULT_OPTION}
            groups={LOCATION_OPTION_GROUPS}
            placeholder="All Locations"
            searchPlaceholder="Search district..."
            searchable
          />
        </div>

        <div className="col-12 col-md-6 col-lg-3">
          <label
            htmlFor={`search-cat-${variant}`}
            className="form-label text-uppercase text-averon-green fw-semibold d-flex align-items-center gap-1 mb-1"
            style={{ fontSize: '0.69rem', letterSpacing: '0.12em' }}
          >
            <Building2 size={12} className="text-averon-gold-dark" />
            <span>Property Type</span>
          </label>
          <AveronSelect
            id={`search-cat-${variant}`}
            variant="ivory"
            value={category}
            onChange={setCategory}
            options={categoryOptions}
            placeholder="All Property Categories"
            searchable={false}
          />
        </div>

        <div className="col-6 col-md-4 col-lg-2">
          <label
            htmlFor={`search-min-${variant}`}
            className="form-label text-uppercase text-averon-green fw-semibold d-flex align-items-center gap-1 mb-1"
            style={{ fontSize: '0.69rem', letterSpacing: '0.12em' }}
          >
            <IndianRupee size={12} className="text-averon-gold-dark" />
            <span>Min Price</span>
          </label>
          <AveronSelect
            id={`search-min-${variant}`}
            variant="ivory"
            value={minPrice}
            onChange={setMinPrice}
            options={PRICE_PRESETS}
            placeholder="Any Min"
            searchable={false}
          />
        </div>

        <div className="col-6 col-md-4 col-lg-2">
          <label
            htmlFor={`search-max-${variant}`}
            className="form-label text-uppercase text-averon-green fw-semibold d-flex align-items-center gap-1 mb-1"
            style={{ fontSize: '0.69rem', letterSpacing: '0.12em' }}
          >
            <IndianRupee size={12} className="text-averon-gold-dark" />
            <span>Max Price</span>
          </label>
          <AveronSelect
            id={`search-max-${variant}`}
            variant="ivory"
            value={maxPrice}
            onChange={setMaxPrice}
            options={MAX_PRICE_PRESETS}
            placeholder="Any Max"
            searchable={false}
          />
        </div>

        <div className="col-12 col-md-4 col-lg-2">
          <label
            htmlFor={`search-area-${variant}`}
            className="form-label text-uppercase text-averon-green fw-semibold d-flex align-items-center gap-1 mb-1"
            style={{ fontSize: '0.69rem', letterSpacing: '0.12em' }}
          >
            <Maximize2 size={12} className="text-averon-gold-dark" />
            <span>Min Area (Sq Ft)</span>
          </label>
          <input
            id={`search-area-${variant}`}
            type="number"
            min="0"
            className="form-control"
            placeholder="e.g. 2500"
            value={minArea}
            onChange={(e) => setMinArea(e.target.value)}
          />
        </div>

        <div className="col-12 d-flex justify-content-between align-items-center flex-wrap gap-3 pt-3 mt-2 border-top border-averon">
          <div className="d-flex flex-wrap align-items-center gap-2">
            <span
              className="text-uppercase text-averon-muted fw-semibold me-1"
              style={{ fontSize: '0.68rem', letterSpacing: '0.12em' }}
            >
              Curated Markets:
            </span>
            {QUICK_DISCOVERY_LINKS.map((item) => (
              <Link key={item.href} href={item.href} className="averon-quick-pill">
                {item.label}
              </Link>
            ))}
          </div>
          <button
            type="submit"
            className="btn btn-averon-gold d-inline-flex align-items-center justify-content-center gap-2 px-4 ms-auto"
          >
            <Search size={15} />
            <span>Search Properties</span>
          </button>
        </div>
      </div>
    </form>
  );
}
