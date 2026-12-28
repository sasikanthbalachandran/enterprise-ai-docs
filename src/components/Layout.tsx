import { type ReactNode, useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, Search, X } from 'lucide-react';
import { hrefFor } from '../router';
import { SearchDialog } from './SearchDialog';

interface LayoutProps {
  currentPath: string;
  children: ReactNode;
}

const PRIMARY_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Business Value', path: '/value' },
  { label: 'Architecture', path: '/architecture' },
  { label: 'Flows', path: '/flows' },
  { label: 'Services', path: '/services' },
  { label: 'Technology', path: '/technology' },
  { label: 'Security', path: '/security' },
];

const MORE_LINKS = [
  { label: 'Overview', path: '/overview' },
  { label: 'Deployment', path: '/deployment' },
  { label: 'Observability', path: '/observability' },
  { label: 'Validation', path: '/validation' },
  { label: 'Roadmap', path: '/roadmap' },
  { label: 'Glossary', path: '/glossary' },
  { label: 'Guided Walkthrough', path: '/demo' },
];

export function BrandLogo({ size = 26 }: { size?: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 40 40"
      fill="none"
      width={size}
      height={size}
      className="brand-logo-svg"
      aria-hidden="true"
    >
      <path d="M19.2 3.5 5 11.7v16.6l14.2 8.2v-8.1L12 24.2v-8.4l7.2-4.2V3.5Z" fill="#1f2937" />
      <path d="M20.8 3.5v8.1l7.2 4.2v8.4l-7.2 4.2v8.1L35 28.3V11.7L20.8 3.5Z" fill="#4263d7" />
      <path d="m20.8 3.5 14.2 8.2-7 4.1-7.2-4.2V3.5Z" fill="#5b7be5" />
    </svg>
  );
}

export function Layout({ currentPath, children }: LayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === 'Escape') { setMoreOpen(false); setMobileOpen(false); }
    };
    const onClick = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onClick);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousedown', onClick);
    };
  }, []);

  const isActive = (path: string) =>
    path === '/' ? currentPath === '/' : currentPath === path || currentPath.startsWith(`${path}/`);

  const moreActive = MORE_LINKS.some((l) => isActive(l.path));

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content" onClick={(event) => { event.preventDefault(); document.getElementById('main-content')?.focus(); }}>Skip to main content</a>

      <header className="topbar">
        <div className="topbar-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              className="mobile-menu-btn"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((v) => !v)}
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            <a href={hrefFor('/')} className="brand">
              <BrandLogo size={26} />
              <span>Enterprise AI</span>
            </a>
          </div>

          <nav className="topbar-nav" aria-label="Primary navigation">
            {PRIMARY_LINKS.map((link) => (
              <a
                key={link.path}
                href={hrefFor(link.path)}
                aria-current={isActive(link.path) ? 'page' : undefined}
                className={`topbar-link ${isActive(link.path) ? 'active' : ''}`}
              >
                {link.label}
              </a>
            ))}
            <div className="nav-dropdown" ref={moreRef}>
              <button
                type="button"
                className={`topbar-link ${moreActive ? 'active' : ''}`}
                aria-expanded={moreOpen}
                onClick={() => setMoreOpen((v) => !v)}
              >
                More <ChevronDown size={13} />
              </button>
              {moreOpen && (
                <div className="nav-dropdown-menu" role="menu">
                  {MORE_LINKS.map((link) => (
                    <a
                      key={link.path}
                      href={hrefFor(link.path)}
                      className={`nav-dropdown-item ${isActive(link.path) ? 'active' : ''}`}
                      role="menuitem"
                      onClick={() => setMoreOpen(false)}
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </nav>

          <div className="topbar-actions">
            <button
              type="button"
              className="search-btn"
              onClick={() => setSearchOpen(true)}
              aria-label="Open search"
            >
              <Search size={13} aria-hidden="true" />
              <span>Search</span>
              <span className="kbd">Ctrl K</span>
            </button>
          </div>
        </div>
      </header>

      <nav className={`mobile-drawer ${mobileOpen ? 'open' : ''}`} aria-label="Mobile navigation">
        {[...PRIMARY_LINKS, ...MORE_LINKS].map((link) => (
          <a
            key={link.path}
            href={hrefFor(link.path)}
            className={isActive(link.path) ? 'active' : ''}
            onClick={() => setMobileOpen(false)}
          >
            {link.label}
          </a>
        ))}
      </nav>

      <main id="main-content" className="main-content" tabIndex={-1}>
        {children}
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <div style={{ display: 'flex', alignItems: 'center', gap: 9, color: '#111827', fontWeight: 700, fontSize: 15 }}>
              <BrandLogo size={24} />
              <span>Enterprise AI</span>
            </div>
            <p style={{ fontSize: 13, margin: '10px 0 0', color: '#6b7280', lineHeight: 1.55 }}>
              Governed answers, connected enterprise knowledge, and proactive investigations.
            </p>
          </div>
          <div className="footer-links">
            <div className="footer-col">
              <h4>Explore</h4>
              <a href={hrefFor('/value')}>Business Value</a>
              <a href={hrefFor('/overview')}>Overview</a>
              <a href={hrefFor('/architecture')}>Architecture</a>
              <a href={hrefFor('/flows')}>Flows</a>
            </div>
            <div className="footer-col">
              <h4>Platform</h4>
              <a href={hrefFor('/services')}>Services</a>
              <a href={hrefFor('/technology')}>Technology</a>
              <a href={hrefFor('/deployment')}>Deployment</a>
            </div>
            <div className="footer-col">
              <h4>Trust</h4>
              <a href={hrefFor('/security')}>Security</a>
              <a href={hrefFor('/observability')}>Observability</a>
              <a href={hrefFor('/validation')}>Validation</a>
              <a href={hrefFor('/glossary')}>Glossary</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>Enterprise AI · Documentation &amp; synthetic demo</span>
          <span><code>/enterprise-ai-docs/</code></span>
        </div>
      </footer>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
