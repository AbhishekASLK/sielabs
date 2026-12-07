'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { getUserAvatarUrl, DiceBearStyle } from '@/lib/avatar';
import type { IssuedCertificate } from '@/lib/certificates';
import { certificateUrl, formatIssueDate, formatIssueMonth, linkedInAddUrl } from '@/lib/certificateLinks';
import { signOut } from "@/lib/clientAuth";

// ── Certificate artwork constants (shared by the on-screen certificate and the PNG export) ──
const SAMPLE_CREDENTIAL_ID = '7f6675c8f080e4fcef1cde129a97dc0d';
const SHIELD_PATH = 'M12 2.5 4.5 5.5v6c0 4.6 3.2 8.7 7.5 10 4.3-1.3 7.5-5.4 7.5-10v-6L12 2.5Z';
const TICK_PATH = 'm8.6 12.2 2.4 2.4 4.6-4.8';
const SEAL_TEXT = 'SIELABS • CERTIFIED • VERIFIED • ';
const SEAL_ARC = 2 * Math.PI * 64; // ring circumference in the 200-unit seal box
// 32-tooth rosette in a 200×200 box: alternating outer (96) and inner (88) radius.
const SEAL_PTS: [number, number][] = Array.from({ length: 64 }, (_, i) => {
  const a = (i * Math.PI) / 32 - Math.PI / 2;
  const r = i % 2 === 0 ? 96 : 88;
  return [100 + r * Math.cos(a), 100 + r * Math.sin(a)];
});
const SEAL_POINTS = SEAL_PTS.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

function getCertCopy(course: string) {
  if (/python/i.test(course) && /machine learning/i.test(course)) {
    return {
      lead: 'has successfully completed the four-month, in-person program',
      scope: '6 modules · Computer fundamentals, Python, SQL & databases, Data Science · Machine Learning & GenAI',
    };
  }
  return { lead: 'has successfully completed the program', scope: '' };
}

function CertificateContent() {
  const searchParams = useSearchParams();

  // A real certificate is looked up by its Credential ID (?id=…). Without one, the page shows a sample.
  const credentialParam = searchParams.get('id')?.trim() || '';
  const isPreview = !credentialParam;
  const [cert, setCert] = useState<IssuedCertificate | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'missing' | 'error'>(isPreview ? 'ready' : 'loading');

  useEffect(() => {
    if (isPreview) return;
    let alive = true;
    fetch(`/api/certificates?id=${encodeURIComponent(credentialParam)}`)
      .then(async (res) => {
        if (!alive) return;
        if (res.status === 404 || res.status === 400) return setStatus('missing');
        if (!res.ok) throw new Error(String(res.status));
        const data = await res.json();
        if (!alive) return;
        setCert(data.certificate);
        setStatus('ready');
      })
      .catch(() => alive && setStatus('error'));
    return () => {
      alive = false;
    };
  }, [credentialParam, isPreview]);

  const shown: IssuedCertificate = cert || {
    credentialId: SAMPLE_CREDENTIAL_ID,
    recipientName: 'Your Name',
    programId: 'python-ml',
    programName: searchParams.get('course') || 'Python with Machine Learning',
    issuedAt: '2027-04-30T00:00:00.000Z',
  };
  const courseName = shown.programName;
  const recipientName = shown.recipientName;
  const certId = shown.credentialId;
  const issueDate = formatIssueDate(shown.issuedAt);
  const issueYear = String(new Date(shown.issuedAt).getFullYear());
  const certCopy = getCertCopy(courseName);

  // User auth state for SieLabs nav
  const [userName, setUserName] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [avatarStyle, setAvatarStyle] = useState<DiceBearStyle>('fun-emoji');
  const [avatarSeed, setAvatarSeed] = useState<string>('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  // Sync logged in user
  useEffect(() => {
    try {
      const stored = localStorage.getItem('user');
      const em = localStorage.getItem('user_email');
      const role = localStorage.getItem('user_role');
      if (stored && stored.trim()) {
        const u = stored.trim();
        setUserName(u);
        setUserEmail(em || (u.includes('@') ? u : null));
        setIsAdmin(role === 'admin' || u === 'admin' || u === 'admin@sielabs.com' || em === 'admin@sielabs.com');
      }
      const savedStyle = localStorage.getItem('sie_avatar_style') as DiceBearStyle;
      const savedSeed = localStorage.getItem('sie_avatar_seed');
      if (savedStyle) setAvatarStyle(savedStyle);
      if (savedSeed) setAvatarSeed(savedSeed);
    } catch { }

    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsDropdownOpen(false);
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [searchParams]);

  const handleLogout = () => {
    void signOut();
    setUserName(null);
    setIsDropdownOpen(false);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const copyText = async (value: string, message: string) => {
    try {
      await navigator.clipboard.writeText(value);
      showToast(message);
    } catch {
      showToast('Could not copy. Please copy it manually.');
    }
  };

  const handleCopyLink = () => copyText(certificateUrl(certId), 'Certificate link copied.');
  const handleCopyId = () => copyText(certId, 'Credential ID copied.');

  const avatarUrl = getUserAvatarUrl(userName || 'SieLabs', avatarStyle, avatarSeed);
  const initial = (userName?.trim().charAt(0) || 'U').toUpperCase();

  return (
    <div
      style={{
        backgroundColor: 'var(--bg, #FAF9F5)',
        color: 'var(--text, #141413)',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'var(--font-sans, system-ui, sans-serif)',
      }}
    >
      {/* ── SIELABS HEADER NAVBAR ── */}
      <header
        style={{
          borderBottom: '1px solid rgba(20, 20, 19, 0.08)',
          backgroundColor: 'var(--bg, #FAF9F5)',
          position: 'sticky',
          top: 0,
          zIndex: 100,
        }}
      >
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px' }}>
          <nav
            aria-label="Main navigation"
            style={{
              padding: '16px 0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '24px',
            }}
          >
            {/* SieLabs Logo */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
              <Link
                href="/"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  textDecoration: 'none',
                  color: '#141413',
                }}
              >
                <img
                  src="/favicon.ico"
                  alt="SieLabs Logo"
                  style={{
                    width: '30px',
                    height: '30px',
                    objectFit: 'contain',
                    borderRadius: '4px',
                    display: 'block',
                  }}
                />
                <span
                  style={{
                    fontFamily: 'var(--font-serif, "DM Serif Display", Georgia, serif)',
                    fontSize: '20px',
                    fontWeight: 500,
                    letterSpacing: '-0.01em',
                    color: 'var(--text, #141413)',
                  }}
                >
                  SieLabs
                </span>
              </Link>

              {/* Navigation Links */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '22px',
                  fontSize: '14.5px',
                  fontWeight: 500,
                }}
              >
                <Link
                  href="/programs/index.html"
                  style={{ color: '#6E6D68', textDecoration: 'none', transition: 'color 0.15s ease' }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#141413')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = '#6E6D68')}
                >
                  Programs
                </Link>
                <Link
                  href="/products/index.html"
                  style={{ color: '#6E6D68', textDecoration: 'none', transition: 'color 0.15s ease' }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#141413')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = '#6E6D68')}
                >
                  Products
                </Link>
                <Link
                  href="/careers/index.html"
                  style={{ color: '#6E6D68', textDecoration: 'none', transition: 'color 0.15s ease' }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#141413')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = '#6E6D68')}
                >
                  Careers
                </Link>
              </div>
            </div>

            {/* Header Right: Search bar (Ctrl K) + Community + Auth */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              {/* Search Box */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  backgroundColor: '#F3F1EC',
                  border: '1px solid #E5E3DC',
                  borderRadius: '8px',
                  padding: '7px 14px',
                  width: '260px',
                }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.5, flexShrink: 0 }}>
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search programs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    outline: 'none',
                    color: 'var(--text, #141413)',
                    fontSize: '13px',
                    flex: 1,
                    minWidth: 0,
                  }}
                />
                <span
                  style={{
                    fontSize: '11px',
                    color: '#9C9A92',
                    backgroundColor: '#EAE6DF',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    fontWeight: 600,
                  }}
                >
                  Ctrl K
                </span>
              </div>

              {/* Whatsapp Community CTA */}
              <a
                href="https://chat.whatsapp.com/FhMDzQ9D6oVJ7E9WT21Xw6?s=cl&p=a&ilr=1"
                target="_blank"
                rel="noreferrer"
                style={{
                  padding: '7px 16px',
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  backgroundColor: '#FFFFFF',
                  color: '#141413',
                  border: '1px solid #E5E3DC',
                  borderRadius: '8px',
                  fontWeight: 600,
                  textDecoration: 'none',
                  transition: 'all 0.15s ease',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F3F1EC')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#FFFFFF')}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="#D97757">
                  <path d="M17.472 14.382c-.301-.15-1.777-.878-2.053-.978-.276-.1-.477-.15-.677.15-.2.3-.776.978-.952 1.178-.175.2-.351.225-.651.075-.3-.15-1.265-.466-2.41-1.487-.893-.796-1.496-1.78-1.671-2.08-.175-.3-.019-.462.13-.611.135-.134.301-.35.451-.525.15-.176.201-.301.301-.5.1-.2.05-.376-.025-.526-.075-.15-.677-1.632-.927-2.232-.244-.583-.493-.504-.677-.514-.175-.01-.376-.01-.576-.01-.2 0-.525.075-.8.375-.276.3-1.053 1.029-1.053 2.509 0 1.48 1.077 2.908 1.227 3.109.15.2 2.119 3.235 5.134 4.536.717.31 1.277.495 1.713.633.72.228 1.376.195 1.895.118.578-.086 1.777-.726 2.027-1.428.25-.7.25-1.3.175-1.428-.075-.128-.276-.228-.576-.378z" />
                  <path d="M12 2C6.477 2 2 6.477 2 12c0 1.89.525 3.66 1.438 5.168L2 22l4.986-1.308A9.948 9.948 0 0012 22c5.523 0 10-4.477 10-10S17.523 2 12 2zm0 18c-1.734 0-3.344-.462-4.737-1.268l-.34-.196-2.955.775.789-2.883-.217-.345A7.954 7.954 0 014 12c0-4.418 3.582-8 8-8s8 3.582 8 8-3.582 8-8 8z" />
                </svg>
                <span>Community</span>
              </a>

              {/* User Dropdown / Sign in button */}
              {userName ? (
                <div ref={dropdownRef} style={{ position: 'relative' }}>
                  <button
                    type="button"
                    onClick={() => setIsDropdownOpen((prev) => !prev)}
                    aria-label="User profile menu"
                    aria-expanded={isDropdownOpen}
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '50%',
                      backgroundColor: 'rgba(217, 119, 87, 0.15)',
                      border: isDropdownOpen ? '2px solid #D97757' : '1px solid rgba(217, 119, 87, 0.4)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      overflow: 'hidden',
                      padding: 0,
                    }}
                  >
                    <img
                      src={avatarUrl}
                      alt={userName || 'Profile'}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                      onError={(e) => {
                        (e.currentTarget as HTMLElement).style.display = 'none';
                      }}
                    />
                  </button>

                  {isDropdownOpen && (
                    <div
                      style={{
                        position: 'absolute',
                        right: 0,
                        top: 'calc(100% + 8px)',
                        width: '204px',
                        backgroundColor: '#FFFFFF',
                        borderRadius: '14px',
                        boxShadow: '0 14px 40px rgba(0, 0, 0, 0.1), 0 2px 6px rgba(0, 0, 0, 0.04)',
                        border: '1px solid #E5E3DC',
                        padding: '5px',
                        zIndex: 1000,
                      }}
                      role="menu"
                    >
                      {/* Anthropic-style User Info Header with Avatar Alignment */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '7px 10px 6px' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(217, 119, 87, 0.12)', border: '1px solid rgba(217, 119, 87, 0.3)', overflow: 'hidden', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <img
                            src={avatarUrl}
                            alt={userName || 'Profile'}
                            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                            onError={(e) => {
                              (e.currentTarget as HTMLElement).style.display = 'none';
                            }}
                          />
                        </div>
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <p style={{ margin: 0, fontSize: '13px', fontWeight: 600, color: '#141413', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', lineHeight: 1.25 }}>
                            {userEmail || userName}
                          </p>
                          <p style={{ margin: '1px 0 0', fontSize: '11px', color: '#8E8D88', fontWeight: 400, lineHeight: 1.2 }}>
                            {isAdmin ? 'Administrator' : 'Personal'}
                          </p>
                        </div>
                      </div>

                      <div style={{ height: '1px', backgroundColor: 'rgba(20, 20, 19, 0.08)', margin: '4px 6px 5px' }} />

                      {isAdmin && (
                        <a
                          href="/admin"
                          onClick={() => setIsDropdownOpen(false)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            padding: '8px 10px',
                            borderRadius: '8px',
                            fontSize: '13.5px',
                            fontWeight: 500,
                            color: '#141413',
                            textDecoration: 'none',
                            transition: 'background 0.15s',
                          }}
                          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F3F1EC')}
                          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#6E6D68', flexShrink: 0 }}>
                            <rect width="18" height="18" x="3" y="3" rx="2" />
                            <path d="M9 3v18" />
                            <path d="m14 9 3 3-3 3" />
                          </svg>
                          <span>Admin Panel</span>
                        </a>
                      )}

                      {/* My Profile */}
                      <Link
                        href="/profile"
                        onClick={() => setIsDropdownOpen(false)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '8px 10px',
                          borderRadius: '8px',
                          fontSize: '13.5px',
                          fontWeight: 500,
                          color: '#141413',
                          textDecoration: 'none',
                          transition: 'background 0.15s',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F3F1EC')}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#6E6D68', flexShrink: 0 }}>
                          <circle cx="12" cy="8" r="4" />
                          <path d="M6 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2" />
                        </svg>
                        <span>My Profile</span>
                      </Link>

                      {/* My Courses */}
                      <a
                        href="/programs/index.html"
                        onClick={() => setIsDropdownOpen(false)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '8px 10px',
                          borderRadius: '8px',
                          fontSize: '13.5px',
                          fontWeight: 500,
                          color: '#141413',
                          textDecoration: 'none',
                          transition: 'background 0.15s',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F3F1EC')}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#6E6D68', flexShrink: 0 }}>
                          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                        </svg>
                        <span>My Courses</span>
                      </a>

                      {/* Certificates */}
                      <Link
                        href="/certificate"
                        onClick={() => setIsDropdownOpen(false)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '8px 10px',
                          borderRadius: '8px',
                          fontSize: '13.5px',
                          fontWeight: 500,
                          color: '#141413',
                          textDecoration: 'none',
                          transition: 'background 0.15s',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F3F1EC')}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#6E6D68', flexShrink: 0 }}>
                          <circle cx="12" cy="8" r="6" />
                          <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
                        </svg>
                        <span>Certificates</span>
                      </Link>

                      <div style={{ height: '1px', backgroundColor: 'rgba(20, 20, 19, 0.08)', margin: '6px 6px' }} />

                      {/* Logout */}
                      <button
                        type="button"
                        onClick={handleLogout}
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '8px 10px',
                          borderRadius: '8px',
                          border: 'none',
                          backgroundColor: 'transparent',
                          color: '#141413',
                          fontSize: '13.5px',
                          fontWeight: 500,
                          cursor: 'pointer',
                          transition: 'background 0.15s, color 0.15s',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = '#F3F1EC';
                          e.currentTarget.style.color = '#DC2626';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'transparent';
                          e.currentTarget.style.color = '#141413';
                        }}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'inherit', flexShrink: 0 }}>
                          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                          <polyline points="16 17 21 12 16 7" />
                          <line x1="21" y1="12" x2="9" y2="12" />
                        </svg>
                        <span>Log out</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  href="/login"
                  style={{
                    backgroundColor: '#141413',
                    color: '#FAF9F5',
                    padding: '8px 18px',
                    borderRadius: '8px',
                    fontSize: '13px',
                    fontWeight: 600,
                    textDecoration: 'none',
                    transition: 'all 0.15s ease',
                  }}
                >
                  Sign in
                </Link>
              )}
            </div>
          </nav>
        </div>
      </header>

      {/* ── MAIN CONTENT ── */}
      <main
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: '40px 20px 60px',
        }}
      >
        <div style={{ width: '100%', maxWidth: '820px' }}>
          {/* Breadcrumb Navigation in SieLabs Style */}
          <div style={{ marginBottom: '24px' }}>
            <Link
              href="/programs/index.html"
              style={{
                color: '#6E6D68',
                textDecoration: 'none',
                fontSize: '13.5px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'color 0.15s ease',
                fontWeight: 500,
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#141413')}
              onMouseLeave={(e) => (e.currentTarget.style.color = '#6E6D68')}
            >
              <span>←</span>
              <span>Programs</span>
              <span style={{ color: '#DCD7CC' }}>/</span>
              <span>Courses</span>
              <span style={{ color: '#DCD7CC' }}>/</span>
              <span style={{ color: '#141413', fontWeight: 600 }}>{courseName}</span>
            </Link>
          </div>

          {/* ── CERTIFICATE (same design as the course page sample) ── */}
          {status === 'loading' && (
            <div className="cv-state" role="status">Loading certificate…</div>
          )}
          {(status === 'missing' || status === 'error') && (
            <div className="cv-state">
              <b>{status === 'missing' ? 'Certificate not found' : 'Could not load this certificate'}</b>
              <span>
                {status === 'missing'
                  ? 'No SieLabs certificate matches this Credential ID. Check the link and try again.'
                  : 'Please refresh the page in a moment.'}
              </span>
            </div>
          )}
          {status === 'ready' && (
          <div className="cv-stage">
            <div
              ref={cardRef}
              id="certificateBadgeCard"
              className="cv"
              role="img"
              aria-label={`Certificate of Completion: ${courseName}, awarded to ${recipientName}`}
            >
              <div className="cv-frame">
                {isPreview && <span className="cv-watermark" aria-hidden="true">Sample</span>}
                <div className="cv-top">
                  <div className="cv-brand">
                    <img src="/favicon.ico" alt="" />
                    <span>SieLabs</span>
                  </div>
                  <div className="cv-no">
                    Credential ID<b>{certId}</b>
                  </div>
                </div>

                <div className="cv-main">
                  <p className="cv-kicker">Certificate of Completion</p>
                  <p className="cv-small">This is to certify that</p>
                  <p className="cv-name">{recipientName}</p>
                  <p className="cv-small">{certCopy.lead}</p>
                  <p className="cv-course">{courseName}</p>
                  {certCopy.scope && <p className="cv-scope">{certCopy.scope}</p>}
                </div>

                <div className="cv-bottom">
                  <div className="cv-verified">
                    <svg className="cv-shield" viewBox="0 0 24 24" aria-hidden="true">
                      <path d={SHIELD_PATH} />
                      <path d={TICK_PATH} className="tick" />
                    </svg>
                    <div>
                      <b>Digitally Verified</b>
                      <span>by SieLabs</span>
                      <small>Verify with Credential ID at sielabs.org</small>
                    </div>
                  </div>

                  <div className="cv-seal" aria-hidden="true">
                    <svg viewBox="0 0 200 200">
                      <defs>
                        <path id="cvSealArc" d="M 100,100 m -64,0 a 64,64 0 1,1 128,0 a 64,64 0 1,1 -128,0" />
                      </defs>
                      <polygon points={SEAL_POINTS} className="cv-seal-body" />
                      <circle cx="100" cy="100" r="80" className="cv-seal-ring" />
                      <circle cx="100" cy="100" r="50" className="cv-seal-ring thin" />
                      <text className="cv-seal-text">
                        <textPath href="#cvSealArc" startOffset="0" textLength={SEAL_ARC - 2} lengthAdjust="spacing">{SEAL_TEXT}</textPath>
                      </text>
                      <text x="100" y="96" textAnchor="middle" className="cv-seal-mark">SL</text>
                      <text x="100" y="116" textAnchor="middle" className="cv-seal-year">{issueYear}</text>
                    </svg>
                  </div>

                  <div className="cv-sign">
                    <span className="cv-date">{issueDate}</span>
                    <span className="cv-line" />
                    <b>Date of Issue</b>
                    <small>Pune, India</small>
                  </div>
                </div>
              </div>
            </div>
          </div>

          )}

          {/* ── CREDENTIAL DETAILS (like a LinkedIn licence & certification entry) ── */}
          {status === 'ready' && !isPreview && (
            <>
              <section className="cv-cred" aria-label="Credential details">
                <img src="/favicon.ico" alt="" className="cv-cred-logo" />
                <div className="cv-cred-body">
                  <h2>{courseName}</h2>
                  <p className="cv-cred-org">SieLabs</p>
                  <p className="cv-cred-meta">Issued {formatIssueMonth(shown.issuedAt)}</p>
                  <p className="cv-cred-meta cv-cred-id">
                    <span>Credential ID {certId}</span>
                    <button type="button" className="cv-icon-btn" onClick={handleCopyId} aria-label="Copy Credential ID" title="Copy Credential ID">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" /></svg>
                    </button>
                  </p>
                  <div className="cv-cred-actions">
                    <button type="button" className="cv-btn" onClick={handleCopyLink}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></svg>
                      Copy link
                    </button>
                    <a className="cv-btn is-primary" href={linkedInAddUrl(shown)} target="_blank" rel="noreferrer">
                      Add to LinkedIn
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>
                    </a>
                  </div>
                </div>
              </section>
              <p className="cv-note">Anyone with this link can view this certificate and verify it with its Credential ID.</p>
            </>
          )}

          {isPreview && (
            <section className="cv-cred is-preview" aria-label="About this sample">
              <div className="cv-cred-body">
                <h2>This is a sample certificate</h2>
                <p className="cv-cred-text">
                  When you finish every module of a program, your certificate is issued automatically with your name,
                  issue date and a unique Credential ID. You&apos;ll find it on your profile, ready to copy, share and add to LinkedIn.
                </p>
                <div className="cv-cred-actions">
                  <Link href="/profile" className="cv-btn">Go to my profile</Link>
                </div>
              </div>
            </section>
          )}
        </div>
      </main>

      {/* ── SIELABS OFFICIAL FOOTER ── */}
      <footer
        style={{
          borderTop: '1px solid rgba(20, 20, 19, 0.08)',
          backgroundColor: '#F3F1EC',
          padding: '48px 0 32px',
          color: '#6E6D68',
          fontSize: '13px',
          marginTop: 'auto',
        }}
      >
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              flexWrap: 'wrap',
              gap: '32px',
              paddingBottom: '32px',
              borderBottom: '1px solid rgba(20, 20, 19, 0.06)',
            }}
          >
            {/* Brand Column */}
            <div style={{ maxWidth: '340px' }}>
              <Link
                href="/"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  textDecoration: 'none',
                  color: '#141413',
                  fontFamily: 'var(--font-serif, "DM Serif Display", Georgia, serif)',
                  fontSize: '18px',
                }}
              >
                <img
                  src="/favicon.ico"
                  alt="SieLabs Logo"
                  style={{ width: '24px', height: '24px', objectFit: 'contain', borderRadius: '4px', display: 'block' }}
                />
                SieLabs
              </Link>
              <p style={{ color: '#6E6D68', marginTop: '12px', lineHeight: 1.6 }}>
                Applied software engineering, open source tools, and high-impact learning initiatives.
              </p>
              <div style={{ marginTop: '12px', color: '#9C9A92', fontSize: '12.5px' }}>
                EuroKids PreSchool Near Maratha Hotel in Narhe, Pune
              </div>
            </div>

            {/* Quick Links Column */}
            <div>
              <h4 style={{ color: '#141413', fontSize: '14px', fontWeight: 600, margin: '0 0 12px' }}>Navigation</h4>
              <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <Link href="/programs/index.html" style={{ color: '#6E6D68', textDecoration: 'none' }}>Programs</Link>
                <Link href="/products/index.html" style={{ color: '#6E6D68', textDecoration: 'none' }}>Products</Link>
                <Link href="/careers/index.html" style={{ color: '#6E6D68', textDecoration: 'none' }}>Careers</Link>
                <Link href="/certificate" style={{ color: '#D97757', textDecoration: 'none', fontWeight: 600 }}>Certificate Verification</Link>
              </nav>
            </div>

            {/* Social & Community Column */}
            <div>
              <h4 style={{ color: '#141413', fontSize: '14px', fontWeight: 600, margin: '0 0 12px' }}>Community & Social</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <a
                  href="https://chat.whatsapp.com/FhMDzQ9D6oVJ7E9WT21Xw6?s=cl&p=a&ilr=1"
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: '#6E6D68', textDecoration: 'none' }}
                >
                  WhatsApp Community
                </a>
                <a
                  href="https://www.youtube.com/@sielabs"
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: '#6E6D68', textDecoration: 'none' }}
                >
                  YouTube
                </a>
                <a
                  href="https://www.instagram.com/sielabs"
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: '#6E6D68', textDecoration: 'none' }}
                >
                  Instagram
                </a>
              </div>
            </div>
          </div>

          {/* Copyright bar */}
          <div
            style={{
              paddingTop: '20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              color: '#9C9A92',
              fontSize: '12.5px',
            }}
          >
            <div>© 2026 SieLabs. All rights reserved.</div>
            <div style={{ display: 'flex', gap: '16px' }}>
              <span>Pune, Maharashtra, India</span>
            </div>
          </div>
        </div>
      </footer>

      {/* ── TOAST NOTIFICATION ── */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: 'fixed',
            bottom: '24px',
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: '#141413',
            color: '#FAF9F5',
            padding: '12px 24px',
            borderRadius: '9999px',
            fontSize: '13.5px',
            fontWeight: 500,
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.25)',
            zIndex: 99999,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            animation: 'fadeIn 0.2s ease',
          }}
        >
          <span>✓</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ── CSS PRINT RULES FOR PDF EXPORT ── */}
      <style jsx global>{`
        .cv-watermark {
          position: absolute;
          left: 50%;
          top: 50%;
          transform: translate(-50%, -50%) rotate(-18deg);
          font-family: var(--font-serif);
          font-size: 15cqw;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: rgba(154, 123, 26, 0.06);
          pointer-events: none;
          white-space: nowrap;
        }
        .cv-state {
          aspect-ratio: 1.414 / 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 24px;
          text-align: center;
          border: 1px dashed #DCD7CC;
          border-radius: 8px;
          background: #FFFFFF;
          color: #6E6D68;
          font-size: 14px;
        }
        .cv-state b { font-family: var(--font-serif); font-weight: 400; font-size: 24px; color: #141413; }
        .cv-cred {
          display: flex;
          gap: 16px;
          margin-top: 28px;
          padding: 22px 24px;
          background: #FFFFFF;
          border: 1px solid #E8E5DD;
          border-radius: 12px;
        }
        .cv-cred-logo { width: 52px; height: 52px; border-radius: 10px; flex-shrink: 0; }
        .cv-cred-body { min-width: 0; flex: 1; }
        .cv-cred h2 { margin: 0 0 2px; font-family: var(--font-sans); font-size: 17px; font-weight: 600; color: #141413; }
        .cv-cred-org { margin: 0 0 4px; font-size: 14.5px; color: #141413; }
        .cv-cred-meta { margin: 0; font-size: 14px; color: #6E6D68; line-height: 1.6; }
        .cv-cred-id { display: flex; align-items: center; gap: 4px; }
        .cv-cred-id span { min-width: 0; }
        @media (max-width: 520px) { .cv-cred { padding: 18px; gap: 12px; } .cv-cred-logo { width: 40px; height: 40px; } }
        .cv-cred-id span { overflow-wrap: anywhere; }
        .cv-cred-text { margin: 4px 0 0; font-size: 14px; line-height: 1.6; color: #6E6D68; }
        .cv-icon-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 28px;
          height: 28px;
          border: 0;
          border-radius: 6px;
          background: transparent;
          color: #6E6D68;
          cursor: pointer;
        }
        .cv-icon-btn:hover { background: #F3F1EC; color: #141413; }
        .cv-cred-actions { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 14px; }
        .cv-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 9px 16px;
          border: 1px solid #DCD7CC;
          border-radius: 8px;
          background: #FFFFFF;
          color: #141413;
          font: inherit;
          font-size: 13.5px;
          font-weight: 600;
          text-decoration: none;
          cursor: pointer;
          transition: background 0.15s, border-color 0.15s;
        }
        .cv-btn:hover { background: #F3F1EC; border-color: #C9C3B5; }
        .cv-btn.is-primary { background: var(--gold, #D97757); border-color: var(--gold, #D97757); color: #FFFFFF; }
        .cv-btn.is-primary:hover { background: var(--gold-light, #C96442); border-color: var(--gold-light, #C96442); }
        .cv-btn:focus-visible, .cv-icon-btn:focus-visible { outline: 2px solid #9A7B1A; outline-offset: 2px; }
        .cv-note { margin: 14px 0 0; text-align: center; font-size: 13px; color: #6E6D68; }
        .cv-cred.is-preview { background: #F7F5F0; border-style: dashed; }

        /* ── Certificate artwork: sizes scale with the certificate's width (cqw) ── */
        .cv-stage { container-type: inline-size; }
        .cv {
          position: relative;
          aspect-ratio: 1.414 / 1;
          padding: 2.2cqw;
          background:
            radial-gradient(ellipse at 50% 0%, rgba(154, 123, 26, 0.07), transparent 60%),
            radial-gradient(circle at 1px 1px, rgba(154, 123, 26, 0.07) 1px, transparent 0) 0 0 / 14px 14px,
            #FFFDF7;
          border-radius: 6px;
          box-shadow:
            0 1px 2px rgba(0, 0, 0, 0.05),
            0 30px 60px -30px rgba(70, 50, 10, 0.35),
            0 12px 24px -16px rgba(70, 50, 10, 0.18);
          color: #2A2416;
          font-family: var(--font-sans);
          user-select: none;
        }
        .cv p { margin: 0; }
        .cv-frame {
          position: relative;
          height: 100%;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          padding: 3.2cqw 4.4cqw 3cqw;
          border: 0.35cqw solid #9A7B1A;
          outline: 1px solid rgba(154, 123, 26, 0.45);
          outline-offset: -0.9cqw;
          overflow: hidden;
        }
        .cv-top { display: flex; align-items: center; justify-content: space-between; }
        .cv-brand { display: flex; align-items: center; gap: 1cqw; font-family: var(--font-serif); font-size: 2.3cqw; color: #1A1A1A; }
        .cv-brand img { width: 3cqw; height: 3cqw; border-radius: 0.5cqw; display: block; }
        .cv-no { font-size: 1.15cqw; letter-spacing: 0.12em; text-transform: uppercase; color: rgba(42, 36, 22, 0.55); text-align: right; }
        .cv-no b {
          display: block;
          margin-top: 0.2cqw;
          font-family: ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace;
          font-size: 1.1cqw;
          font-weight: 500;
          letter-spacing: 0.02em;
          text-transform: none;
          color: #2A2416;
        }
        .cv-main { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
        .cv-kicker { font-size: 1.45cqw; font-weight: 600; letter-spacing: 0.32em; text-transform: uppercase; color: #9A7B1A; margin-bottom: 1.8cqw !important; }
        .cv-small { font-size: 1.45cqw; color: rgba(42, 36, 22, 0.65); }
        .cv-name {
          font-family: var(--font-serif);
          font-style: italic;
          font-size: 6.2cqw;
          line-height: 1.15;
          color: #1A1A1A;
          margin: 0.6cqw 0 1cqw !important;
          padding: 0 4cqw 0.6cqw;
          border-bottom: 1px solid rgba(154, 123, 26, 0.45);
          overflow-wrap: anywhere;
        }
        .cv-course { font-family: var(--font-serif); font-size: 3.4cqw; line-height: 1.2; color: #1A1A1A; margin: 0.8cqw 0 1cqw !important; }
        .cv-scope { max-width: 78%; font-size: 1.2cqw; line-height: 1.5; color: rgba(42, 36, 22, 0.55); }
        .cv-bottom { display: grid; grid-template-columns: 1fr auto 1fr; align-items: end; gap: 4cqw; }
        .cv-verified { display: flex; align-items: center; gap: 1.2cqw; justify-self: start; }
        .cv-shield { width: 4cqw; height: 4cqw; flex-shrink: 0; }
        .cv-shield path { fill: #9A7B1A; }
        .cv-shield .tick { fill: none; stroke: #FFF6DC; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
        .cv-verified b { display: block; font-size: 1.45cqw; font-weight: 600; letter-spacing: 0.04em; color: #2A2416; line-height: 1.3; }
        .cv-verified span { display: block; font-family: var(--font-serif); font-size: 1.5cqw; color: #9A7B1A; line-height: 1.3; }
        .cv-verified small { display: block; margin-top: 0.3cqw; font-size: 1cqw; color: rgba(42, 36, 22, 0.55); }
        .cv-seal { width: 12.5cqw; margin-bottom: -0.6cqw; filter: drop-shadow(0 0.6cqw 1cqw rgba(110, 80, 10, 0.25)); }
        .cv-seal svg { display: block; width: 100%; height: auto; overflow: visible; }
        .cv-seal-body { fill: #9A7B1A; }
        .cv-seal-ring { fill: none; stroke: rgba(255, 248, 225, 0.75); stroke-width: 1.5; }
        .cv-seal-ring.thin { stroke-width: 1; stroke-dasharray: 3 3; }
        .cv-seal-text { fill: #FFF6DC; font-size: 11.5px; font-weight: 600; letter-spacing: 2.4px; font-family: var(--font-sans); }
        .cv-seal-mark { fill: #FFF6DC; font-family: var(--font-serif); font-size: 30px; }
        .cv-seal-year { fill: rgba(255, 246, 220, 0.85); font-size: 11px; font-weight: 600; letter-spacing: 2px; font-family: var(--font-sans); }
        .cv-sign { display: flex; flex-direction: column; align-items: flex-end; text-align: right; font-size: 1.25cqw; }
        .cv-date { font-family: var(--font-serif); font-size: 2cqw; line-height: 1.7; color: #1A1A1A; }
        .cv-line { display: block; width: 100%; max-width: 20cqw; height: 1px; background: rgba(42, 36, 22, 0.35); margin: 0.4cqw 0 0.8cqw; }
        .cv-sign b { font-weight: 600; color: #2A2416; }
        .cv-sign small { font-size: 1.1cqw; color: rgba(42, 36, 22, 0.55); }

        @media print {
          body * {
            visibility: hidden !important;
          }
          #certificateBadgeCard, #certificateBadgeCard * {
            visibility: visible !important;
          }
          #certificateBadgeCard {
            position: fixed !important;
            left: 50% !important;
            top: 50% !important;
            transform: translate(-50%, -50%) !important;
            width: min(820px, calc(100vw - 40px)) !important;
            box-shadow: none !important;
            margin: 0 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>
    </div>
  );
}

export default function CertificatePage() {
  return (
    <Suspense
      fallback={
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#FAF9F5',
            color: '#6E6D68',
            fontFamily: 'var(--font-sans)',
          }}
        >
          Loading SieLabs Certificate...
        </div>
      }
    >
      <CertificateContent />
    </Suspense>
  );
}
