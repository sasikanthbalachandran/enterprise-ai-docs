import { type ReactNode, useEffect, useState } from 'react';
import { Activity, ArrowUp, BookOpen, Boxes, ChartNoAxesCombined, Cloud, FlaskConical, GitBranch, Home, Layers, Map, Menu, Network, Search, ShieldAlert, ShieldCheck, Terminal, Workflow, X } from 'lucide-react';
import { hrefFor } from '../router';
import { SearchDialog } from './SearchDialog';
import { DocContinuation } from './DocumentationReading';

interface LayoutProps {
  currentPath: string;
  children: ReactNode;
}

const PRIMARY_LINKS = [
  { icon: Home, label: 'Home', path: '/' },
  { icon: ChartNoAxesCombined, label: 'Business Value', path: '/value' },
  { icon: Workflow, label: 'Proactive intelligence', path: '/intelligence' },
  { icon: Terminal, label: 'AI log troubleshooting', path: '/log-intelligence' },
  { icon: Map, label: 'Self walkthrough', path: '/walkthrough' },
  { icon: Network, label: 'Architecture', path: '/architecture' },
  { icon: Layers, label: 'Technology', path: '/technology' },
  { icon: Boxes, label: 'Services', path: '/services' },
  { icon: GitBranch, label: 'Flows', path: '/flows' },
  { icon: ShieldCheck, label: 'Security', path: '/security' },
  { icon: ShieldAlert, label: 'Guardrails', path: '/guardrails' },
  { icon: FlaskConical, label: 'Validation', path: '/validation' },
];

const MORE_LINKS = [
  { icon: Cloud, label: 'Deployment', path: '/deployment' },
  { icon: Activity, label: 'Observability', path: '/observability' },
  { icon: Map, label: 'Roadmap', path: '/roadmap' },
  { icon: BookOpen, label: 'Glossary', path: '/glossary' },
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
  const [searchOpen, setSearchOpen] = useState(false);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 480);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const isActive = (path: string) =>
    path === '/' ? currentPath === '/' : currentPath === path || currentPath.startsWith(`${path}/`);

  useEffect(() => { setMobileOpen(false); }, [currentPath]);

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
              aria-controls="workspace-navigation"
              onClick={() => setMobileOpen((v) => !v)}
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            <a href={hrefFor('/')} className="brand">
              <BrandLogo size={26} />
              <span>Enterprise AI</span>
            </a>
          </div>

          <div className="topbar-actions">
            <button
              type="button"
              className="search-btn"
              onClick={() => setSearchOpen(true)}
              aria-label="Open search"
            >
              <Search size={17} aria-hidden="true" />
              <span>Search</span>
              <span className="kbd">Ctrl K</span>
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && <button type="button" className="sidebar-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
      <nav id="workspace-navigation" className={`workspace-sidebar ${mobileOpen ? 'is-open' : ''}`} aria-label="Primary navigation">
        <div className="sidebar-links">
          {PRIMARY_LINKS.map(({ icon: Icon, ...link }) => (
            <a key={link.path} href={hrefFor(link.path)} aria-current={isActive(link.path) ? 'page' : undefined} className={`sidebar-link ${isActive(link.path) ? 'active' : ''}`} onClick={() => setMobileOpen(false)}>
              <Icon size={18} strokeWidth={1.7} aria-hidden="true" /><span>{link.label}</span>
            </a>
          ))}
        </div>
        <div className="sidebar-secondary">
          {MORE_LINKS.map(({ icon: Icon, ...link }) => (
            <a key={link.path} href={hrefFor(link.path)} aria-current={isActive(link.path) ? 'page' : undefined} className={`sidebar-link ${isActive(link.path) ? 'active' : ''}`} onClick={() => setMobileOpen(false)}>
              <Icon size={17} strokeWidth={1.7} aria-hidden="true" /><span>{link.label}</span>
            </a>
          ))}
        </div>
      </nav>

      <main id="main-content" className={`main-content${currentPath === '/' ? '' : ' docs-content'}`} tabIndex={-1}>
        {children}
        <DocContinuation path={currentPath} />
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
              <a href={hrefFor('/intelligence')}>Proactive intelligence</a>
              <a href={hrefFor('/log-intelligence')}>AI log troubleshooting</a>
              <a href={hrefFor('/walkthrough')}>Self walkthrough</a>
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
          <span>Enterprise AI · Product, architecture and evidence</span>
          <span><code>/enterprise-ai-docs/</code></span>
        </div>
      </footer>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
      {showTop && (
        <button
          type="button"
          className="back-to-top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
        >
          <ArrowUp size={13} aria-hidden="true" />
          <span>Top</span>
        </button>
      )}
    </div>
  );
}
