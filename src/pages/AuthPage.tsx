import React, { useState } from 'react';
import { Calendar, LogIn, ShieldCheck } from 'lucide-react';
import { signInWithGooglePopup } from '../data/firestoreService';
import { RoutePath } from '../types';

interface AuthPageProps {
  onAuthComplete: () => void;
  onNavigate: (route: RoutePath) => void;
}

export function AuthPage({ onAuthComplete, onNavigate }: AuthPageProps) {
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleSignIn = async () => {
    if (signingIn) return;
    setError('');
    setSigningIn(true);
    try {
      await signInWithGooglePopup();
      onAuthComplete();
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('popup-closed-by-user')) {
        setError('Sign-in window was closed before completing authentication.');
      } else {
        setError('Unable to sign in with Google right now. Please try again.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-4rem)] py-12 lg:py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Context Column */}
          <div className="lg:col-span-5 space-y-5 lg:pt-4">
            <p className="text-sm font-medium text-teal-800">Patient Portal</p>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 leading-tight">
              Your private clinic profile with Dr. Suresh Pachare
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Sign in securely with Google to maintain your patient contact details, blood group,
              and skin or medication allergies for faster clinic consultations.
            </p>

            <div className="pt-4 border-t border-slate-200 space-y-3 text-sm text-slate-600">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                <span>Private profile stored securely under your verified Google account</span>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                <span>
                  Appointments can also be booked directly without creating an account
                </span>
              </div>
            </div>
          </div>

          {/* Right Sign-In Card */}
          <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6 sm:p-10 space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Sign in to Patient Portal</h2>
              <p className="text-sm text-slate-600 mt-1">
                Use your Google account to access or register your patient profile.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800 font-medium"
              >
                {error}
              </div>
            )}

            <button
              type="button"
              disabled={signingIn}
              onClick={handleGoogleSignIn}
              className="w-full py-3.5 px-5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-60 rounded-lg transition-colors inline-flex items-center justify-center gap-2.5"
            >
              <LogIn className="w-4 h-4" />
              <span>{signingIn ? 'Signing in...' : 'Continue with Google'}</span>
            </button>

            <div className="pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-slate-500">
                Only need to reserve a consultation slot?
              </p>
              <button
                type="button"
                onClick={() => onNavigate('/appointment')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800 hover:text-teal-950 whitespace-nowrap"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Book Appointment Directly</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
