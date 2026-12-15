/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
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
  getActivePatient,
  getActiveSession,
  getClinicSettings,
} from './data/storage';
import {
  ClinicSettings,
  PatientAccount,
  PatientSession,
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

export default function App() {
  const [route, setRoute] = useState<RoutePath>(() => resolveCurrentRoute());
  const [clinicSettings, setClinicSettings] = useState<ClinicSettings>(() =>
    getClinicSettings()
  );
  const [session, setSession] = useState<PatientSession | null>(() => getActiveSession());
  const [activePatient, setActivePatient] = useState<PatientAccount | null>(() =>
    getActivePatient()
  );

  // Contextual navigation presets (e.g. clicking a specific service -> Appointment or Services filter)
  const [serviceFilterPreset, setServiceFilterPreset] = useState<ServiceCategory | 'All'>('All');
  const [appointmentCategoryPreset, setAppointmentCategoryPreset] = useState<
    ServiceCategory | undefined
  >(undefined);
  const [appointmentTreatmentPreset, setAppointmentTreatmentPreset] = useState<
    string | undefined
  >(undefined);

  useEffect(() => {
    const syncRoute = () => {
      setRoute(resolveCurrentRoute());
      setSession(getActiveSession());
      setActivePatient(getActivePatient());
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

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
    setSession(getActiveSession());
    setActivePatient(getActivePatient());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAuthSuccess = (patient: PatientAccount) => {
    setActivePatient(patient);
    setSession(getActiveSession());
    navigate('/patient-dashboard');
  };

  const handleLogout = () => {
    setActivePatient(null);
    setSession(null);
    navigate('/');
  };

  // Hidden Admin Dashboard Route (/admin)
  if (route === '/admin') {
    return (
      <AdminDashboardPage
        onNavigate={(target) => navigate(target)}
        onSettingsUpdated={(updated) => setClinicSettings(updated)}
      />
    );
  }

  // Protected Patient Dashboard Route (/patient-dashboard)
  if (route === '/patient-dashboard') {
    if (!activePatient) {
      return (
        <div className="min-h-screen flex flex-col bg-white">
          <Navbar currentRoute="/login" onNavigate={navigate} session={null} />
          <main className="flex-1">
            <AuthPage
              initialMode="login"
              onAuthSuccess={handleAuthSuccess}
              onNavigate={navigate}
            />
          </main>
          <Footer onNavigate={navigate} clinicSettings={clinicSettings} />
        </div>
      );
    }

    return (
      <PatientDashboardPage
        patient={activePatient}
        onPatientUpdated={(updated) => {
          setActivePatient(updated);
          setSession(getActiveSession());
        }}
        onLogout={handleLogout}
        onNavigate={(target) => navigate(target)}
      />
    );
  }

  // Public Clinic Website Shell
  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Navbar currentRoute={route} onNavigate={navigate} session={session} />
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
            presetCategory={appointmentCategoryPreset}
            presetTreatment={appointmentTreatmentPreset}
          />
        )}
        {route === '/contact' && <ContactPage clinicSettings={clinicSettings} />}
        {(route === '/login' || route === '/register') && (
          <AuthPage
            initialMode={route === '/register' ? 'register' : 'login'}
            onAuthSuccess={handleAuthSuccess}
            onNavigate={navigate}
          />
        )}
      </main>
      <Footer onNavigate={navigate} clinicSettings={clinicSettings} />
    </div>
  );
}
