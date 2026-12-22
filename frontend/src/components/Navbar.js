'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Building2, ChevronDown, LayoutDashboard, LogIn, LogOut, PlusCircle } from 'lucide-react';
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

  const isActive = (href) => pathname === href;

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  return (
    <header className="sticky-top averon-navbar">
      <div className="d-none d-lg-block averon-topbar py-1">
        <div className="container d-flex justify-content-between align-items-center small" style={{ fontSize: '0.75rem', letterSpacing: '0.03em' }}>
          <span className="text-light text-opacity-85">
            Exclusive Property Buying &amp; Selling Consultancy &nbsp;·&nbsp; Himachal Pradesh · Chandigarh · Mohali · Panchkula
          </span>
          <span className="text-averon-gold fw-semibold">
            Centralised Advisory &amp; Reviewed Property Mandates
          </span>
        </div>
      </div>

      <nav className="navbar navbar-expand-xl py-2" aria-label="AVERON Primary Navigation">
        <div className="container">
          <Link className="navbar-brand d-flex align-items-center py-1" href="/">
            <img
              src="/images/averon-logo.svg"
              alt="AVERON Property Consultants"
              height={44}
              style={{ width: 'auto' }}
            />
          </Link>

          <button
            className="navbar-toggler border-averon"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#averonMainNav"
            aria-controls="averonMainNav"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon" />
          </button>

          <div className="collapse navbar-collapse" id="averonMainNav">
            <ul className="navbar-nav mx-auto mb-2 mb-xl-0 align-items-xl-center gap-xl-1">
              <li className="nav-item">
                <Link className={`nav-link ${isActive('/') ? 'active fw-semibold' : ''}`} href="/">
                  Home
                </Link>
              </li>

              <li className="nav-item">
                <Link
                  className={`nav-link ${isActive('/buy-properties') ? 'active fw-semibold' : ''}`}
                  href="/buy-properties"
                >
                  Buy Properties
                </Link>
              </li>

              <li className="nav-item dropdown">
                <a
                  className="nav-link d-inline-flex align-items-center gap-1"
                  href="#"
                  role="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  <span>Property Categories</span>
                  <ChevronDown size={14} />
                </a>
                <ul className="dropdown-menu">
                  {CATEGORY_LINKS.map((item) => (
                    <li key={item.href}>
                      <Link className="dropdown-item d-flex align-items-center gap-2" href={item.href}>
                        <Building2 size={14} className="text-averon-green" />
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  ))}
                  <li><hr className="dropdown-divider" /></li>
                  <li>
                    <Link className="dropdown-item fw-semibold text-averon-green" href="/buy-properties">
                      Browse All 10 Categories
                    </Link>
                  </li>
                </ul>
              </li>

              <li className="nav-item">
                <Link
                  className={`nav-link ${isActive('/list-your-property') ? 'active fw-semibold' : ''}`}
                  href="/list-your-property"
                >
                  List Your Property
                </Link>
              </li>

              <li className="nav-item">
                <Link className={`nav-link ${isActive('/about') ? 'active fw-semibold' : ''}`} href="/about">
                  About Us
                </Link>
              </li>

              <li className="nav-item">
                <Link className={`nav-link ${isActive('/contact') ? 'active fw-semibold' : ''}`} href="/contact">
                  Contact
                </Link>
              </li>
            </ul>

            <div className="d-flex flex-column flex-xl-row align-items-stretch align-items-xl-center gap-2 mt-2 mt-xl-0">
              {user ? (
                <>
                  <Link
                    href={getDashboardPathForRole(user.role)}
                    className="btn btn-averon-outline btn-sm d-inline-flex align-items-center justify-content-center gap-1 px-3 py-2"
                  >
                    <LayoutDashboard size={15} />
                    <span>{user.name.split(' ')[0]} · Dashboard</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center justify-content-center gap-1 px-3 py-2"
                  >
                    <LogOut size={15} />
                    <span>Logout</span>
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  className="btn btn-averon-outline btn-sm d-inline-flex align-items-center justify-content-center gap-1 px-3 py-2"
                >
                  <LogIn size={15} />
                  <span>Login / Register</span>
                </Link>
              )}

              <Link
                href="/list-your-property"
                className="btn btn-averon-gold btn-sm d-inline-flex align-items-center justify-content-center gap-1 px-3 py-2"
              >
                <PlusCircle size={15} />
                <span>LIST YOUR PROPERTY</span>
              </Link>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
