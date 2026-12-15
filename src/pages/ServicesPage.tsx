import React, { useEffect, useState } from 'react';
import { ArrowRight, Calendar, ShieldCheck } from 'lucide-react';
import {
  SERVICE_CATALOG,
  SERVICE_CATEGORIES,
} from '../data/clinicData';
import { RoutePath, ServiceCategory } from '../types';

interface ServicesPageProps {
  onNavigate: (route: RoutePath, presetCategory?: ServiceCategory, presetTreatment?: string) => void;
  initialCategory?: ServiceCategory | 'All';
}

const CATEGORY_DESCRIPTIONS: Record<ServiceCategory, string> = {
  Skin: 'Diagnosis and evidence-based medical management for acute, chronic, infectious, and pigmentary skin conditions.',
  Hair: 'Clinical trichology evaluation and medical scalp restoration protocols for thinning, shedding, and scalp disorders.',
  Cosmetic: 'Physician-supervised chemical peels, rejuvenation protocols, and precision minor dermatosurgery.',
  Laser: 'Dermatological laser procedures calibrated safely for hair reduction, scar resurfacing, and pigment clearance.',
  'Venereal Disease':
    'Discreet, confidential diagnosis, treatment, and counseling for sexually transmitted infections and genital dermatology.',
};

export function ServicesPage({ onNavigate, initialCategory = 'All' }: ServicesPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory | 'All'>(initialCategory);

  useEffect(() => {
    setSelectedCategory(initialCategory);
  }, [initialCategory]);

  const filteredServices =
    selectedCategory === 'All'
      ? SERVICE_CATALOG
      : SERVICE_CATALOG.filter((item) => item.category === selectedCategory);

  return (
    <div className="bg-white">
      {/* Header Band */}
      <section className="bg-slate-50 border-b border-slate-200 py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-sm font-medium text-teal-800 mb-3">
              Clinical &amp; Procedural Specialties
            </p>
            <h1
              className="font-bold tracking-tight text-slate-900 leading-tight mb-4"
              style={{ fontSize: 'clamp(2rem, 3.8vw, 3.2rem)' }}
            >
              Skin, Hair, Cosmetic, Laser &amp; Venereal Disease Treatments
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
              Every procedure at Arya Skin, Cosmetic and Laser Clinic is recommended after direct
              medical evaluation by Dr. Suresh Pachare (MBBS, DDV). Select a specialty below to
              review treatment protocols or schedule an appointment.
            </p>
          </div>

          {/* Interactive Filter Controls */}
          <div className="mt-10 flex flex-wrap items-center gap-1.5 p-1.5 bg-white border border-slate-200 rounded-xl w-fit max-w-full">
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === 'All'
                  ? 'bg-teal-700 text-white'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              All Specialties ({SERVICE_CATALOG.length})
            </button>
            {SERVICE_CATEGORIES.map((category) => {
              const count = SERVICE_CATALOG.filter((s) => s.category === category).length;
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-teal-700 text-white'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {category} ({count})
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Active Category Overview Banner */}
      {selectedCategory !== 'All' && (
        <section className="border-b border-slate-200 bg-white py-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">{selectedCategory} Care</h2>
              <p className="text-sm text-slate-600 mt-0.5">
                {CATEGORY_DESCRIPTIONS[selectedCategory]}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/appointment', selectedCategory)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg whitespace-nowrap shrink-0 self-start sm:self-center"
            >
              <Calendar className="w-4 h-4" />
              <span>Book {selectedCategory} Visit</span>
            </button>
          </div>
        </section>
      )}

      {/* Detailed Treatment Cards */}
      <section className="py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredServices.map((item, idx) => (
              <article
                key={item.id}
                className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col hover:border-slate-300 transition-colors"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-3">
                  <span className="font-medium text-teal-800">{item.category}</span>
                  <span className="font-[family-name:var(--font-mono)] tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-slate-900 leading-snug mb-1.5">
                  {item.title}
                </h3>
                <p className="text-xs font-medium text-slate-500 mb-4">{item.subtitle}</p>

                <p className="text-sm text-slate-600 leading-relaxed mb-6">
                  {item.description}
                </p>

                <div className="mt-auto pt-4 border-t border-slate-100 space-y-2.5 text-xs text-slate-600">
                  <div>
                    <span className="font-semibold text-slate-900">Clinical approach: </span>
                    <span>{item.approach}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-900">Care cadence: </span>
                    <span>{item.sessionNote}</span>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => onNavigate('/appointment', item.category, item.title)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-800 hover:text-teal-950"
                  >
                    <span>Book this consultation</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Clinical Consultation Guidance Banner (No unnecessary stock photo) */}
      <section className="py-16 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-xl border border-slate-200 p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 text-sm font-medium text-teal-800">
                <ShieldCheck className="w-4 h-4" />
                <span>Medical-Grade Safety &amp; Privacy</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Unsure which treatment suits your concern?
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                Many skin, hair, and pigment concerns share similar surface symptoms while requiring
                different medical approaches. Book a general dermatology consultation with Dr. Suresh
                Pachare for an accurate clinical diagnosis before beginning any cosmetic or laser
                session.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('/appointment')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Calendar className="w-4 h-4" />
                <span>Schedule Evaluation</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <span>Ask the Clinic</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
