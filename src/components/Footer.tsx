import React from 'react';
import { ClinicSettings, RoutePath } from '../types';
import { BrandMark } from './BrandMark';

interface FooterProps {
  onNavigate: (route: RoutePath) => void;
  clinicSettings: ClinicSettings;
}

export function Footer({ onNavigate, clinicSettings }: FooterProps) {
  const handleNav = (e: React.MouseEvent, route: RoutePath) => {
    e.preventDefault();
    onNavigate(route);
  };

  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          {/* Clinic Identity */}
          <div className="lg:col-span-1 space-y-4">
            <a
              href="/"
              onClick={(e) => handleNav(e, '/')}
              className="inline-flex items-center gap-3 text-white font-bold text-base tracking-tight"
            >
              <BrandMark className="w-11 h-11" onDark />
              <span className="font-[family-name:var(--font-display)]">
                Arya Skin Clinic
              </span>
            </a>
            <p className="text-sm leading-relaxed text-slate-400">
              {clinicSettings.clinicName}. Clinical dermatology, cosmetic procedures,
              precision laser care, and confidential venereology led by{' '}
              {clinicSettings.doctorName} ({clinicSettings.qualification}).
            </p>
          </div>

          {/* Public Navigation */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Clinic Pages</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="/"
                  onClick={(e) => handleNav(e, '/')}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="/about"
                  onClick={(e) => handleNav(e, '/about')}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  About {clinicSettings.doctorName}
                </a>
              </li>
              <li>
                <a
                  href="/services"
                  onClick={(e) => handleNav(e, '/services')}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  Treatments & Services
                </a>
              </li>
              <li>
                <a
                  href="/appointment"
                  onClick={(e) => handleNav(e, '/appointment')}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  Book Appointment
                </a>
              </li>
              <li>
                <a
                  href="/contact"
                  onClick={(e) => handleNav(e, '/contact')}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  Contact Clinic
                </a>
              </li>
            </ul>
          </div>

          {/* Specialties */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Core Specialties</h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>Clinical Skin & Dermatology</li>
              <li>Hair & Scalp Restoration</li>
              <li>Cosmetic Dermatology</li>
              <li>Medical Laser Treatments</li>
              <li>Venereal Disease Care</li>
            </ul>
          </div>

          {/* Consultation Schedule */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Consultation Hours</h3>
            <div className="space-y-2.5 text-sm text-slate-400">
              <p>
                <span className="text-slate-200 font-medium block">Morning OPD</span>
                {clinicSettings.opdMorningHours}
              </p>
              <p>
                <span className="text-slate-200 font-medium block">Evening OPD</span>
                {clinicSettings.opdEveningHours}
              </p>
              <p className="text-slate-500 pt-1">{clinicSettings.closedDay}</p>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} {clinicSettings.clinicName}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <a
              href="/login"
              onClick={(e) => handleNav(e, '/login')}
              className="hover:text-white transition-colors"
            >
              Patient Portal
            </a>
            <a
              href="/appointment"
              onClick={(e) => handleNav(e, '/appointment')}
              className="hover:text-white transition-colors"
            >
              Schedule Visit
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
