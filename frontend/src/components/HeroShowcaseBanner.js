'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  PlusCircle,
  ShieldCheck,
} from 'lucide-react';
import PropertySearchBar from '@/components/PropertySearchBar';

const HERO_SLIDES = [
  {
    id: 'pine-estates',
    eyebrow: 'Solan · Kasauli · Shimla',
    title: 'Private Mountain Villas & Land',
    caption: 'Reviewed hillside estates, pine-ridge retreats, and clear-frontage parcels.',
    href: '/villas-and-cottages',
    ctaLabel: 'Explore Villas & Cottages',
    image: '/images/hero-forest-villa.jpg',
    objectPosition: '70% 42%',
  },
  {
    id: 'kasauli-ridges',
    eyebrow: 'Kasauli Ridge · Himachal Pradesh',
    title: 'Curated Ridge Cottages & Homes',
    caption: 'Stone-and-cedar residences crafted around tranquil pine valley vistas.',
    href: '/locations/kasauli',
    ctaLabel: 'Explore Kasauli',
    image: '/images/villa-kasauli.jpg',
    objectPosition: 'center 45%',
  },
  {
    id: 'himachal-hospitality',
    eyebrow: 'Mashobra · Shimla Corridor',
    title: 'Hotels, Resorts & Retreat Assets',
    caption: 'Operational hospitality holdings and boutique hill resort investments.',
    href: '/hotels-and-resorts',
    ctaLabel: 'Explore Hospitality',
    image: '/images/resort-shimla.jpg',
    objectPosition: 'center 48%',
  },
  {
    id: 'tricity-holdings',
    eyebrow: 'Chandigarh · Mohali · Panchkula',
    title: 'Sector Homes & Commercial Assets',
    caption: 'Modern independent residences and prime commercial mandates across Tricity.',
    href: '/residential-properties',
    ctaLabel: 'Explore Tricity',
    image: '/images/residential-chandigarh.jpg',
    objectPosition: 'center 44%',
  },
];

const SLIDE_INTERVAL_MS = 6500;

export default function HeroShowcaseBanner() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const activeSlide = HERO_SLIDES[activeIndex];

  const goToNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  }, []);

  const goToPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  }, []);

  useEffect(() => {
    if (paused) return undefined;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }

    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, SLIDE_INTERVAL_MS);

    return () => clearInterval(timer);
  }, [paused]);

  return (
    <section
      className="averon-hero-section"
      aria-roledescription="carousel"
      aria-label="AVERON Architectural Property Showcase"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      {/* Crossfading Architectural Slide Backgrounds */}
      <div className="averon-hero-slides" aria-hidden="true">
        {HERO_SLIDES.map((slide, idx) => {
          const isCurrent = idx === activeIndex;
          return (
            <div
              key={slide.id}
              className={`averon-hero-slide-layer ${isCurrent ? 'is-active' : ''}`}
              style={{
                backgroundImage: `url('${slide.image}')`,
                backgroundPosition: slide.objectPosition,
              }}
            />
          );
        })}
      </div>

      <div className="averon-hero-overlay" aria-hidden="true" />

      <div className="container position-relative averon-hero-inner" style={{ zIndex: 2 }}>
        <div className="row align-items-end g-4">
          {/* Primary Editorial Hero Typography */}
          <div className="col-lg-7">
            <div className="averon-hero-copy-wrap">
              <span className="averon-eyebrow averon-eyebrow-light">
                Himachal Pradesh · Chandigarh · Mohali · Panchkula
              </span>

              <h1 className="averon-hero-title mb-3">
                Find the Right Property.
                <span className="averon-hero-title-accent">Make the Right Move.</span>
              </h1>

              <p className="averon-hero-lead mb-4">
                Discover land, villas, hotels, resorts and commercial properties with AVERON Property Consultants.
              </p>

              <div className="d-flex flex-wrap align-items-center gap-3 mb-3">
                <Link
                  href="/buy-properties"
                  className="btn btn-averon-gold rounded-pill d-inline-flex align-items-center gap-2 averon-arrow-shift px-4"
                >
                  <span>Buy Property</span>
                  <ArrowRight size={15} />
                </Link>
                <Link
                  href="/list-your-property"
                  className="btn btn-averon-outline-light rounded-pill d-inline-flex align-items-center gap-2 px-4"
                >
                  <PlusCircle size={15} />
                  <span>List Your Property</span>
                </Link>
              </div>

              <div className="averon-hero-trust-row">
                <span className="averon-hero-trust-item">
                  <ShieldCheck size={14} className="text-averon-gold flex-shrink-0" />
                  <span>Reviewed Mandates Only</span>
                </span>
                <span className="averon-hero-trust-item">
                  <CheckCircle2 size={14} className="text-averon-gold flex-shrink-0" />
                  <span>Protected Private Contacts</span>
                </span>
                <span className="averon-hero-trust-item">
                  <CheckCircle2 size={14} className="text-averon-gold flex-shrink-0" />
                  <span>Buying &amp; Selling Exclusively</span>
                </span>
              </div>
            </div>
          </div>

          {/* Right Editorial Multi-Slide Spotlight Card */}
          <div className="col-lg-5 d-flex justify-content-lg-end">
            <div className="averon-banner-spotlight">
              <div className="averon-banner-spotlight-head">
                <div className="d-flex align-items-center gap-2">
                  <span className="averon-banner-counter tabular-nums">
                    {String(activeIndex + 1).padStart(2, '0')} / {String(HERO_SLIDES.length).padStart(2, '0')}
                  </span>
                  <div className="averon-banner-dots" role="tablist" aria-label="Choose showcase slide">
                    {HERO_SLIDES.map((slide, idx) => (
                      <button
                        key={slide.id}
                        type="button"
                        role="tab"
                        aria-selected={idx === activeIndex}
                        aria-label={`Show slide ${idx + 1}: ${slide.title}`}
                        onClick={() => setActiveIndex(idx)}
                        className={`averon-banner-dot ${idx === activeIndex ? 'is-active' : ''}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="d-flex align-items-center gap-1">
                  <button
                    type="button"
                    onClick={goToPrev}
                    className="averon-banner-arrow-btn"
                    aria-label="Previous showcase slide"
                  >
                    <ChevronLeft size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={goToNext}
                    className="averon-banner-arrow-btn"
                    aria-label="Next showcase slide"
                  >
                    <ChevronRight size={15} />
                  </button>
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSlide.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="averon-banner-spotlight-body"
                >
                  <div className="averon-banner-slide-eyebrow">{activeSlide.eyebrow}</div>
                  <h2 className="averon-banner-slide-title">{activeSlide.title}</h2>
                  <p className="averon-banner-slide-caption">{activeSlide.caption}</p>
                  <Link href={activeSlide.href} className="averon-banner-slide-link averon-arrow-shift">
                    <span>{activeSlide.ctaLabel}</span>
                    <ArrowRight size={14} />
                  </Link>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Centered Docked Glass Search Bar */}
        <div id="property-search" className="w-100">
          <PropertySearchBar variant="hero" />
        </div>
      </div>
    </section>
  );
}
