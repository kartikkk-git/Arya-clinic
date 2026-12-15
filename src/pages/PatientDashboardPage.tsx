import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CalendarClock,
  CheckCircle2,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  User,
  X,
} from 'lucide-react';
import { DOCTOR_PROFILE, TIME_SLOTS } from '../data/clinicData';
import {
  getPatientAppointments,
  logoutPatient,
  rescheduleAppointment,
  updateAppointmentStatus,
  updatePatientProfile,
} from '../data/storage';
import {
  AppointmentRecord,
  AppointmentStatus,
  PatientAccount,
  RoutePath,
} from '../types';
import { BrandMark } from '../components/BrandMark';

interface PatientDashboardPageProps {
  patient: PatientAccount;
  onPatientUpdated: (patient: PatientAccount) => void;
  onLogout: () => void;
  onNavigate: (route: RoutePath) => void;
}

type PatientTab = 'overview' | 'appointments' | 'profile';

const STATUS_STYLES: Record<AppointmentStatus, string> = {
  Confirmed: 'text-emerald-700',
  Pending: 'text-amber-700',
  Completed: 'text-slate-600',
  Cancelled: 'text-red-700',
};

function getTodayString(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
}

export function PatientDashboardPage({
  patient,
  onPatientUpdated,
  onLogout,
  onNavigate,
}: PatientDashboardPageProps) {
  const [activeTab, setActiveTab] = useState<PatientTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [appointments, setAppointments] = useState<AppointmentRecord[]>(() =>
    getPatientAppointments(patient)
  );
  const [statusFilter, setStatusFilter] = useState<AppointmentStatus | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Inline reschedule state
  const [rescheduleId, setRescheduleId] = useState<string | null>(null);
  const [newDate, setNewDate] = useState(getTodayString());
  const [newSlot, setNewSlot] = useState('11:00 AM');
  const [cancelConfirmId, setCancelConfirmId] = useState<string | null>(null);

  // Profile editor state
  const [fullName, setFullName] = useState(patient.fullName);
  const [phone, setPhone] = useState(patient.phone);
  const [age, setAge] = useState(String(patient.age));
  const [gender, setGender] = useState(patient.gender);
  const [bloodGroup, setBloodGroup] = useState(patient.bloodGroup || '');
  const [allergies, setAllergies] = useState(patient.allergies || 'None reported');
  const [profileSaved, setProfileSaved] = useState(false);

  const refreshAppointments = () => {
    setAppointments(getPatientAppointments(patient));
  };

  const upcomingVisits = useMemo(
    () =>
      appointments.filter(
        (a) => a.status === 'Confirmed' || a.status === 'Pending'
      ),
    [appointments]
  );

  const completedVisits = useMemo(
    () => appointments.filter((a) => a.status === 'Completed'),
    [appointments]
  );

  const filteredAppointments = useMemo(() => {
    return appointments.filter((apt) => {
      const matchesStatus = statusFilter === 'All' || apt.status === statusFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        apt.id.toLowerCase().includes(q) ||
        apt.treatmentName.toLowerCase().includes(q) ||
        apt.serviceCategory.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [appointments, statusFilter, searchQuery]);

  const handleConfirmReschedule = (id: string) => {
    if (!newDate || newDate < getTodayString()) return;
    rescheduleAppointment(id, newDate, newSlot);
    refreshAppointments();
    setRescheduleId(null);
  };

  const handleConfirmCancel = (id: string) => {
    updateAppointmentStatus(id, 'Cancelled');
    refreshAppointments();
    setCancelConfirmId(null);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAge = Number(age);
    if (!fullName.trim() || !Number.isFinite(parsedAge) || parsedAge < 1) return;
    const updated = updatePatientProfile(patient.id, {
      fullName: fullName.trim(),
      phone: phone.trim(),
      age: parsedAge,
      gender,
      bloodGroup: bloodGroup.trim(),
      allergies: allergies.trim() || 'None reported',
    });
    if (updated) {
      onPatientUpdated(updated);
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 3000);
    }
  };

  const handleSignOut = () => {
    logoutPatient();
    onLogout();
  };

  const navItems: { id: PatientTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'appointments', label: 'My Appointments', icon: <CalendarClock className="w-4 h-4" /> },
    { id: 'profile', label: 'Patient Profile', icon: <User className="w-4 h-4" /> },
  ];

  const allSlots = TIME_SLOTS.flatMap((g) => g.slots);

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop & Mobile Sidebar */}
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

      {/* Main Content Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Workspace Header */}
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
                {activeTab === 'overview'
                  ? 'Overview'
                  : activeTab === 'appointments'
                  ? 'My Appointments'
                  : 'Patient Profile'}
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
                  Welcome back, {patient.fullName}
                </h1>
                <p className="text-sm text-slate-600 mt-1">
                  Patient ID{' '}
                  <span className="font-[family-name:var(--font-mono)] text-slate-800">
                    {patient.id}
                  </span>{' '}
                  · Consulting Specialist: {DOCTOR_PROFILE.name} ({DOCTOR_PROFILE.qualification})
                </p>
              </div>

              {/* Populated KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <div className="bg-white rounded-xl border border-slate-200 p-5">
                  <p className="text-xs font-medium text-slate-500">Upcoming Visits</p>
                  <p className="font-[family-name:var(--font-mono)] text-3xl font-semibold text-slate-900 mt-2 tabular-nums">
                    {upcomingVisits.length}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">Confirmed &amp; pending review</p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-5">
                  <p className="text-xs font-medium text-slate-500">Completed Visits</p>
                  <p className="font-[family-name:var(--font-mono)] text-3xl font-semibold text-slate-900 mt-2 tabular-nums">
                    {completedVisits.length}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">Past clinic consultations</p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-5">
                  <p className="text-xs font-medium text-slate-500">Total Bookings</p>
                  <p className="font-[family-name:var(--font-mono)] text-3xl font-semibold text-slate-900 mt-2 tabular-nums">
                    {appointments.length}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">Linked to your email</p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-5">
                  <p className="text-xs font-medium text-slate-500">Patient Details</p>
                  <p className="text-lg font-bold text-slate-900 mt-2">
                    {patient.age} yrs · {patient.gender}
                  </p>
                  <p className="text-xs text-slate-500 mt-1 truncate">
                    Allergies: {patient.allergies || 'None reported'}
                  </p>
                </div>
              </div>

              {/* Next Scheduled Appointment + Patient Summary */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200 p-6">
                  <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
                    <h2 className="text-base font-bold text-slate-900">
                      Recent &amp; Upcoming Appointments
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('appointments')}
                      className="text-xs font-semibold text-teal-800 hover:text-teal-950"
                    >
                      Manage all
                    </button>
                  </div>

                  {appointments.length === 0 ? (
                    <div className="py-10 text-center space-y-3">
                      <p className="text-sm text-slate-600">
                        You have no appointments recorded yet.
                      </p>
                      <button
                        type="button"
                        onClick={() => onNavigate('/appointment')}
                        className="px-4 py-2 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg"
                      >
                        Schedule First Consultation
                      </button>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {appointments.slice(0, 4).map((apt) => (
                        <div
                          key={apt.id}
                          className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="space-y-1">
                            <p className="text-sm font-semibold text-slate-900">
                              {apt.treatmentName}
                            </p>
                            <p className="text-xs text-slate-500">
                              <span className="font-[family-name:var(--font-mono)]">{apt.id}</span>
                              {' · '}
                              {apt.serviceCategory}
                              {' · '}
                              {apt.consultationType}
                            </p>
                            {apt.doctorNotes && (
                              <p className="text-xs text-slate-600 pt-0.5">
                                Clinic note: {apt.doctorNotes}
                              </p>
                            )}
                          </div>
                          <div className="sm:text-right shrink-0">
                            <p className="font-[family-name:var(--font-mono)] text-xs font-medium text-slate-900 tabular-nums">
                              {apt.preferredDate} · {apt.timeSlot}
                            </p>
                            <p className={`text-xs font-semibold mt-1 ${STATUS_STYLES[apt.status]}`}>
                              {apt.status}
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
                      <dd className="text-slate-700 mt-0.5">{patient.phone}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Skin / Drug Allergies</dt>
                      <dd className="text-slate-700 mt-0.5">
                        {patient.allergies || 'None reported'}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            </>
          )}

          {activeTab === 'appointments' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">My Appointments</h1>
                  <p className="text-sm text-slate-600 mt-1">
                    Review booked consultations, reschedule upcoming slots, or cancel visits.
                  </p>
                </div>
              </div>

              {/* Filter Bar */}
              <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  {(['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled'] as const).map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setStatusFilter(st)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                          statusFilter === st
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {st}
                      </button>
                    )
                  )}
                </div>

                <div className="relative w-full md:w-64">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search ID or treatment..."
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-700"
                  />
                </div>
              </div>

              {/* Appointments List */}
              <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-200">
                {filteredAppointments.length === 0 ? (
                  <div className="p-10 text-center space-y-3">
                    <p className="text-sm text-slate-600">
                      No appointments match your current filter.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setStatusFilter('All');
                        setSearchQuery('');
                      }}
                      className="text-sm font-semibold text-teal-800 hover:text-teal-950"
                    >
                      Clear filters
                    </button>
                  </div>
                ) : (
                  filteredAppointments.map((apt) => (
                    <div key={apt.id} className="p-5 sm:p-6 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            <span className="font-[family-name:var(--font-mono)] font-medium text-slate-800">
                              {apt.id}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{apt.serviceCategory}</span>
                            <span aria-hidden="true">·</span>
                            <span className={`font-semibold ${STATUS_STYLES[apt.status]}`}>
                              {apt.status}
                            </span>
                          </div>
                          <h3 className="text-base font-bold text-slate-900">
                            {apt.treatmentName}
                          </h3>
                          <p className="text-xs text-slate-600">
                            {apt.consultationType} with {DOCTOR_PROFILE.name} ({DOCTOR_PROFILE.qualification})
                          </p>
                          {apt.notes && (
                            <p className="text-xs text-slate-500 pt-1">
                              Your notes: {apt.notes}
                            </p>
                          )}
                          {apt.doctorNotes && (
                            <p className="text-xs text-teal-800 pt-0.5">
                              Clinic desk note: {apt.doctorNotes}
                            </p>
                          )}
                        </div>

                        <div className="sm:text-right shrink-0 space-y-2">
                          <p className="font-[family-name:var(--font-mono)] text-sm font-semibold text-slate-900 tabular-nums">
                            {apt.preferredDate}
                          </p>
                          <p className="font-[family-name:var(--font-mono)] text-xs text-slate-600 tabular-nums">
                            {apt.timeSlot}
                          </p>

                          {(apt.status === 'Pending' || apt.status === 'Confirmed') && (
                            <div className="flex sm:justify-end gap-2 pt-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setRescheduleId(apt.id);
                                  setNewDate(apt.preferredDate);
                                  setNewSlot(apt.timeSlot);
                                  setCancelConfirmId(null);
                                }}
                                className="px-3 py-1.5 text-xs font-semibold text-slate-700 border border-slate-300 hover:bg-slate-50 rounded-md"
                              >
                                Reschedule
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setCancelConfirmId(apt.id);
                                  setRescheduleId(null);
                                }}
                                className="px-3 py-1.5 text-xs font-semibold text-red-700 border border-red-200 hover:bg-red-50 rounded-md"
                              >
                                Cancel
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Inline Reschedule Panel */}
                      {rescheduleId === apt.id && (
                        <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-end gap-4">
                          <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1">
                              New Date
                            </label>
                            <input
                              type="date"
                              min={getTodayString()}
                              value={newDate}
                              onChange={(e) => setNewDate(e.target.value)}
                              className="px-3 py-1.5 text-sm rounded-md border border-slate-300 bg-white tabular-nums"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1">
                              New Time Slot
                            </label>
                            <select
                              value={newSlot}
                              onChange={(e) => setNewSlot(e.target.value)}
                              className="px-3 py-1.5 text-sm rounded-md border border-slate-300 bg-white"
                            >
                              {allSlots.map((slot) => (
                                <option key={slot} value={slot}>
                                  {slot}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleConfirmReschedule(apt.id)}
                              className="px-3.5 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-md"
                            >
                              Save New Slot
                            </button>
                            <button
                              type="button"
                              onClick={() => setRescheduleId(null)}
                              className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
                            >
                              Close
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Inline Cancel Confirmation */}
                      {cancelConfirmId === apt.id && (
                        <div className="p-4 rounded-lg bg-red-50 border border-red-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <p className="text-xs font-medium text-red-900">
                            Cancel appointment {apt.id} scheduled for {apt.preferredDate}?
                          </p>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleConfirmCancel(apt.id)}
                              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 rounded-md"
                            >
                              Confirm Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => setCancelConfirmId(null)}
                              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md"
                            >
                              Keep Booking
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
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
                {profileSaved && (
                  <div className="p-3.5 rounded-lg bg-teal-50 border border-teal-200 text-sm text-teal-900 flex items-center gap-2 font-medium">
                    <CheckCircle2 className="w-4 h-4 text-teal-700" />
                    <span>Your patient profile has been updated.</span>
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
                      onChange={(e) => setGender(e.target.value)}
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
                      value={allergies}
                      onChange={(e) => setAllergies(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-teal-700"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="px-6 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors"
                  >
                    Save Profile Changes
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
