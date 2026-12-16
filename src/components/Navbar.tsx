import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { RoutePath } from '../types';
import { BrandMark } from './BrandMark';

interface NavbarProps {
  currentRoute: RoutePath;
  onNavigate: (route: RoutePath) => void;
  isPatientSignedIn: boolean;
}

export function Navbar({ currentRoute, onNavigate, isPatientSignedIn }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const portalTarget: RoutePath = isPatientSignedIn ? '/patient-dashboard' : '/login';
  const navLinks: { label: string; route: RoutePath; activeMatch: RoutePath[] }[] = [
    { label: 'Home', route: '/', activeMatch: ['/'] },
    { label: 'About Doctor', route: '/about', activeMatch: ['/about'] },
    { label: 'Services', route: '/services', activeMatch: ['/services'] },
    { label: 'Contact', route: '/contact', activeMatch: ['/contact'] },
    {
      label: isPatientSignedIn ? 'Dashboard' : 'Patient Portal',
      route: portalTarget,
      activeMatch: ['/login', '/register', '/patient-dashboard'],
    },
  ];

  const handleLinkClick = (e: React.MouseEvent, route: RoutePath) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(route);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          className="inline-flex items-center gap-2.5 text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 rounded"
        >
          <BrandMark className="w-10 h-10 shrink-0" />
          <span className="font-[family-name:var(--font-display)]">Arya Skin Clinic</span>
        </a>

        {/* Zone 2: 5 Concise Single-Line Nav Links */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-7">
          {navLinks.map((item) => {
            const isActive = item.activeMatch.includes(currentRoute);
            return (
              <a
                key={item.label}
                href={item.route}
                onClick={(e) => handleLinkClick(e, item.route)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                  isActive
                    ? 'text-teal-800 border-teal-700'
                    : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="/appointment"
            onClick={(e) => handleLinkClick(e, '/appointment')}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            Book Appointment
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-teal-700"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-5">
          <nav aria-label="Mobile navigation" className="flex flex-col space-y-1">
            {navLinks.map((item) => {
              const isActive = item.activeMatch.includes(currentRoute);
              return (
                <a
                  key={item.label}
                  href={item.route}
                  onClick={(e) => handleLinkClick(e, item.route)}
                  className={`px-3 py-3 rounded-lg text-sm font-medium ${
                    isActive
                      ? 'bg-teal-50 text-teal-800'
                      : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <div className="pt-3">
              <a
                href="/appointment"
                onClick={(e) => handleLinkClick(e, '/appointment')}
                className="w-full inline-flex items-center justify-center px-4 py-3 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg"
              >
                Book Appointment
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
