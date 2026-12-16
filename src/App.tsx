/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { AboutDoctorPage } from './pages/AboutDoctorPage';
import { ServicesPage } from './pages/ServicesPage';
import { AppointmentPage } from './pages/AppointmentPage';
import { ContactPage } from './pages/ContactPage';
import { AuthPage } from './pages/AuthPage';
import { PatientDashboardPage } from './pages/PatientDashboardPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import {
  DEFAULT_CLINIC_SETTINGS,
  getClinicSettingsFromFirestore,
  getOrCreatePatientProfile,
} from './data/firestoreService';
import {
  AppointmentRecord,
  ClinicSettings,
  PatientAccount,
  RoutePath,
  ServiceCategory,
} from './types';

const VALID_ROUTES: RoutePath[] = [
  '/',
  '/about',
  '/services',
  '/appointment',
  '/contact',
  '/login',
  '/register',
  '/patient-dashboard',
  '/admin',
];

function resolveCurrentRoute(): RoutePath {
  const hash = window.location.hash.replace(/^#/, '');
  if (hash && VALID_ROUTES.includes(hash as RoutePath)) {
    return hash as RoutePath;
  }
  const cleanPath = window.location.pathname.replace(/\/+$/, '') || '/';
  if (VALID_ROUTES.includes(cleanPath as RoutePath)) {
    return cleanPath as RoutePath;
  }
  return '/';
}

function ClinicAppContent() {
  const [route, setRoute] = useState<RoutePath>(() => resolveCurrentRoute());
  const [clinicSettings, setClinicSettings] = useState<ClinicSettings>(
    DEFAULT_CLINIC_SETTINGS
  );
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [activePatient, setActivePatient] = useState<PatientAccount | null>(null);
  const [patientLoading, setPatientLoading] = useState(false);
  const [patientError, setPatientError] = useState('');
  const [sessionBookings, setSessionBookings] = useState<AppointmentRecord[]>([]);

  const [serviceFilterPreset, setServiceFilterPreset] = useState<ServiceCategory | 'All'>('All');
  const [appointmentCategoryPreset, setAppointmentCategoryPreset] = useState<
    ServiceCategory | undefined
  >(undefined);
  const [appointmentTreatmentPreset, setAppointmentTreatmentPreset] = useState<
    string | undefined
  >(undefined);

  // Load clinic operational settings from Firestore on boot
  useEffect(() => {
    getClinicSettingsFromFirestore()
      .then((settings) => setClinicSettings(settings))
      .catch(() => setClinicSettings(DEFAULT_CLINIC_SETTINGS));
  }, []);

  // Auth readiness gate with onAuthStateChanged
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      setPatientError('');

      if (user && user.emailVerified) {
        setPatientLoading(true);
        getOrCreatePatientProfile(user)
          .then((profile) => setActivePatient(profile))
          .catch((err: unknown) => {
            console.error('Failed to load patient profile:', err);
            setActivePatient(null);
            setPatientError(
              err instanceof Error ? err.message : 'Unable to load your patient profile.'
            );
          })
          .finally(() => setPatientLoading(false));
      } else {
        setActivePatient(null);
        setPatientLoading(false);
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const syncRoute = () => {
      setRoute(resolveCurrentRoute());
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  useEffect(() => {
    if ((route === '/login' || route === '/register') && firebaseUser && activePatient) {
      window.history.replaceState({}, '', '/patient-dashboard');
      setRoute('/patient-dashboard');
    }
  }, [route, firebaseUser, activePatient]);

  const navigate = (
    target: RoutePath,
    presetCategory?: ServiceCategory,
    presetTreatment?: string
  ) => {
    if (target === '/services') {
      setServiceFilterPreset(presetCategory || 'All');
    }
    if (target === '/appointment') {
      setAppointmentCategoryPreset(presetCategory);
      setAppointmentTreatmentPreset(presetTreatment);
    }

    if (window.location.pathname !== target) {
      window.history.pushState({}, '', target);
    }
    setRoute(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBookingCreated = (record: AppointmentRecord) => {
    setSessionBookings((prev) => [record, ...prev]);
  };

  // Hidden Admin Dashboard Route (/admin)
  if (route === '/admin') {
    return (
      <AdminDashboardPage
        authReady={authReady}
        firebaseUser={firebaseUser}
        clinicSettings={clinicSettings}
        onNavigate={(target) => navigate(target)}
        onSettingsUpdated={(updated) => setClinicSettings(updated)}
      />
    );
  }

  // Protected Patient Dashboard Route (/patient-dashboard)
  if (route === '/patient-dashboard') {
    if (!authReady || (firebaseUser && patientLoading)) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
          <p className="text-sm text-slate-600">Loading patient portal...</p>
        </div>
      );
    }

    if (firebaseUser && !activePatient) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
          <div className="max-w-md w-full bg-white rounded-xl border border-slate-200 p-6 space-y-4">
            <h1 className="text-lg font-bold text-slate-900">Unable to open Patient Portal</h1>
            <p className="text-sm text-red-700 break-words">
              {!firebaseUser.emailVerified
                ? 'Your account email is not verified. Please sign in with a verified Google account.'
                : patientError || 'Unable to load your patient record from Firestore.'}
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => auth.signOut()}
                className="px-4 py-2 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg"
              >
                Sign Out
              </button>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="px-4 py-2 text-sm font-semibold text-slate-700 border border-slate-300 rounded-lg"
              >
                Clinic Website
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (!firebaseUser || !activePatient) {
      return (
        <div className="min-h-screen flex flex-col bg-white">
          <Navbar
            currentRoute="/login"
            onNavigate={navigate}
            isPatientSignedIn={false}
          />
          <main className="flex-1">
            <AuthPage
              onAuthComplete={() => navigate('/patient-dashboard')}
              onNavigate={navigate}
            />
          </main>
          <Footer onNavigate={navigate} clinicSettings={clinicSettings} />
        </div>
      );
    }

    return (
      <PatientDashboardPage
        authReady={authReady}
        patient={activePatient}
        clinicSettings={clinicSettings}
        sessionBookings={sessionBookings}
        onPatientUpdated={(updated) => setActivePatient(updated)}
        onLogout={() => {
          setActivePatient(null);
          navigate('/');
        }}
        onNavigate={(target) => navigate(target)}
      />
    );
  }

  // Public Clinic Website Shell
  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Navbar
        currentRoute={route}
        onNavigate={navigate}
        isPatientSignedIn={Boolean(firebaseUser && activePatient)}
      />
      <main className="flex-1">
        {route === '/' && (
          <HomePage onNavigate={navigate} clinicSettings={clinicSettings} />
        )}
        {route === '/about' && (
          <AboutDoctorPage onNavigate={navigate} clinicSettings={clinicSettings} />
        )}
        {route === '/services' && (
          <ServicesPage
            onNavigate={navigate}
            initialCategory={serviceFilterPreset}
          />
        )}
        {route === '/appointment' && (
          <AppointmentPage
            onNavigate={navigate}
            clinicSettings={clinicSettings}
            activePatient={activePatient}
            onBookingCreated={handleBookingCreated}
            presetCategory={appointmentCategoryPreset}
            presetTreatment={appointmentTreatmentPreset}
          />
        )}
        {route === '/contact' && <ContactPage clinicSettings={clinicSettings} />}
        {(route === '/login' || route === '/register') && (
          <AuthPage
            onAuthComplete={() => navigate('/patient-dashboard')}
            onNavigate={navigate}
          />
        )}
      </main>
      <Footer onNavigate={navigate} clinicSettings={clinicSettings} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ClinicAppContent />
    </ErrorBoundary>
  );
}
