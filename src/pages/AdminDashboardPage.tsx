import React, { useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  CalendarClock,
  CheckCircle2,
  Download,
  Home,
  LayoutDashboard,
  LogIn,
  LogOut,
  Mail,
  Menu,
  RefreshCw,
  Search,
  Settings,
  Shield,
  ShieldAlert,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  checkIsAdminUser,
  deleteAppointmentInFirestore,
  deleteInquiryInFirestore,
  isAuthorizedAdminEmail,
  loadPatientsForAdmin,
  saveClinicSettingsToFirestore,
  sendAdminPasswordReset,
  sendAdminVerificationEmail,
  signInAdminWithEmailPassword,
  signOutFirebase,
  subscribeAppointmentsRealtime,
  subscribeInquiriesRealtime,
  updateAppointmentInFirestore,
  updateInquiryInFirestore,
} from '../data/firestoreService';
import {
  AppointmentRecord,
  AppointmentStatus,
  ClinicSettings,
  ContactInquiry,
  InquiryStatus,
  PatientAccount,
  RoutePath,
} from '../types';
import { BrandMark } from '../components/BrandMark';

interface AdminDashboardPageProps {
  authReady: boolean;
  firebaseUser: User | null;
  clinicSettings: ClinicSettings;
  onNavigate: (route: RoutePath) => void;
  onSettingsUpdated: (settings: ClinicSettings) => void;
}

type AdminTab = 'overview' | 'appointments' | 'inquiries' | 'patients' | 'settings';

const STATUS_TEXT_COLOR: Record<AppointmentStatus, string> = {
  Pending: 'text-amber-700',
  Confirmed: 'text-emerald-700',
  Completed: 'text-slate-600',
  Cancelled: 'text-red-700',
};

const INQUIRY_TEXT_COLOR: Record<InquiryStatus, string> = {
  New: 'text-amber-700',
  Reviewed: 'text-teal-800',
  Replied: 'text-emerald-700',
};

export function AdminDashboardPage({
  authReady,
  firebaseUser,
  clinicSettings,
  onNavigate,
  onSettingsUpdated,
}: AdminDashboardPageProps) {
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [resetNotice, setResetNotice] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const [verificationSent, setVerificationSent] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState('');
  const [checkingVerify, setCheckingVerify] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);
  const [patients, setPatients] = useState<PatientAccount[]>([]);
  const [loadingPatients, setLoadingPatients] = useState(false);
  const [realtimeError, setRealtimeError] = useState('');

  const [settingsForm, setSettingsForm] = useState<ClinicSettings>(clinicSettings);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSaved, setSettingsSaved] = useState(false);

  // Filters
  const [aptStatusFilter, setAptStatusFilter] = useState<AppointmentStatus | 'All'>('All');
  const [aptSearch, setAptSearch] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  const [inqFilter, setInqFilter] = useState<InquiryStatus | 'All'>('All');
  const [editingInqId, setEditingInqId] = useState<string | null>(null);
  const [inqNoteDraft, setInqNoteDraft] = useState('');

  const isAdmin = checkIsAdminUser(firebaseUser);
  const isUnverifiedAdminEmail = Boolean(
    firebaseUser && !firebaseUser.emailVerified && isAuthorizedAdminEmail(firebaseUser)
  );

  useEffect(() => {
    setSettingsForm(clinicSettings);
  }, [clinicSettings]);

  // Live Firestore subscriptions strictly gated on authReady && isAdmin
  useEffect(() => {
    if (!authReady || !firebaseUser || !isAdmin) return;
    setRealtimeError('');

    const unsubAppointments = subscribeAppointmentsRealtime(
      (list) => setAppointments(list),
      () => setRealtimeError('Unable to stream appointments in real time.')
    );

    const unsubInquiries = subscribeInquiriesRealtime(
      (list) => setInquiries(list),
      () => setRealtimeError('Unable to stream inquiries in real time.')
    );

    setLoadingPatients(true);
    loadPatientsForAdmin()
      .then((list) => setPatients(list))
      .catch(() => setPatients([]))
      .finally(() => setLoadingPatients(false));

    return () => {
      unsubAppointments();
      unsubInquiries();
    };
  }, [authReady, firebaseUser, isAdmin]);

  const handleAdminEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (signingIn) return;
    setAuthError('');

    if (!emailInput.trim() || !passwordInput) {
      setAuthError('Enter both your admin email address and password.');
      return;
    }

    setSigningIn(true);
    try {
      const user = await signInAdminWithEmailPassword(emailInput, passwordInput);
      setPasswordInput('');
      if (!isAuthorizedAdminEmail(user)) {
        await signOutFirebase();
        setAuthError('This account is not authorized to access the clinic admin panel.');
      }
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found'
      ) {
        setAuthError('Incorrect email or password.');
      } else if (code === 'auth/too-many-requests') {
        setAuthError('Too many failed attempts. Please wait a moment and try again.');
      } else if (code === 'auth/operation-not-allowed') {
        setAuthError(
          'Email/Password sign-in is not enabled yet in Firebase Console → Authentication → Sign-in method.'
        );
      } else {
        setAuthError('Unable to sign in. Please verify your credentials and try again.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleForgotPassword = async () => {
    setAuthError('');
    setResetNotice('');
    if (!emailInput.trim()) {
      setAuthError('Enter your admin email address first to receive a password reset link.');
      return;
    }
    try {
      await sendAdminPasswordReset(emailInput);
      setResetNotice('If that account exists in Firebase Auth, a password reset link has been sent.');
    } catch {
      setAuthError('Could not send password reset email. Check that Email/Password auth is enabled.');
    }
  };

  const handleSendVerification = async () => {
    if (!firebaseUser) return;
    setVerificationStatus('');
    try {
      await sendAdminVerificationEmail(firebaseUser);
      setVerificationSent(true);
      setVerificationStatus('Verification link sent to your email inbox.');
    } catch {
      setVerificationStatus('Could not send verification email right now. Please try again shortly.');
    }
  };

  const handleRefreshVerification = async () => {
    if (!firebaseUser || checkingVerify) return;
    setCheckingVerify(true);
    setVerificationStatus('');
    try {
      await firebaseUser.reload();
      await firebaseUser.getIdToken(true);
      if (firebaseUser.emailVerified) {
        window.location.reload();
      } else {
        setVerificationStatus('Email is still unverified. Please click the link in your inbox first.');
      }
    } catch {
      setVerificationStatus('Unable to refresh status. Please sign out and sign back in.');
    } finally {
      setCheckingVerify(false);
    }
  };

  const handleSignOut = async () => {
    await signOutFirebase();
    setAppointments([]);
    setInquiries([]);
    setPatients([]);
  };

  const stats = useMemo(() => {
    const pending = appointments.filter((a) => a.status === 'Pending').length;
    const confirmed = appointments.filter((a) => a.status === 'Confirmed').length;
    const openInquiries = inquiries.filter((i) => i.status === 'New').length;
    return {
      totalAppointments: appointments.length,
      pending,
      confirmed,
      openInquiries,
    };
  }, [appointments, inquiries]);

  const filteredAppointments = useMemo(() => {
    const q = aptSearch.trim().toLowerCase();
    return appointments.filter((apt) => {
      const matchStatus = aptStatusFilter === 'All' || apt.status === aptStatusFilter;
      const matchQuery =
        !q ||
        apt.bookingRef.toLowerCase().includes(q) ||
        apt.patientName.toLowerCase().includes(q) ||
        apt.serviceCategory.toLowerCase().includes(q) ||
        apt.treatmentName.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [appointments, aptStatusFilter, aptSearch]);

  const filteredInquiries = useMemo(() => {
    return inquiries.filter((inq) => inqFilter === 'All' || inq.status === inqFilter);
  }, [inquiries, inqFilter]);

  const handleStatusUpdate = async (id: string, status: AppointmentStatus) => {
    await updateAppointmentInFirestore(id, { status });
  };

  const handleSaveDoctorNote = async (apt: AppointmentRecord) => {
    await updateAppointmentInFirestore(apt.id, { doctorNotes: noteDraft.trim() });
    setEditingNoteId(null);
    setNoteDraft('');
  };

  const handleDeleteAppointment = async (id: string) => {
    await deleteAppointmentInFirestore(id);
  };

  const handleInquiryUpdate = async (id: string, status: InquiryStatus) => {
    await updateInquiryInFirestore(id, { status });
  };

  const handleSaveInquiryNote = async (inq: ContactInquiry) => {
    await updateInquiryInFirestore(inq.id, {
      status: inq.status === 'New' ? 'Reviewed' : inq.status,
      adminNote: inqNoteDraft.trim(),
    });
    setEditingInqId(null);
    setInqNoteDraft('');
  };

  const handleDeleteInquiry = async (id: string) => {
    await deleteInquiryInFirestore(id);
  };

  const handleExportCSV = () => {
    const header = [
      'Booking ID',
      'Patient Name',
      'Age',
      'Gender',
      'Email',
      'Phone',
      'Department',
      'Treatment',
      'Date',
      'Time Slot',
      'Status',
    ];
    const rows = filteredAppointments.map((a) => [
      a.bookingRef,
      `"${a.patientName.replace(/"/g, '""')}"`,
      String(a.age),
      a.gender,
      a.email,
      `"${a.phone.replace(/"/g, '""')}"`,
      a.serviceCategory,
      `"${a.treatmentName.replace(/"/g, '""')}"`,
      a.preferredDate,
      a.timeSlot,
      a.status,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `arya-clinic-appointments-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingSettings) return;
    setSavingSettings(true);
    try {
      const updated = await saveClinicSettingsToFirestore(settingsForm);
      onSettingsUpdated(updated);
      setSettingsSaved(true);
      setTimeout(() => setSettingsSaved(false), 3000);
    } finally {
      setSavingSettings(false);
    }
  };

  // Loading state while verifying Firebase Auth session
  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 p-8 text-center space-y-3">
          <Shield className="w-8 h-8 text-teal-700 mx-auto" />
          <p className="text-sm font-semibold text-slate-900">
            Verifying clinic administrator session...
          </p>
        </div>
      </div>
    );
  }

  // Firebase Email & Password Sign-In Gate (no sign-up allowed)
  if (!firebaseUser) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 p-7 sm:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-teal-50 text-teal-800 flex items-center justify-center shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">Clinic Admin Sign In</h1>
              <p className="text-xs text-slate-500">Arya Skin, Cosmetic and Laser Clinic</p>
            </div>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">
            Sign in with your authorized administrator email and password to manage clinic
            appointments, patient inquiries, and clinic settings.
          </p>

          {authError && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-800"
            >
              {authError}
            </div>
          )}

          {resetNotice && (
            <div className="p-3 rounded-lg bg-teal-50 border border-teal-200 text-xs font-medium text-teal-900">
              {resetNotice}
            </div>
          )}

          <form onSubmit={handleAdminEmailLogin} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="Enter administrator email"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="admin-password"
                  className="block text-sm font-medium text-slate-700"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => void handleForgotPassword()}
                  className="text-xs font-medium text-teal-800 hover:text-teal-950"
                >
                  Forgot password?
                </button>
              </div>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Enter administrator password"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
              />
            </div>

            <button
              type="submit"
              disabled={signingIn}
              className="w-full py-3 px-4 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-60 rounded-lg transition-colors inline-flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              <span>{signingIn ? 'Signing in...' : 'Sign In to Admin Panel'}</span>
            </button>
          </form>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="font-medium text-slate-600 hover:text-slate-900"
            >
              Return to Public Website
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Email verification required for newly created Email/Password admin account
  if (isUnverifiedAdminEmail) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 p-7 sm:p-8 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">Verify Admin Email</h1>
              <p className="text-xs text-slate-500">{firebaseUser.email}</p>
            </div>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">
            For security, Firestore rules require a verified email before granting read or write
            access to patient bookings. Send a verification email and click the link in your inbox,
            then refresh below.
          </p>

          {verificationStatus && (
            <div className="p-3 rounded-lg bg-teal-50 border border-teal-200 text-xs font-medium text-teal-900">
              {verificationStatus}
            </div>
          )}

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => void handleSendVerification()}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors"
            >
              {verificationSent ? 'Resend Verification Email' : 'Send Verification Email'}
            </button>
            <button
              type="button"
              disabled={checkingVerify}
              onClick={() => void handleRefreshVerification()}
              className="w-full py-2.5 px-4 text-sm font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors inline-flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              <span>{checkingVerify ? 'Checking...' : "I've Verified — Continue"}</span>
            </button>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="font-medium text-slate-600 hover:text-slate-900"
            >
              Sign Out
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="font-medium text-slate-600 hover:text-slate-900"
            >
              Public Website
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Signed in as non-admin account
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 p-7 sm:p-8 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-red-50 text-red-700 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">Access Restricted</h1>
              <p className="text-xs text-slate-500">Administrator authorization required</p>
            </div>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">
            This account ({firebaseUser.email}) does not have administrator permissions for Arya
            Skin, Cosmetic and Laser Clinic.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="flex-1 py-2.5 px-4 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors"
            >
              Sign Out
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="flex-1 py-2.5 px-4 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors"
            >
              Public Website
            </button>
          </div>
        </div>
      </div>
    );
  }

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      id: 'appointments',
      label: 'Appointments',
      icon: <CalendarClock className="w-4 h-4" />,
      count: stats.pending,
    },
    {
      id: 'inquiries',
      label: 'Inquiries',
      icon: <Mail className="w-4 h-4" />,
      count: stats.openInquiries,
    },
    { id: 'patients', label: 'Patients', icon: <Users className="w-4 h-4" /> },
    { id: 'settings', label: 'Clinic Settings', icon: <Settings className="w-4 h-4" /> },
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

      {/* Admin Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-slate-950 text-slate-200 flex flex-col transition-transform lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 border-b border-slate-800 flex items-center justify-between">
          <div className="inline-flex items-center gap-2.5 text-sm font-bold text-white whitespace-nowrap">
            <BrandMark className="w-9 h-9" onDark />
            <span className="font-[family-name:var(--font-display)]">Clinic Admin</span>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden p-1.5 text-slate-400 hover:text-white rounded"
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
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                activeTab === item.id
                  ? 'bg-teal-700 text-white'
                  : 'text-slate-300 hover:bg-slate-900 hover:text-white'
              }`}
            >
              <span className="inline-flex items-center gap-3">
                {item.icon}
                <span>{item.label}</span>
              </span>
              {item.count !== undefined && item.count > 0 && (
                <span className="font-[family-name:var(--font-mono)] text-xs tabular-nums opacity-90">
                  {item.count}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-2">
          <p className="px-2 text-xs text-slate-400 truncate">{firebaseUser.email}</p>
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-900 hover:text-white"
          >
            <Home className="w-4 h-4" />
            <span>Public Website</span>
          </button>
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-900 hover:text-white"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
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
              Admin Console /{' '}
              <span className="font-semibold text-slate-900 capitalize">{activeTab}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download CSV</span>
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto space-y-8">
          {realtimeError && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800 font-medium"
            >
              {realtimeError}
            </div>
          )}

          {activeTab === 'overview' && (
            <>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">
                  Clinic Administration Overview
                </h1>
                <p className="text-sm text-slate-600 mt-1">
                  {settingsForm.clinicName} · {settingsForm.doctorName} ({settingsForm.qualification})
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <div className="bg-white rounded-xl border border-slate-200 p-5">
                  <p className="text-xs font-medium text-slate-500">Total Appointments</p>
                  <p className="font-[family-name:var(--font-mono)] text-3xl font-semibold text-slate-900 mt-2 tabular-nums">
                    {stats.totalAppointments}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">Synced live via Firestore</p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-5">
                  <p className="text-xs font-medium text-slate-500">Pending Review</p>
                  <p className="font-[family-name:var(--font-mono)] text-3xl font-semibold text-amber-700 mt-2 tabular-nums">
                    {stats.pending}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">Awaiting confirmation</p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-5">
                  <p className="text-xs font-medium text-slate-500">Confirmed Visits</p>
                  <p className="font-[family-name:var(--font-mono)] text-3xl font-semibold text-emerald-700 mt-2 tabular-nums">
                    {stats.confirmed}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">Scheduled OPD queue</p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-5">
                  <p className="text-xs font-medium text-slate-500">Unread Inquiries</p>
                  <p className="font-[family-name:var(--font-mono)] text-3xl font-semibold text-slate-900 mt-2 tabular-nums">
                    {stats.openInquiries}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Out of {inquiries.length} total messages
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6">
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <h2 className="text-base font-bold text-slate-900">Latest Appointments</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('appointments')}
                      className="text-xs font-semibold text-teal-800 hover:text-teal-950"
                    >
                      Manage all
                    </button>
                  </div>
                  {appointments.length === 0 ? (
                    <p className="py-8 text-sm text-slate-500 text-center">
                      No appointments recorded yet. New visitor bookings appear here automatically.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {appointments.slice(0, 5).map((apt) => (
                        <div
                          key={apt.id}
                          className="py-3.5 flex items-center justify-between gap-4 text-sm"
                        >
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 truncate">
                              {apt.patientName}
                            </p>
                            <p className="text-xs text-slate-500 truncate">
                              {apt.serviceCategory} · {apt.treatmentName}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="font-[family-name:var(--font-mono)] text-xs text-slate-800 tabular-nums">
                              {apt.preferredDate} · {apt.timeSlot}
                            </p>
                            <p className={`text-xs font-semibold ${STATUS_TEXT_COLOR[apt.status]}`}>
                              {apt.status}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6">
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <h2 className="text-base font-bold text-slate-900">Recent Inquiries</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('inquiries')}
                      className="text-xs font-semibold text-teal-800 hover:text-teal-950"
                    >
                      View all
                    </button>
                  </div>
                  {inquiries.length === 0 ? (
                    <p className="py-8 text-sm text-slate-500 text-center">
                      No contact inquiries submitted yet.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {inquiries.slice(0, 4).map((inq) => (
                        <div key={inq.id} className="py-3.5 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-slate-900 truncate">
                              {inq.fullName}
                            </p>
                            <span
                              className={`text-xs font-semibold ${INQUIRY_TEXT_COLOR[inq.status]}`}
                            >
                              {inq.status}
                            </span>
                          </div>
                          <p className="text-xs font-medium text-slate-700 truncate">
                            {inq.subject}
                          </p>
                          <p className="text-xs text-slate-500 line-clamp-2">{inq.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {activeTab === 'appointments' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Appointments Manager</h1>
                <p className="text-sm text-slate-600 mt-1">
                  Real-time bookings across all devices. Confirm, update, or remove entries.
                </p>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  {(['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled'] as const).map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setAptStatusFilter(st)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                          aptStatusFilter === st
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {st}
                      </button>
                    )
                  )}
                </div>

                <div className="relative w-full md:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={aptSearch}
                    onChange={(e) => setAptSearch(e.target.value)}
                    placeholder="Search patient, ID, specialty..."
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-700"
                  />
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-200">
                {filteredAppointments.length === 0 ? (
                  <div className="p-10 text-center text-sm text-slate-600">
                    No appointments match your filter.
                  </div>
                ) : (
                  filteredAppointments.map((apt) => (
                    <div key={apt.id} className="p-5 sm:p-6 space-y-4">
                      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            <span className="font-[family-name:var(--font-mono)] font-medium text-slate-800">
                              {apt.bookingRef}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className={`font-semibold ${STATUS_TEXT_COLOR[apt.status]}`}>
                              {apt.status}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-[family-name:var(--font-mono)] tabular-nums">
                              {apt.preferredDate} at {apt.timeSlot}
                            </span>
                          </div>
                          <h3 className="text-base font-bold text-slate-900">
                            {apt.patientName}{' '}
                            <span className="text-xs font-normal text-slate-500">
                              ({apt.age} yrs, {apt.gender})
                            </span>
                          </h3>
                          <p className="text-sm text-slate-700">
                            {apt.serviceCategory} · {apt.treatmentName} ({apt.consultationType})
                          </p>
                          <p className="text-xs text-slate-500">
                            Email: {apt.email} · Contact: {apt.phone}
                          </p>
                          {apt.notes && (
                            <p className="text-xs text-slate-600 pt-1">
                              Patient note: {apt.notes}
                            </p>
                          )}
                          {apt.doctorNotes && (
                            <p className="text-xs text-teal-800">
                              Clinic note: {apt.doctorNotes}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {apt.status !== 'Confirmed' && apt.status !== 'Completed' && (
                            <button
                              type="button"
                              onClick={() => void handleStatusUpdate(apt.id, 'Confirmed')}
                              className="px-3 py-1.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-md"
                            >
                              Confirm
                            </button>
                          )}
                          {apt.status !== 'Completed' && (
                            <button
                              type="button"
                              onClick={() => void handleStatusUpdate(apt.id, 'Completed')}
                              className="px-3 py-1.5 text-xs font-semibold text-slate-700 border border-slate-300 hover:bg-slate-50 rounded-md"
                            >
                              Mark Completed
                            </button>
                          )}
                          {apt.status !== 'Cancelled' && (
                            <button
                              type="button"
                              onClick={() => void handleStatusUpdate(apt.id, 'Cancelled')}
                              className="px-3 py-1.5 text-xs font-semibold text-red-700 border border-red-200 hover:bg-red-50 rounded-md"
                            >
                              Cancel
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setEditingNoteId(apt.id);
                              setNoteDraft(apt.doctorNotes || '');
                            }}
                            className="px-3 py-1.5 text-xs font-medium text-slate-600 border border-slate-200 hover:bg-slate-50 rounded-md"
                          >
                            Add Note
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteAppointment(apt.id)}
                            aria-label={`Delete appointment ${apt.bookingRef}`}
                            className="p-1.5 text-slate-400 hover:text-red-700 rounded-md"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {editingNoteId === apt.id && (
                        <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex flex-col sm:flex-row gap-3">
                          <input
                            type="text"
                            maxLength={1000}
                            value={noteDraft}
                            onChange={(e) => setNoteDraft(e.target.value)}
                            placeholder="Add clinical or reception desk note..."
                            className="flex-1 px-3 py-2 text-sm rounded-md border border-slate-300 bg-white"
                          />
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => void handleSaveDoctorNote(apt)}
                              className="px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-md"
                            >
                              Save Note
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingNoteId(null)}
                              className="px-3 py-2 text-xs font-medium text-slate-600"
                            >
                              Cancel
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

          {activeTab === 'inquiries' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Contact Inquiries</h1>
                <p className="text-sm text-slate-600 mt-1">
                  Real-time messages submitted through the Contact page.
                </p>
              </div>

              <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg w-fit">
                {(['All', 'New', 'Reviewed', 'Replied'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setInqFilter(st)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                      inqFilter === st
                        ? 'bg-teal-700 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-200">
                {filteredInquiries.length === 0 ? (
                  <div className="p-10 text-center text-sm text-slate-600">
                    No inquiries found under this filter.
                  </div>
                ) : (
                  filteredInquiries.map((inq) => (
                    <div key={inq.id} className="p-5 sm:p-6 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            <span className="font-[family-name:var(--font-mono)] text-slate-800">
                              {inq.inquiryRef}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className={`font-semibold ${INQUIRY_TEXT_COLOR[inq.status]}`}>
                              {inq.status}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{new Date(inq.createdAt).toLocaleDateString()}</span>
                          </div>
                          <h3 className="text-base font-bold text-slate-900">{inq.subject}</h3>
                          <p className="text-xs text-slate-500">
                            From {inq.fullName} ({inq.email} · {inq.phone})
                          </p>
                          <p className="text-sm text-slate-700 pt-1 leading-relaxed">
                            {inq.message}
                          </p>
                          {inq.adminNote && (
                            <p className="text-xs text-teal-800 pt-1">
                              Internal desk note: {inq.adminNote}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {inq.status === 'New' && (
                            <button
                              type="button"
                              onClick={() => void handleInquiryUpdate(inq.id, 'Reviewed')}
                              className="px-3 py-1.5 text-xs font-semibold text-slate-700 border border-slate-300 hover:bg-slate-50 rounded-md"
                            >
                              Mark Reviewed
                            </button>
                          )}
                          {inq.status !== 'Replied' && (
                            <button
                              type="button"
                              onClick={() => void handleInquiryUpdate(inq.id, 'Replied')}
                              className="px-3 py-1.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-md"
                            >
                              Mark Replied
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setEditingInqId(inq.id);
                              setInqNoteDraft(inq.adminNote || '');
                            }}
                            className="px-3 py-1.5 text-xs font-medium text-slate-600 border border-slate-200 hover:bg-slate-50 rounded-md"
                          >
                            Note
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteInquiry(inq.id)}
                            aria-label={`Delete inquiry ${inq.inquiryRef}`}
                            className="p-1.5 text-slate-400 hover:text-red-700 rounded-md"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {editingInqId === inq.id && (
                        <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex flex-col sm:flex-row gap-3">
                          <input
                            type="text"
                            maxLength={1000}
                            value={inqNoteDraft}
                            onChange={(e) => setInqNoteDraft(e.target.value)}
                            placeholder="Record follow-up or reply note..."
                            className="flex-1 px-3 py-2 text-sm rounded-md border border-slate-300 bg-white"
                          />
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => void handleSaveInquiryNote(inq)}
                              className="px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-md"
                            >
                              Save Note
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingInqId(null)}
                              className="px-3 py-2 text-xs font-medium text-slate-600"
                            >
                              Cancel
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

          {activeTab === 'patients' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Registered Patients</h1>
                <p className="text-sm text-slate-600 mt-1">
                  Patient portal profiles stored securely in Firestore.
                </p>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
                {loadingPatients ? (
                  <p className="p-8 text-sm text-slate-500 text-center">Loading patient profiles...</p>
                ) : patients.length === 0 ? (
                  <p className="p-8 text-sm text-slate-500 text-center">
                    No registered patient profiles yet.
                  </p>
                ) : (
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                      <tr>
                        <th className="py-3 px-5">Name</th>
                        <th className="py-3 px-5">Email &amp; Contact</th>
                        <th className="py-3 px-5">Age / Gender</th>
                        <th className="py-3 px-5">Allergies</th>
                        <th className="py-3 px-5 text-right">Bookings</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {patients.map((pat) => {
                        const bookingCount = appointments.filter(
                          (a) =>
                            a.patientUid === pat.uid ||
                            a.email.toLowerCase() === pat.email.toLowerCase()
                        ).length;
                        return (
                          <tr key={pat.uid} className="hover:bg-slate-50/70">
                            <td className="py-3.5 px-5 font-semibold text-slate-900">
                              {pat.fullName}
                            </td>
                            <td className="py-3.5 px-5 text-xs text-slate-600">
                              <div>{pat.email}</div>
                              <div className="text-slate-400">{pat.phone || 'Not provided'}</div>
                            </td>
                            <td className="py-3.5 px-5 text-slate-700 tabular-nums">
                              {pat.age} · {pat.gender}
                            </td>
                            <td className="py-3.5 px-5 text-xs text-slate-600">
                              {pat.allergies || 'None reported'}
                            </td>
                            <td className="py-3.5 px-5 text-right font-[family-name:var(--font-mono)] font-medium text-slate-900 tabular-nums">
                              {bookingCount}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="max-w-3xl space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Clinic Details &amp; Settings</h1>
                <p className="text-sm text-slate-600 mt-1">
                  Update official clinic address, reception telephone, email, OPD schedule, and map
                  coordinates in Firestore. Changes sync across all visitors immediately.
                </p>
              </div>

              <form
                onSubmit={handleSaveSettings}
                className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-5"
              >
                {settingsSaved && (
                  <div className="p-3.5 rounded-lg bg-teal-50 border border-teal-200 text-sm text-teal-900 flex items-center gap-2 font-medium">
                    <CheckCircle2 className="w-4 h-4 text-teal-700" />
                    <span>Clinic settings saved to Firestore.</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      Clinic Wing / Branch Label
                    </label>
                    <input
                      type="text"
                      maxLength={120}
                      value={settingsForm.locationLabel}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, locationLabel: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-teal-700"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      Official Clinic Address
                    </label>
                    <textarea
                      rows={2}
                      maxLength={300}
                      value={settingsForm.addressLine}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, addressLine: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-teal-700"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      Reception Phone / Contact Label
                    </label>
                    <input
                      type="text"
                      maxLength={200}
                      value={settingsForm.receptionContact}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, receptionContact: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-teal-700"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      Official Clinic Email
                    </label>
                    <input
                      type="text"
                      maxLength={150}
                      value={settingsForm.clinicEmail}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, clinicEmail: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-teal-700"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      Morning OPD Hours
                    </label>
                    <input
                      type="text"
                      maxLength={120}
                      value={settingsForm.opdMorningHours}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, opdMorningHours: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-teal-700"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      Evening OPD Hours
                    </label>
                    <input
                      type="text"
                      maxLength={120}
                      value={settingsForm.opdEveningHours}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, opdEveningHours: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:border-teal-700"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      Map Latitude
                    </label>
                    <input
                      type="number"
                      step="0.0001"
                      value={settingsForm.mapLat}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          mapLat: Number(e.target.value) || 19.076,
                        })
                      }
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 text-slate-900 tabular-nums focus:outline-none focus:border-teal-700"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                      Map Longitude
                    </label>
                    <input
                      type="number"
                      step="0.0001"
                      value={settingsForm.mapLng}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          mapLng: Number(e.target.value) || 72.8777,
                        })
                      }
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 text-slate-900 tabular-nums focus:outline-none focus:border-teal-700"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={savingSettings}
                    className="px-6 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-60 rounded-lg transition-colors"
                  >
                    {savingSettings ? 'Saving...' : 'Save Clinic Settings'}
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
