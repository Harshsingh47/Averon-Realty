'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  ChevronDown,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  PlusCircle,
  X,
} from 'lucide-react';
import AveronBrand from '@/components/AveronBrand';
import { getDashboardPathForRole, useAuth } from '@/components/AuthProvider';

const CATEGORY_LINKS = [
  { label: 'Land and Plots', href: '/land-and-plots' },
  { label: 'Villas and Cottages', href: '/villas-and-cottages' },
  { label: 'Hotels and Resorts', href: '/hotels-and-resorts' },
  { label: 'Commercial Properties', href: '/commercial-properties' },
  { label: 'Residential Properties', href: '/residential-properties' },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const dropdownRef = useRef(null);

  const [scrolled, setScrolled] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHomeRoute = pathname === '/';
  const isHomeTop = isHomeRoute && !scrolled && !mobileOpen;

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 28);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setCatOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const isActive = (href) => pathname === href;
  const isCategoryRoute = CATEGORY_LINKS.some((c) => pathname === c.href);

  const handleLogout = async () => {
    setMobileOpen(false);
    await logout();
    router.push('/');
  };

  return (
    <header
      className={`averon-header-wrap ${
        isHomeRoute ? 'averon-header-fixed' : ''
      } ${
        isHomeTop ? 'averon-header-hero' : 'averon-header-ivory'
      } ${scrolled ? 'averon-header-scrolled' : ''}`}
    >
      {/* Compact Editorial Announcement Strip (inner pages only so hero opens full-bleed) */}
      {!isHomeRoute && (
        <div className="d-none d-lg-flex averon-topbar">
          <div className="container d-flex justify-content-between align-items-center text-light text-opacity-85">
            <span>
              Exclusive Property Buying &amp; Selling Consultancy &nbsp;·&nbsp; Himachal Pradesh · Chandigarh · Mohali · Panchkula
            </span>
            <span className="text-averon-gold fw-medium">
              Centralised Advisory &amp; Reviewed Mandates
            </span>
          </div>
        </div>
      )}

      {/* Main Single-Row Architectural Navbar */}
      <nav
        className={`averon-main-nav ${isHomeTop ? 'averon-nav-over-hero' : ''}`}
        aria-label="AVERON Primary Navigation"
      >
        <div className="container">
          <div
            className={`d-flex align-items-center justify-content-between gap-2 gap-xxl-4 ${
              isHomeTop ? 'averon-nav-glass-pill' : ''
            }`}
          >
            <Link
              className="d-inline-flex align-items-center flex-shrink-0 text-decoration-none"
              href="/"
              onClick={() => setMobileOpen(false)}
            >
              <AveronBrand variant={isHomeTop ? 'light' : 'dark'} size="md" />
            </Link>

            {/* Desktop Navigation Links — Strictly Single-Line */}
            <div className="d-none d-xl-flex align-items-center justify-content-center gap-1 flex-nowrap">
              <Link
                className={`averon-nav-link ${isHomeTop ? 'averon-nav-link-light' : 'averon-nav-link-dark'} ${
                  isActive('/') ? 'is-active' : ''
                }`}
                href="/"
              >
                Home
              </Link>

              <Link
                className={`averon-nav-link ${isHomeTop ? 'averon-nav-link-light' : 'averon-nav-link-dark'} ${
                  isActive('/buy-properties') ? 'is-active' : ''
                }`}
                href="/buy-properties"
              >
                Buy Properties
              </Link>

              <div className="position-relative flex-shrink-0" ref={dropdownRef}>
                <button
                  type="button"
                  className={`averon-nav-link ${isHomeTop ? 'averon-nav-link-light' : 'averon-nav-link-dark'} ${
                    isCategoryRoute ? 'is-active' : ''
                  }`}
                  onClick={() => setCatOpen((prev) => !prev)}
                  aria-expanded={catOpen}
                  aria-haspopup="true"
                >
                  <span>Property Categories</span>
                  <ChevronDown
                    size={13}
                    className="flex-shrink-0"
                    style={{
                      transform: catOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.2s ease',
                    }}
                  />
                </button>

                <AnimatePresence>
                  {catOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={{ duration: 0.18 }}
                      className="averon-dropdown-panel"
                    >
                      {CATEGORY_LINKS.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setCatOpen(false)}
                          className="averon-dropdown-link"
                        >
                          <Building2 size={14} className="text-averon-gold-dark flex-shrink-0" />
                          <span>{item.label}</span>
                        </Link>
                      ))}
                      <div className="border-top border-averon my-1" />
                      <Link
                        href="/buy-properties"
                        onClick={() => setCatOpen(false)}
                        className="averon-dropdown-link fw-semibold text-averon-green"
                      >
                        Browse All 10 Categories
                      </Link>
                      <Link
                        href="/land-converter"
                        onClick={() => setCatOpen(false)}
                        className="averon-dropdown-link text-averon-gold-dark fw-semibold"
                      >
                        Land Area Converter
                      </Link>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <Link
                className={`averon-nav-link ${isHomeTop ? 'averon-nav-link-light' : 'averon-nav-link-dark'} ${
                  isActive('/list-your-property') ? 'is-active' : ''
                }`}
                href="/list-your-property"
              >
                List Your Property
              </Link>

              <Link
                className={`averon-nav-link ${isHomeTop ? 'averon-nav-link-light' : 'averon-nav-link-dark'} ${
                  isActive('/about') ? 'is-active' : ''
                }`}
                href="/about"
              >
                About Us
              </Link>

              <Link
                className={`averon-nav-link ${isHomeTop ? 'averon-nav-link-light' : 'averon-nav-link-dark'} ${
                  isActive('/contact') ? 'is-active' : ''
                }`}
                href="/contact"
              >
                Contact
              </Link>
            </div>

            {/* Desktop Action Cluster — Compact Hairline Auth + Refined Gold CTA */}
            <div className="d-none d-xl-flex align-items-center gap-2 flex-shrink-0 flex-nowrap">
              {user ? (
                <>
                  <Link
                    href={getDashboardPathForRole(user.role)}
                    className={`averon-nav-ghost ${isHomeTop ? 'is-light is-pill' : 'is-dark'}`}
                  >
                    <LayoutDashboard size={14} />
                    <span>{user.name.split(' ')[0]} · Portal</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className={`averon-nav-ghost ${isHomeTop ? 'is-light is-pill' : 'is-dark'}`}
                  >
                    <LogOut size={14} />
                    <span>Logout</span>
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  className={`averon-nav-ghost ${isHomeTop ? 'is-light is-pill' : 'is-dark'}`}
                >
                  <LogIn size={14} />
                  <span>Login / Register</span>
                </Link>
              )}

              <Link href="/list-your-property" className={`averon-nav-cta ${isHomeTop ? 'is-pill' : ''}`}>
                <span>List Your Property</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              className={`d-xl-none btn p-2 border ${
                isHomeTop
                  ? 'rounded-pill text-light border-light border-opacity-25 px-3'
                  : 'rounded-1 text-averon-green border-averon'
              }`}
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Smooth Mobile Navigation Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.24 }}
              className="d-xl-none averon-mobile-drawer overflow-hidden mt-2"
            >
              <div className="container py-3 d-flex flex-column gap-1">
                <Link
                  href="/"
                  onClick={() => setMobileOpen(false)}
                  className={`averon-dropdown-link ${isActive('/') ? 'fw-semibold text-averon-green' : ''}`}
                >
                  Home
                </Link>
                <Link
                  href="/buy-properties"
                  onClick={() => setMobileOpen(false)}
                  className={`averon-dropdown-link ${isActive('/buy-properties') ? 'fw-semibold text-averon-green' : ''}`}
                >
                  Buy Properties
                </Link>

                <div
                  className="px-3 pt-2 pb-1 text-uppercase text-averon-gold-dark fw-semibold"
                  style={{ fontSize: '0.68rem', letterSpacing: '0.16em' }}
                >
                  Property Categories
                </div>
                {CATEGORY_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="averon-dropdown-link ps-4"
                  >
                    <Building2 size={14} className="text-averon-gold-dark" />
                    <span>{item.label}</span>
                  </Link>
                ))}

                <div className="border-top border-averon my-2" />
                <Link href="/land-converter" onClick={() => setMobileOpen(false)} className="averon-dropdown-link">
                  Land Area Converter
                </Link>
                <Link href="/about" onClick={() => setMobileOpen(false)} className="averon-dropdown-link">
                  About Us
                </Link>
                <Link href="/contact" onClick={() => setMobileOpen(false)} className="averon-dropdown-link">
                  Contact
                </Link>

                <div className="d-grid gap-2 mt-3 pt-2 border-top border-averon">
                  {user ? (
                    <>
                      <Link
                        href={getDashboardPathForRole(user.role)}
                        onClick={() => setMobileOpen(false)}
                        className="btn btn-averon-outline d-inline-flex align-items-center justify-content-center gap-2"
                      >
                        <LayoutDashboard size={15} />
                        <span>{user.name.split(' ')[0]} · Dashboard</span>
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="btn btn-outline-secondary d-inline-flex align-items-center justify-content-center gap-2"
                      >
                        <LogOut size={15} />
                        <span>Logout</span>
                      </button>
                    </>
                  ) : (
                    <Link
                      href="/login"
                      onClick={() => setMobileOpen(false)}
                      className="btn btn-averon-outline d-inline-flex align-items-center justify-content-center gap-2"
                    >
                      <LogIn size={15} />
                      <span>Login / Register</span>
                    </Link>
                  )}

                  <Link
                    href="/list-your-property"
                    onClick={() => setMobileOpen(false)}
                    className="btn btn-averon-gold d-inline-flex align-items-center justify-content-center gap-2"
                  >
                    <PlusCircle size={15} />
                    <span>List Your Property</span>
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
}
