import React from 'react';
import { ArrowRight, Calendar, ShieldCheck, Check, Clock, Stethoscope } from 'lucide-react';
import { CLINIC_MEDIA, CORE_HOME_SERVICES, DOCTOR_PROFILE } from '../data/clinicData';
import { ClinicSettings, RoutePath, ServiceCategory } from '../types';
import { ClinicImage } from '../components/BrandMark';

interface HomePageProps {
  onNavigate: (route: RoutePath, presetCategory?: ServiceCategory) => void;
  clinicSettings: ClinicSettings;
}

export function HomePage({ onNavigate, clinicSettings }: HomePageProps) {
  return (
    <div>
      {/* Hero Section */}
      <section className="bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Content Column */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-teal-800 mb-4">
                <span>{clinicSettings.clinicName}</span>
                <span aria-hidden="true" className="text-slate-400">·</span>
                <span className="text-slate-600">{DOCTOR_PROFILE.qualification}</span>
              </div>

              <h1
                className="font-bold tracking-tight text-slate-900 leading-[1.12] mb-6"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.6rem)' }}
              >
                Specialized Skin, Cosmetic &amp; Laser Care You Can Trust
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mb-8">
                Led by <strong className="font-semibold text-slate-900">{DOCTOR_PROFILE.name}</strong> ({DOCTOR_PROFILE.qualification}),
                {' '}{DOCTOR_PROFILE.speciality}. Providing diagnosis-first clinical dermatology,
                medical hair restoration, precision laser procedures, and discreet venereal care
                under one calm, hygienic roof.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('/appointment')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Book Appointment</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/about')}
                  className="inline-flex items-center gap-1.5 px-4 py-3.5 text-sm font-semibold text-slate-800 hover:text-teal-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Meet {DOCTOR_PROFILE.name}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-10 pt-8 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
                <div>
                  <p className="font-semibold text-slate-900">Morning &amp; Evening OPD</p>
                  <p className="text-slate-600 mt-0.5">{clinicSettings.opdMorningHours}</p>
                </div>
                <div>
                  <p className="font-semibold text-slate-900">Private Consultations</p>
                  <p className="text-slate-600 mt-0.5">
                    Direct specialist evaluation with strict patient confidentiality
                  </p>
                </div>
              </div>
            </div>

            {/* Right Doctor Portrait Card */}
            <div className="lg:col-span-5">
              <div className="rounded-xl overflow-hidden border border-slate-200 bg-white">
                <div className="aspect-square w-full bg-slate-100 overflow-hidden">
                  <ClinicImage
                    src={CLINIC_MEDIA.doctorPortrait}
                    alt="Dr. Suresh Pachare, MBBS, DDV, Dermatologist and Venereal Disease Specialist"
                    className="w-full h-full object-cover object-top"
                    fallbackTitle="Dr. Suresh Pachare (MBBS, DDV)"
                  />
                </div>
                <div className="p-5 sm:p-6 border-t border-slate-200 bg-white">
                  <p className="font-[family-name:var(--font-display)] text-lg font-bold text-slate-900 leading-snug">
                    {DOCTOR_PROFILE.name}
                  </p>
                  <p className="text-sm font-medium text-teal-800 mt-0.5">
                    {DOCTOR_PROFILE.qualification} · {DOCTOR_PROFILE.speciality}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Full-width 4-column Clinical Pillars Strip below Hero Split */}
          <div className="mt-12 pt-8 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            <div>
              <p className="text-sm font-semibold text-slate-900">Medical Dermatology</p>
              <p className="text-sm text-slate-600 mt-1">
                Evidence-based protocols for acne, eczema, psoriasis, allergies, and infections.
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">Cosmetic &amp; Hair Care</p>
              <p className="text-sm text-slate-600 mt-1">
                Chemical peels, pigment management, hair fall evaluation, and scalp restoration.
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">Precision Laser Suite</p>
              <p className="text-sm text-slate-600 mt-1">
                Safe laser hair reduction, fractional scar resurfacing, and pigment toning.
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">Venereal Care</p>
              <p className="text-sm text-slate-600 mt-1">
                Confidential STI screening, genital dermatology, and compassionate follow-up.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Clinic Introduction Section (Clean Typographic & Official Crest Layout) */}
      <section className="py-16 lg:py-24 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-7 space-y-6">
              <p className="text-sm font-medium text-teal-800">About the Clinic</p>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 leading-tight">
                Clinical rigor paired with calm, patient-centered dermatology
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                At {clinicSettings.clinicName}, every consultation begins with listening carefully
                to your skin, hair, or health concerns. Rather than rushing toward generic cosmetic
                packages, Dr. Suresh Pachare evaluates underlying clinical causes and explains each
                step of your medical or laser plan clearly.
              </p>

              <ul className="space-y-3 pt-2">
                {[
                  'Direct specialist consultation by Dr. Suresh Pachare (MBBS, DDV)',
                  'Sterile, hospital-grade procedural rooms for cosmetic and laser care',
                  'Skin-type calibrated protocols designed for safe, steady results',
                  'Strictly private consultation rooms for venereal and sensitive skin concerns',
                ].map((point) => (
                  <li key={point} className="flex items-start gap-3 text-sm text-slate-700">
                    <Check className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('/about')}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-teal-800 hover:text-teal-900"
                >
                  <span>Read Dr. Suresh Pachare&apos;s full profile</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 sm:p-8 space-y-6">
                <div className="flex items-center gap-4 pb-6 border-b border-slate-200">
                  <div className="w-20 h-20 rounded-xl bg-white border border-slate-200 p-1.5 shrink-0 flex items-center justify-center overflow-hidden">
                    <img
                      src={CLINIC_MEDIA.clinicLogo}
                      alt="Arya Skin, Cosmetic and Laser Clinic official logo"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain scale-110"
                    />
                  </div>
                  <div>
                    <p className="font-[family-name:var(--font-display)] text-base font-bold text-slate-900 leading-snug">
                      {clinicSettings.clinicName}
                    </p>
                    <p className="text-xs font-medium text-teal-800 mt-1">
                      {DOCTOR_PROFILE.name} · {DOCTOR_PROFILE.qualification}
                    </p>
                  </div>
                </div>

                <div className="space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <Stethoscope className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-slate-900">Lead Specialist</p>
                      <p className="text-slate-600 mt-0.5">{DOCTOR_PROFILE.speciality}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-slate-900">Consultation Schedule</p>
                      <p className="text-slate-600 mt-0.5">{clinicSettings.opdMorningHours}</p>
                      <p className="text-slate-600">{clinicSettings.opdEveningHours}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-slate-900">Confidential Care</p>
                      <p className="text-slate-600 mt-0.5">
                        Private one-on-one consultations for all dermatology and venereal concerns.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Core Service Cards (Clean Typographic Cards without Stock Photos) */}
      <section className="py-16 lg:py-24 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-teal-800 mb-2">Core Clinical Services</p>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900">
                Focused care across medical, cosmetic, and laser dermatology
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/services')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-teal-800 hover:text-teal-900 whitespace-nowrap shrink-0 self-start md:self-auto"
            >
              <span>View all 5 treatment specialties</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {CORE_HOME_SERVICES.map((service) => (
              <article
                key={service.id}
                className="bg-white rounded-xl border border-slate-200 p-6 sm:p-7 flex flex-col hover:border-slate-300 transition-colors"
              >
                <div className="flex items-center justify-between gap-2 pb-4 mb-5 border-b border-slate-100">
                  <span className="text-xs font-semibold text-teal-800">
                    {service.category}
                  </span>
                  <span className="font-[family-name:var(--font-mono)] text-xs text-slate-400 tabular-nums">
                    {service.number}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-slate-900 mb-3 leading-snug">
                  {service.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-6">
                  {service.summary}
                </p>

                <ul className="space-y-2.5 text-sm text-slate-700 mb-7 pt-5 border-t border-slate-100">
                  {service.procedures.map((proc) => (
                    <li key={proc} className="flex items-start gap-2.5">
                      <span className="text-teal-700 font-semibold" aria-hidden="true">–</span>
                      <span>{proc}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => onNavigate('/appointment', service.category)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-800 hover:text-teal-950"
                  >
                    <span>Book Consultation</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('/services', service.category)}
                    className="text-xs font-medium text-slate-500 hover:text-slate-900"
                  >
                    Details
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom Appointment Conversion Band */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-xl bg-teal-900 text-white p-8 sm:p-12 lg:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 text-sm font-medium text-teal-200">
                <ShieldCheck className="w-4 h-4" />
                <span>In-Clinic Specialist Appointment</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                Ready to consult Dr. Suresh Pachare?
              </h2>
              <p className="text-sm sm:text-base text-teal-100/90 leading-relaxed">
                Reserve your preferred morning or evening OPD time slot online and manage all
                upcoming visits seamlessly from your Patient Portal.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('/appointment')}
                className="px-6 py-3.5 text-sm font-semibold text-teal-950 bg-white hover:bg-teal-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Book Appointment Now
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="px-5 py-3.5 text-sm font-semibold text-white border border-teal-600 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Send an Inquiry
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
