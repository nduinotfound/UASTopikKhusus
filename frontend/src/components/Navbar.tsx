'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getUser, isAuthenticated, logout } from '../lib/auth';
import type { AuthUser } from '../lib/auth';

export default function Navbar() {
  const pathname = usePathname();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (isAuthenticated()) {
      setUser(getUser());
    }
  }, [pathname]);

  const navItems = user
    ? [
        { href: '/dashboard', label: 'Dashboard' },
        { href: '/courses', label: 'Courses' },
        ...(user.role === 'instructor'
          ? [{ href: '/dashboard/instructor', label: 'My Courses' }]
          : []),
        ...(user.role === 'admin'
          ? [{ href: '/dashboard/admin', label: 'Analytics' }]
          : []),
        ...(user.role === 'learner'
          ? [{ href: '/assessments', label: 'Quizzes' }]
          : []),
        { href: '/certificates', label: 'Certificates' },
        { href: '/payments', label: 'Payments' },
      ]
    : [
        { href: '/#features', label: 'Features' },
        { href: '/courses', label: 'Courses' },
        { href: '/#contact', label: 'Contact' },
      ];


  return (
    <nav className="navbar">
      <Link href="/" className="logo">
        SmartLearn
      </Link>

      {/* Mobile hamburger */}
      <button
        className="mobile-toggle"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Toggle menu"
      >
        <span className={`hamburger ${mobileOpen ? 'open' : ''}`}></span>
      </button>

      <div className={`nav-links ${mobileOpen ? 'mobile-active' : ''}`}>
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={pathname === item.href ? 'nav-active' : ''}
            onClick={() => setMobileOpen(false)}
          >
            {item.label}
          </Link>
        ))}

        {user ? (
          <div className="user-menu-wrapper">
            <button
              className="user-menu-btn"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <span className="user-avatar">
                {(user.firstName?.[0] || user.email[0]).toUpperCase()}
              </span>
              <span className="user-name">{user.firstName || user.email}</span>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            {menuOpen && (
              <div className="user-dropdown">
                <div className="dropdown-header">
                  <strong>{user.firstName} {user.lastName}</strong>
                  <span>{user.email}</span>
                  <span className="role-badge">{user.role}</span>
                </div>
                <div className="dropdown-divider"></div>
                {user.role === 'instructor' && (
                  <Link href="/dashboard/instructor" className="dropdown-item" onClick={() => setMenuOpen(false)}>
                    🎓 Instructor Dashboard
                  </Link>
                )}
                {user.role === 'instructor' && (
                  <Link href="/dashboard/instructor/courses/new" className="dropdown-item" onClick={() => setMenuOpen(false)}>
                    ＋ Create Course
                  </Link>
                )}
                {(user.role === 'instructor' || user.role === 'admin') && (
                  <div className="dropdown-divider"></div>
                )}
                <button onClick={() => { logout(); }} className="dropdown-item danger">
                  Logout
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="auth-buttons">
            <Link href="/login" className="btn btn-ghost" onClick={() => setMobileOpen(false)}>
              Login
            </Link>
            <Link href="/register" className="btn btn-primary btn-sm" onClick={() => setMobileOpen(false)}>
              Sign Up
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}
