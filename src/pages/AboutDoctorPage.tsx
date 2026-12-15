import React from 'react';
import { Calendar, ArrowRight, Clock, ShieldCheck, MapPin } from 'lucide-react';
import { CLINIC_MEDIA, DOCTOR_PROFILE } from '../data/clinicData';
import { ClinicSettings, RoutePath } from '../types';
import { ClinicImage } from '../components/BrandMark';

interface AboutDoctorPageProps {
  onNavigate: (route: RoutePath) => void;
  clinicSettings: ClinicSettings;
}

export function AboutDoctorPage({ onNavigate, clinicSettings }: AboutDoctorPageProps) {
  return (
    <div className="bg-white">
      {/* Page Header & Full Doctor Profile */}
      <section className="bg-slate-50 border-b border-slate-200 py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-5">
              <div className="aspect-square w-full rounded-xl overflow-hidden border border-slate-200 bg-white">
                <ClinicImage
                  src={CLINIC_MEDIA.doctorPortrait}
                  alt="Dr. Suresh Pachare, MBBS, DDV"
                  className="w-full h-full object-cover object-top"
                  fallbackTitle="Dr. Suresh Pachare"
                />
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-sm font-medium text-teal-800 mb-3">
                Lead Consulting Specialist · {clinicSettings.clinicName}
              </p>
              <h1
                className="font-bold tracking-tight text-slate-900 leading-tight mb-3"
                style={{ fontSize: 'clamp(2rem, 3.6vw, 3.1rem)' }}
              >
                {DOCTOR_PROFILE.name}
              </h1>
              <p className="text-base sm:text-lg font-medium text-slate-700 mb-6">
                {DOCTOR_PROFILE.qualification} · {DOCTOR_PROFILE.speciality}
              </p>

              <div className="space-y-4 text-base text-slate-600 leading-relaxed mb-8">
                {DOCTOR_PROFILE.biography.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('/appointment')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Book Consultation</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/services')}
                  className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-semibold text-slate-800 hover:text-teal-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Explore Treatments</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Qualifications & Academic Credentials */}
      <section className="py-16 lg:py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-sm font-medium text-teal-800 mb-2">Credentials &amp; Training</p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Qualifications and specialist registration
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {DOCTOR_PROFILE.credentials.map((cred) => (
              <div
                key={cred.label}
                className="p-6 rounded-xl border border-slate-200 bg-white"
              >
                <p className="text-xs font-medium text-slate-500 mb-2">{cred.label}</p>
                <p className="font-[family-name:var(--font-display)] text-xl font-bold text-slate-900 mb-2">
                  {cred.value}
                </p>
                <p className="text-sm text-slate-600 leading-relaxed">{cred.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Clinical Approach */}
      <section className="py-16 lg:py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-sm font-medium text-teal-800 mb-2">Clinical Philosophy</p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              How consultations are conducted
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {DOCTOR_PROFILE.clinicalPrinciples.map((item, idx) => (
              <div
                key={item.title}
                className="p-6 sm:p-7 rounded-xl border border-slate-200 bg-white"
              >
                <p className="font-[family-name:var(--font-mono)] text-xs text-teal-800 mb-2">
                  0{idx + 1}
                </p>
                <h3 className="text-lg font-bold text-slate-900 mb-2">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Consultation Details */}
      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5">
              <p className="text-sm font-medium text-teal-800 mb-2">Consultation Details</p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-4">
                OPD timings and appointment guidance
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Consultations with {DOCTOR_PROFILE.name} are available during morning and evening
                OPD sessions. Prior booking helps minimize waiting time and ensures dedicated
                procedure preparation when required.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="p-6 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
                <Clock className="w-5 h-5 text-teal-700" />
                <h3 className="text-base font-bold text-slate-900">OPD Schedule</h3>
                <div className="text-sm text-slate-600 space-y-1.5">
                  <p>
                    <span className="font-medium text-slate-900">Morning:</span>{' '}
                    {clinicSettings.opdMorningHours}
                  </p>
                  <p>
                    <span className="font-medium text-slate-900">Evening:</span>{' '}
                    {clinicSettings.opdEveningHours}
                  </p>
                  <p className="text-slate-500 pt-1">{clinicSettings.closedDay}</p>
                </div>
              </div>

              <div className="p-6 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
                <MapPin className="w-5 h-5 text-teal-700" />
                <h3 className="text-base font-bold text-slate-900">Clinic Location</h3>
                <p className="text-sm font-medium text-slate-800">
                  {clinicSettings.locationLabel}
                </p>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {clinicSettings.addressLine}
                </p>
              </div>

              <div className="sm:col-span-2 p-6 rounded-xl border border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Preparing for your first visit
                    </h3>
                    <p className="text-sm text-slate-600 mt-1">
                      Please carry any prior prescriptions, dermatology reports, or current skincare
                      product names for a complete evaluation.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('/appointment')}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
                >
                  Schedule Visit
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
