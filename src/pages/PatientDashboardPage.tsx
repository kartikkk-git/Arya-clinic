import React, { useEffect, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  User as UserIcon,
  X,
} from 'lucide-react';
import { DOCTOR_PROFILE } from '../data/clinicData';
import {
  signOutFirebase,
  updatePatientProfileInFirestore,
} from '../data/firestoreService';
import {
  AppointmentRecord,
  ClinicSettings,
  GenderOption,
  PatientAccount,
  RoutePath,
} from '../types';
import { BrandMark } from '../components/BrandMark';

interface PatientDashboardPageProps {
  patient: PatientAccount;
  clinicSettings: ClinicSettings;
  sessionBookings: AppointmentRecord[];
  onPatientUpdated: (patient: PatientAccount) => void;
  onLogout: () => void;
  onNavigate: (route: RoutePath) => void;
}

type PatientTab = 'overview' | 'profile';

export function PatientDashboardPage({
  patient,
  clinicSettings,
  sessionBookings,
  onPatientUpdated,
  onLogout,
  onNavigate,
}: PatientDashboardPageProps) {
  const [activeTab, setActiveTab] = useState<PatientTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Profile editor state
  const [fullName, setFullName] = useState(patient.fullName);
  const [phone, setPhone] = useState(patient.phone);
  const [age, setAge] = useState(String(patient.age));
  const [gender, setGender] = useState<GenderOption>(patient.gender);
  const [bloodGroup, setBloodGroup] = useState(patient.bloodGroup || '');
  const [allergies, setAllergies] = useState(patient.allergies || 'None reported');
  const [saving, setSaving] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [profileError, setProfileError] = useState('');

  useEffect(() => {
    setFullName(patient.fullName);
    setPhone(patient.phone);
    setAge(String(patient.age));
    setGender(patient.gender);
    setBloodGroup(patient.bloodGroup || '');
    setAllergies(patient.allergies || 'None reported');
  }, [patient]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setProfileError('');

    const parsedAge = Number(age);
    if (fullName.trim().length < 2) {
      setProfileError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!Number.isFinite(parsedAge) || parsedAge < 1 || parsedAge > 115) {
      setProfileError('Please enter a valid age between 1 and 115.');
      return;
    }

    setSaving(true);
    try {
      const updated = await updatePatientProfileInFirestore(patient.uid, {
        fullName: fullName.trim(),
        email: patient.email,
        phone: phone.trim(),
        age: parsedAge,
        gender,
        bloodGroup: bloodGroup.trim(),
        allergies: allergies.trim() || 'None reported',
      });
      onPatientUpdated(updated);
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 3000);
    } catch {
      setProfileError('Unable to save profile updates right now.');
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await signOutFirebase();
    onLogout();
  };

  const navItems: { id: PatientTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'profile', label: 'Patient Profile', icon: <UserIcon className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-950/40 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 border-b border-slate-200 flex items-center justify-between">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-2.5 text-sm font-bold text-slate-900 whitespace-nowrap"
          >
            <BrandMark className="w-9 h-9" />
            <span className="font-[family-name:var(--font-display)]">Patient Portal</span>
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 rounded"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                activeTab === item.id
                  ? 'bg-teal-50 text-teal-800'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}

          <div className="pt-4 mt-4 border-t border-slate-100 space-y-1">
            <button
              type="button"
              onClick={() => onNavigate('/appointment')}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-semibold text-teal-800 hover:bg-teal-50 transition-colors"
            >
              <Calendar className="w-4 h-4" />
              <span>Book Appointment</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
            >
              <Home className="w-4 h-4" />
              <span>Clinic Website</span>
            </button>
          </div>
        </nav>

        <div className="p-4 border-t border-slate-200">
          <div className="mb-3 px-2">
            <p className="text-sm font-semibold text-slate-900 truncate">{patient.fullName}</p>
            <p className="text-xs text-slate-500 truncate">{patient.email}</p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            <p className="text-sm text-slate-500 truncate">
              Patient Portal /{' '}
              <span className="font-semibold text-slate-900">
                {activeTab === 'overview' ? 'Overview' : 'Patient Profile'}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('/appointment')}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Calendar className="w-4 h-4" />
            <span>Book Visit</span>
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto space-y-8">
          {activeTab === 'overview' && (
            <>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">
                  Welcome, {patient.fullName}
                </h1>
                <p className="text-sm text-slate-600 mt-1">
                  Consulting Specialist: {DOCTOR_PROFILE.name} ({DOCTOR_PROFILE.qualification})
                </p>
              </div>

              {/* Populated Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                <div className="bg-white rounded-xl border border-slate-200 p-5">
                  <p className="text-xs font-medium text-slate-500">Patient Details</p>
                  <p className="text-lg font-bold text-slate-900 mt-2">
                    {patient.age} yrs · {patient.gender}
                  </p>
                  <p className="text-xs text-slate-500 mt-1 truncate">
                    Allergies: {patient.allergies || 'None reported'}
                  </p>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5">
                  <p className="text-xs font-medium text-slate-500">OPD Schedule</p>
                  <p className="text-sm font-semibold text-slate-900 mt-2">
                    {clinicSettings.opdMorningHours}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {clinicSettings.opdEveningHours}
                  </p>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5">
                  <p className="text-xs font-medium text-slate-500">Session Bookings</p>
                  <p className="font-[family-name:var(--font-mono)] text-3xl font-semibold text-slate-900 mt-2 tabular-nums">
                    {sessionBookings.length}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Submitted during this visit
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200 p-6 space-y-4">
                  <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
                    <h2 className="text-base font-bold text-slate-900">
                      Recent Booking Confirmations
                    </h2>
                    <button
                      type="button"
                      onClick={() => onNavigate('/appointment')}
                      className="text-xs font-semibold text-teal-800 hover:text-teal-950"
                    >
                      Book new consultation
                    </button>
                  </div>

                  {sessionBookings.length === 0 ? (
                    <div className="py-6 space-y-3">
                      <div className="flex items-start gap-3">
                        <ShieldCheck className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
                        <div className="text-sm text-slate-600 space-y-1">
                          <p className="font-semibold text-slate-900">
                            Strict Patient Record Confidentiality
                          </p>
                          <p className="leading-relaxed">
                            For patient privacy, submitted appointments are stored securely for
                            review by Dr. Suresh Pachare&apos;s clinic desk only. Need to schedule
                            a visit or request a reschedule?
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => onNavigate('/appointment')}
                          className="px-4 py-2 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg"
                        >
                          Book Consultation
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigate('/contact')}
                          className="px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg"
                        >
                          Contact Clinic Desk
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {sessionBookings.map((apt) => (
                        <div
                          key={apt.id}
                          className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="space-y-1">
                            <p className="text-sm font-semibold text-slate-900">
                              {apt.treatmentName}
                            </p>
                            <p className="text-xs text-slate-500">
                              <span className="font-[family-name:var(--font-mono)]">
                                {apt.bookingRef}
                              </span>
                              {' · '}
                              {apt.serviceCategory}
                              {' · '}
                              {apt.consultationType}
                            </p>
                          </div>
                          <div className="sm:text-right shrink-0">
                            <p className="font-[family-name:var(--font-mono)] text-xs font-medium text-slate-900 tabular-nums">
                              {apt.preferredDate} · {apt.timeSlot}
                            </p>
                            <p className="text-xs font-semibold text-amber-700 mt-1">
                              {apt.status} Clinic Review
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 p-6 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <h2 className="text-base font-bold text-slate-900">Profile Snapshot</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('profile')}
                      className="text-xs font-semibold text-teal-800 hover:text-teal-950"
                    >
                      Edit
                    </button>
                  </div>
                  <dl className="space-y-3 text-sm">
                    <div>
                      <dt className="text-xs text-slate-500">Full Name</dt>
                      <dd className="font-medium text-slate-900 mt-0.5">{patient.fullName}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Email</dt>
                      <dd className="text-slate-700 mt-0.5 break-all">{patient.email}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Contact</dt>
                      <dd className="text-slate-700 mt-0.5">
                        {patient.phone || 'Not added yet'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Skin / Drug Allergies</dt>
                      <dd className="text-slate-700 mt-0.5">
                        {patient.allergies || 'None reported'}
                      </dd>
                    </div>
                  </dl>
                  <div className="pt-2 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-500">
                    <Clock className="w-3.5 h-3.5 text-teal-700" />
                    <span>{clinicSettings.closedDay}</span>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'profile' && (
            <div className="max-w-2xl space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Patient Profile</h1>
                <p className="text-sm text-slate-600 mt-1">
                  Keep your personal details and known skin/drug allergies current for consultations.
                </p>
              </div>

              <form
                onSubmit={handleSaveProfile}
                className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-5"
              >
                {profileError && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800 font-medium"
                  >
                    {profileError}
                  </div>
                )}
                {profileSaved && (
                  <div className="p-3.5 rounded-lg bg-teal-50 border border-teal-200 text-sm text-teal-900 flex items-center gap-2 font-medium">
                    <CheckCircle2 className="w-4 h-4 text-teal-700" />
                    <span>Your patient profile has been saved to the cloud.</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={100}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-teal-700"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      Contact Number
                    </label>
                    <input
                      type="tel"
                      maxLength={30}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-teal-700"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      Blood Group (Optional)
                    </label>
                    <input
                      type="text"
                      maxLength={12}
                      value={bloodGroup}
                      onChange={(e) => setBloodGroup(e.target.value)}
                      placeholder="e.g. O+, B+"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-teal-700"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      Age (Years)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={115}
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-teal-700 tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      Gender
                    </label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value as GenderOption)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 text-slate-900 bg-white focus:outline-none focus:border-teal-700"
                    >
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                      <option value="Other">Other</option>
                      <option value="Prefer not to say">Prefer not to say</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      Known Skin / Medication Allergies
                    </label>
                    <textarea
                      rows={3}
                      maxLength={500}
                      value={allergies}
                      onChange={(e) => setAllergies(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-teal-700"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-60 rounded-lg transition-colors"
                  >
                    {saving ? 'Saving...' : 'Save Profile Changes'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
