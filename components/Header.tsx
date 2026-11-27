'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import ListPropertyModal from './ListPropertyModal';

// Transparent over the homepage hero, solid everywhere else and once scrolled.
export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [listModalOpen, setListModalOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const isHomePage = pathname === '/' || pathname === '/agencias';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Light (white) text only while transparent over the hero
  const transparent = isHomePage && !scrolled && !mobileMenuOpen;

  const linkClass = `px-4 py-2 rounded-full text-sm font-normal tracking-wide transition-colors ${
    transparent ? 'text-white hover:bg-white/15' : 'text-[var(--brand-ink)] hover:bg-[var(--brand-wash)]'
  }`;

  return (
    <>
      <header
        className="fixed top-0 left-0 right-0 z-50 transition-[background-color,border-color,backdrop-filter,padding] duration-300 border-b"
        style={{
          backgroundColor: transparent ? 'transparent' : 'var(--brand-header-solid)',
          borderColor: transparent ? 'transparent' : 'var(--brand-line)',
          backdropFilter: transparent ? 'none' : 'blur(10px)',
          paddingTop: transparent ? '15px' : '0px',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            {/* Logo — placeholder until the new logo lands. Swap the file and
                drop the filter once a white variant exists. */}
            <Link href="/" className="flex items-center">
              <img
                src="/Asset_1.svg"
                alt="Mexico Home Finder"
                className="h-[45px] sm:h-[60px] w-auto transition-[filter] duration-300"
                style={{ filter: transparent ? 'brightness(0) invert(1)' : 'none' }}
              />
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1">
              <Link href="/rentals" className={linkClass}>Browse Rentals</Link>
              <Link href="/properties" className={linkClass}>Browse Sales</Link>
              <Link href="/#buying-guide" className={linkClass}>Buying Guide</Link>
              <Link href="/#contact-form" className={linkClass}>Contact</Link>
              <button
                onClick={() => router.push('/list-property/register')}
                className={`ml-2 px-5 py-2 rounded-full text-sm font-normal tracking-wide border transition-colors ${
                  transparent
                    ? 'border-white/80 text-white hover:bg-white hover:text-[var(--brand-ink)]'
                    : 'border-[var(--brand-ink)] text-[var(--brand-ink)] hover:bg-[var(--brand-ink)] hover:text-white'
                }`}
              >
                Create Listing(s)
              </button>
              <Link
                href="/list-property/login"
                className={`ml-1 px-5 py-2 rounded-full text-sm font-normal tracking-wide transition-colors ${
                  transparent
                    ? 'bg-white text-[var(--brand-ink)] hover:bg-white/90'
                    : 'bg-[var(--brand-accent)] text-white hover:bg-[var(--brand-accent-hover)]'
                }`}
              >
                Login
              </Link>
            </nav>

            {/* Mobile Menu Button */}
            <button
              className={`md:hidden p-2 rounded-full transition-colors ${
                transparent ? 'text-white hover:bg-white/15' : 'text-[var(--brand-ink)] hover:bg-[var(--brand-wash)]'
              }`}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t" style={{ backgroundColor: 'var(--brand-bg)', borderColor: 'var(--brand-line)' }}>
            <div className="px-4 py-4 space-y-1 text-[var(--brand-ink)]">
              {[
                ['/rentals', 'Browse Rentals'],
                ['/properties', 'Browse Sales'],
                ['/properties?state=Guanajuato&municipality=San Miguel de Allende', 'San Miguel de Allende'],
                ['/#buying-guide', 'Buying Guide'],
                ['/#contact-form', 'Contact'],
              ].map(([href, label]) => (
                <Link
                  key={href}
                  href={href}
                  className="block px-4 py-3 rounded-2xl hover:bg-[var(--brand-wash)]"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {label}
                </Link>
              ))}
              <div className="pt-4 space-y-2">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setListModalOpen(true);
                  }}
                  className="block w-full px-4 py-3 rounded-full text-center border border-[var(--brand-ink)]"
                >
                  Create Listing(s)
                </button>
                <Link
                  href="/list-property/login"
                  className="block w-full px-4 py-3 rounded-full text-center text-white bg-[var(--brand-accent)]"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Login
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      <ListPropertyModal isOpen={listModalOpen} onClose={() => setListModalOpen(false)} />
    </>
  );
}
