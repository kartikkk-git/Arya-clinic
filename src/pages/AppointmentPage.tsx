import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Clock, ShieldCheck, ArrowRight } from 'lucide-react';
import {
  DOCTOR_PROFILE,
  SERVICE_CATALOG,
  SERVICE_CATEGORIES,
  TIME_SLOTS,
} from '../data/clinicData';
import { createAppointmentInFirestore } from '../data/firestoreService';
import {
  AppointmentRecord,
  ClinicSettings,
  ConsultationType,
  GenderOption,
  PatientAccount,
  RoutePath,
  ServiceCategory,
} from '../types';

interface AppointmentPageProps {
  onNavigate: (route: RoutePath) => void;
  clinicSettings: ClinicSettings;
  activePatient: PatientAccount | null;
  onBookingCreated?: (record: AppointmentRecord) => void;
  presetCategory?: ServiceCategory;
  presetTreatment?: string;
}

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function AppointmentPage({
  onNavigate,
  clinicSettings,
  activePatient,
  onBookingCreated,
  presetCategory,
  presetTreatment,
}: AppointmentPageProps) {
  const [patientName, setPatientName] = useState(activePatient?.fullName || '');
  const [age, setAge] = useState(activePatient ? String(activePatient.age) : '');
  const [gender, setGender] = useState<GenderOption>(activePatient?.gender || 'Female');
  const [email, setEmail] = useState(activePatient?.email || '');
  const [phone, setPhone] = useState(activePatient?.phone || '');
  const [serviceCategory, setServiceCategory] = useState<ServiceCategory>(
    presetCategory || 'Skin'
  );
  const [treatmentName, setTreatmentName] = useState(
    presetTreatment || SERVICE_CATALOG[0].title
  );
  const [preferredDate, setPreferredDate] = useState(getTodayDateString());
  const [timeSlot, setTimeSlot] = useState('11:00 AM');
  const [consultationType, setConsultationType] =
    useState<ConsultationType>('New Consultation');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState<AppointmentRecord | null>(null);

  const categoryTreatments = SERVICE_CATALOG.filter(
    (s) => s.category === serviceCategory
  );

  useEffect(() => {
    if (activePatient) {
      setPatientName((prev) => prev || activePatient.fullName);
      setEmail((prev) => prev || activePatient.email);
      if (activePatient.phone) setPhone((prev) => prev || activePatient.phone);
    }
  }, [activePatient]);

  useEffect(() => {
    if (presetCategory) {
      setServiceCategory(presetCategory);
    }
    if (presetTreatment) {
      setTreatmentName(presetTreatment);
    }
  }, [presetCategory, presetTreatment]);

  const handleCategoryChange = (nextCategory: ServiceCategory) => {
    setServiceCategory(nextCategory);
    const matching = SERVICE_CATALOG.filter((s) => s.category === nextCategory);
    if (matching.length > 0) {
      setTreatmentName(matching[0].title);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMessage('');

    const parsedAge = Number(age);
    if (patientName.trim().length < 2) {
      setErrorMessage('Please enter the patient full name (at least 2 characters).');
      return;
    }
    if (!Number.isFinite(parsedAge) || parsedAge < 1 || parsedAge > 115) {
      setErrorMessage('Please enter a valid patient age between 1 and 115.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMessage('Please provide a valid email address for booking confirmation.');
      return;
    }
    if (!phone.trim() || phone.trim().length < 7) {
      setErrorMessage('Please provide a valid contact number (at least 7 digits).');
      return;
    }
    if (!preferredDate || preferredDate < getTodayDateString()) {
      setErrorMessage('Please choose today or a future date for your consultation.');
      return;
    }
    if (!timeSlot) {
      setErrorMessage('Please select an OPD time slot.');
      return;
    }

    setSubmitting(true);
    try {
      const saved = await createAppointmentInFirestore({
        patientName: patientName.trim(),
        age: parsedAge,
        gender,
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        serviceCategory,
        treatmentName,
        preferredDate,
        timeSlot,
        consultationType,
        notes: notes.trim(),
      });

      setConfirmedBooking(saved);
      onBookingCreated?.(saved);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setErrorMessage(
        'Could not save your booking to the clinic database. Please verify your details and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleBookAnother = () => {
    setConfirmedBooking(null);
    setNotes('');
    setErrorMessage('');
  };

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-4rem)] py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Heading */}
        <div className="max-w-3xl mb-10">
          <p className="text-sm font-medium text-teal-800 mb-2">Online Appointment Desk</p>
          <h1
            className="font-bold tracking-tight text-slate-900 leading-tight mb-3"
            style={{ fontSize: 'clamp(1.9rem, 3.5vw, 2.9rem)' }}
          >
            Book an In-Clinic Consultation
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Schedule your appointment with {DOCTOR_PROFILE.name} ({DOCTOR_PROFILE.qualification}).
            Your booking is securely transmitted to the clinic&apos;s live appointment desk.
          </p>
        </div>

        {confirmedBooking ? (
          <div className="max-w-3xl bg-white rounded-xl border border-slate-200 p-6 sm:p-10">
            <div className="flex items-start gap-4 pb-6 border-b border-slate-200">
              <CheckCircle2 className="w-8 h-8 text-teal-700 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-medium text-teal-800 mb-1">
                  Appointment Request Submitted
                </p>
                <h2 className="text-2xl font-bold text-slate-900">
                  Your consultation request is recorded
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Please save your reference ID below. {clinicSettings.clinicName}&apos;s front desk
                  will review and confirm your OPD slot.
                </p>
              </div>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 py-6 text-sm border-b border-slate-200">
              <div>
                <dt className="text-xs text-slate-500">Booking Reference ID</dt>
                <dd className="font-[family-name:var(--font-mono)] font-medium text-slate-900 mt-1 tabular-nums">
                  {confirmedBooking.bookingRef}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Status</dt>
                <dd className="font-semibold text-amber-700 mt-1">
                  {confirmedBooking.status} Clinic Confirmation
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Patient</dt>
                <dd className="font-medium text-slate-900 mt-1">
                  {confirmedBooking.patientName} ({confirmedBooking.age} yrs, {confirmedBooking.gender})
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Consulting Specialist</dt>
                <dd className="font-medium text-slate-900 mt-1">
                  {DOCTOR_PROFILE.name}, {DOCTOR_PROFILE.qualification}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Specialty &amp; Concern</dt>
                <dd className="font-medium text-slate-900 mt-1">
                  {confirmedBooking.serviceCategory} · {confirmedBooking.treatmentName}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Date &amp; Time Slot</dt>
                <dd className="font-[family-name:var(--font-mono)] font-medium text-slate-900 mt-1 tabular-nums">
                  {confirmedBooking.preferredDate} · {confirmedBooking.timeSlot}
                </dd>
              </div>
            </dl>

            <div className="pt-6 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={handleBookAnother}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Book Another Appointment
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <span>Return Home</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Form Column */}
            <form
              onSubmit={handleSubmit}
              noValidate
              className="lg:col-span-8 bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-8"
            >
              {errorMessage && (
                <div
                  role="alert"
                  className="p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800 font-medium"
                >
                  {errorMessage}
                </div>
              )}

              {/* Step 1: Patient Details */}
              <div className="space-y-4">
                <h2 className="text-base font-bold text-slate-900 pb-2 border-b border-slate-100">
                  1. Patient Information
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label htmlFor="apt-name" className="block text-sm font-medium text-slate-700 mb-1.5">
                      Patient Full Name *
                    </label>
                    <input
                      id="apt-name"
                      type="text"
                      required
                      maxLength={100}
                      value={patientName}
                      onChange={(e) => setPatientName(e.target.value)}
                      placeholder="Enter patient full name"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
                    />
                  </div>

                  <div>
                    <label htmlFor="apt-age" className="block text-sm font-medium text-slate-700 mb-1.5">
                      Age (Years) *
                    </label>
                    <input
                      id="apt-age"
                      type="number"
                      min={1}
                      max={115}
                      required
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      placeholder="e.g. 28"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700 tabular-nums"
                    />
                  </div>

                  <div>
                    <label htmlFor="apt-gender" className="block text-sm font-medium text-slate-700 mb-1.5">
                      Gender *
                    </label>
                    <select
                      id="apt-gender"
                      value={gender}
                      onChange={(e) => setGender(e.target.value as GenderOption)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
                    >
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                      <option value="Other">Other</option>
                      <option value="Prefer not to say">Prefer not to say</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="apt-email" className="block text-sm font-medium text-slate-700 mb-1.5">
                      Email Address *
                    </label>
                    <input
                      id="apt-email"
                      type="email"
                      required
                      maxLength={150}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
                    />
                  </div>

                  <div>
                    <label htmlFor="apt-phone" className="block text-sm font-medium text-slate-700 mb-1.5">
                      Your Contact Number *
                    </label>
                    <input
                      id="apt-phone"
                      type="tel"
                      required
                      maxLength={30}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Enter your mobile or phone number"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
                    />
                  </div>
                </div>
              </div>

              {/* Step 2: Clinical Department & Concern */}
              <div className="space-y-4">
                <h2 className="text-base font-bold text-slate-900 pb-2 border-b border-slate-100">
                  2. Specialty &amp; Consultation Type
                </h2>

                <div>
                  <span className="block text-sm font-medium text-slate-700 mb-2">
                    Select Department *
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {SERVICE_CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => handleCategoryChange(cat)}
                        className={`px-3.5 py-2 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                          serviceCategory === cat
                            ? 'bg-teal-700 text-white border-teal-700'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="apt-treatment"
                      className="block text-sm font-medium text-slate-700 mb-1.5"
                    >
                      Treatment / Concern *
                    </label>
                    <select
                      id="apt-treatment"
                      value={treatmentName}
                      onChange={(e) => setTreatmentName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
                    >
                      {categoryTreatments.map((item) => (
                        <option key={item.id} value={item.title}>
                          {item.title}
                        </option>
                      ))}
                      <option value={`General ${serviceCategory} Consultation`}>
                        General {serviceCategory} Consultation
                      </option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="apt-visit-type"
                      className="block text-sm font-medium text-slate-700 mb-1.5"
                    >
                      Visit Type
                    </label>
                    <select
                      id="apt-visit-type"
                      value={consultationType}
                      onChange={(e) => setConsultationType(e.target.value as ConsultationType)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
                    >
                      <option value="New Consultation">New Consultation</option>
                      <option value="Follow-Up Visit">Follow-Up Visit</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Step 3: Preferred Date & Slot */}
              <div className="space-y-4">
                <h2 className="text-base font-bold text-slate-900 pb-2 border-b border-slate-100">
                  3. Preferred Date &amp; Time Slot
                </h2>

                <div className="max-w-xs">
                  <label htmlFor="apt-date" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Preferred Consultation Date *
                  </label>
                  <input
                    id="apt-date"
                    type="date"
                    min={getTodayDateString()}
                    required
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700 tabular-nums"
                  />
                </div>

                <div className="space-y-4 pt-1">
                  {TIME_SLOTS.map((group) => (
                    <div key={group.period}>
                      <p className="text-xs font-medium text-slate-500 mb-2">{group.period}</p>
                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                        {group.slots.map((slot) => {
                          const selected = timeSlot === slot;
                          return (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => setTimeSlot(slot)}
                              className={`py-2 px-2 text-xs font-medium rounded-lg border text-center transition-colors tabular-nums ${
                                selected
                                  ? 'bg-teal-700 text-white border-teal-700'
                                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                              }`}
                            >
                              {slot}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                <div>
                  <label htmlFor="apt-notes" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Brief Clinical Notes (Optional)
                  </label>
                  <textarea
                    id="apt-notes"
                    rows={3}
                    maxLength={1000}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Share duration of symptoms, allergies, or preferred confidentiality note..."
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
                  />
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-100">
                <p className="text-xs text-slate-500">
                  No online payment required. Consultation fees are settled at the clinic desk.
                </p>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Calendar className="w-4 h-4" />
                  <span>{submitting ? 'Saving Booking...' : 'Confirm Appointment Booking'}</span>
                </button>
              </div>
            </form>

            {/* Right Summary & OPD Sidebar */}
            <aside className="lg:col-span-4 space-y-6">
              <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
                <h2 className="text-base font-bold text-slate-900">Consulting Specialist</h2>
                <div className="text-sm space-y-1">
                  <p className="font-semibold text-slate-900">{DOCTOR_PROFILE.name}</p>
                  <p className="text-teal-800 font-medium">{DOCTOR_PROFILE.qualification}</p>
                  <p className="text-slate-600">{DOCTOR_PROFILE.speciality}</p>
                </div>
                <div className="pt-4 border-t border-slate-100 space-y-3 text-sm text-slate-600">
                  <div className="flex items-start gap-2.5">
                    <Clock className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-slate-900">OPD Hours</p>
                      <p className="text-xs mt-0.5">{clinicSettings.opdMorningHours}</p>
                      <p className="text-xs mt-0.5">{clinicSettings.opdEveningHours}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-slate-900">Confidential Care</p>
                      <p className="text-xs mt-0.5">
                        Patient booking details are protected and accessible only to the clinic
                        administrator.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
                <h3 className="text-sm font-bold text-slate-900">Patient Profile Portal</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Sign in with Google to save your personal details and known allergies for quicker
                  future clinic consultations.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate(activePatient ? '/patient-dashboard' : '/login')}
                  className="text-xs font-semibold text-teal-800 hover:text-teal-950 inline-flex items-center gap-1"
                >
                  <span>{activePatient ? 'Open Patient Dashboard' : 'Open Patient Portal'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
