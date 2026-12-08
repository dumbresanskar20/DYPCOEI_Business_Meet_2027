import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ArrowRight } from 'lucide-react';

interface NavLinkItem {
  label: string;
  href: string;
  isRoute?: boolean;
}

const NAV_ITEMS: NavLinkItem[] = [
  { label: 'Home', href: '/#home' },
  { label: 'About Incubation Centre', href: '/#about-incubation-centre' },
  { label: 'About Event', href: '/#about-event' },
  { label: 'Event Highlights', href: '/#event-highlights' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const handleAnchorClick = (href: string) => {
    setMobileOpen(false);
    const hash = href.split('#')[1];
    if (location.pathname === '/' && hash) {
      const target = document.getElementById(hash);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <nav
      aria-label="Primary Navigation"
      className="no-print sticky top-0 z-40 w-full overflow-x-clip border-b border-gold-royal/30 bg-white/95 shadow-sm backdrop-blur-sm"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2 sm:px-6">
        <Link
          to="/"
          className="group relative inline-flex items-center rounded-md px-1.5 py-1 font-display text-[15px] font-extrabold tracking-wide whitespace-nowrap text-navy-primary uppercase transition-all duration-200 hover:-translate-y-0.5 hover:bg-ivory/80 sm:px-2 sm:text-xl lg:text-2xl"
        >
          <span className="transition-colors duration-200 group-hover:text-navy-royal">
            Business Meetup&nbsp;
          </span>
          <span className="text-gold-royal transition-colors duration-200 group-hover:text-navy-primary">
            2027
          </span>
          <span
            aria-hidden="true"
            className="absolute right-2 bottom-0.5 left-2 h-0.5 origin-left scale-x-0 rounded-full bg-gradient-to-r from-gold-royal to-gold-light transition-transform duration-200 group-hover:scale-x-100"
          />
        </Link>

        {/* Desktop Links */}
        <div className="hidden items-center gap-1 md:flex lg:gap-3">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.label}
              to={item.href}
              onClick={() => handleAnchorClick(item.href)}
              className="group relative rounded-md px-1.5 py-1.5 text-xs font-medium whitespace-nowrap text-navy-dark transition-all duration-200 hover:-translate-y-0.5 hover:bg-ivory hover:text-navy-primary focus-visible:bg-ivory focus-visible:text-navy-primary lg:px-2.5 lg:text-sm"
            >
              <span>{item.label}</span>
              <span
                aria-hidden="true"
                className="absolute right-2 bottom-0.5 left-2 h-0.5 origin-center scale-x-0 rounded-full bg-gradient-to-r from-gold-royal via-gold-light to-gold-royal transition-transform duration-200 group-hover:scale-x-100 group-focus-visible:scale-x-100 lg:right-2.5 lg:left-2.5"
              />
            </Link>
          ))}

          <Link
            to="/registration"
            className="group ml-1 inline-flex items-center gap-2 rounded-md border border-gold-royal bg-navy-primary px-4 py-2 text-sm font-semibold whitespace-nowrap text-gold-light shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-navy-primary hover:bg-gradient-to-r hover:from-gold-royal hover:to-gold-light hover:text-navy-dark hover:shadow-md"
          >
            <span>Register Now</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>

        {/* Mobile Hamburger Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-md border border-navy-primary/20 p-2 text-navy-primary transition-all duration-200 hover:border-gold-royal hover:bg-ivory hover:shadow-xs active:scale-95 md:hidden"
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-menu"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileOpen && (
        <div
          id="mobile-nav-menu"
          className="border-t border-gold-royal/25 bg-white px-4 pt-2 pb-4 shadow-md md:hidden"
        >
          <div className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.label}
                to={item.href}
                onClick={() => handleAnchorClick(item.href)}
                className="rounded-md border-l-2 border-transparent px-3 py-2 text-sm font-medium text-navy-dark transition-all duration-200 hover:border-gold-royal hover:bg-ivory hover:pl-4 hover:text-navy-primary"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/registration"
              onClick={() => setMobileOpen(false)}
              className="group mt-1 inline-flex items-center justify-center gap-2 rounded-md border border-gold-royal bg-navy-primary px-4 py-2.5 text-sm font-semibold text-gold-light shadow-sm transition-all duration-200 hover:bg-gradient-to-r hover:from-gold-royal hover:to-gold-light hover:text-navy-dark"
            >
              <span>Register Now</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
