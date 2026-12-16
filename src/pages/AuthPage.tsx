import React, { useState } from 'react';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { Calendar, LogIn, ShieldCheck } from 'lucide-react';
import { auth } from '../firebase';
import { RoutePath } from '../types';

interface AuthPageProps {
  onAuthComplete: () => void;
  onNavigate: (route: RoutePath) => void;
}

interface AuthErrorDetails {
  code: string;
  message: string;
  guidance: string;
}

export function AuthPage({ onAuthComplete, onNavigate }: AuthPageProps) {
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState<AuthErrorDetails | null>(null);

  const handleGoogleSignIn = () => {
    if (signingIn) return;
    setError(null);
    setSigningIn(true);

    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    // Called directly inside the click handler so browsers allow the auth pop-up
    signInWithPopup(auth, provider)
      .then(() => {
        onAuthComplete();
      })
      .catch((err: unknown) => {
        const firebaseErr = err as { code?: string; message?: string };
        const code = firebaseErr?.code || 'auth/unknown-error';
        const message =
          firebaseErr?.message ||
          (err instanceof Error ? err.message : String(err));

        console.error('Google Sign-In failed:', {
          code,
          message,
          hostname: typeof window !== 'undefined' ? window.location.hostname : '',
          error: err,
        });

        let guidance = 'Google sign-in could not be completed. Check the error details below.';
        if (code === 'auth/popup-blocked') {
          guidance =
            'Pop-up was blocked by your browser. Please allow pop-ups for this website or open the site in Chrome or Safari.';
        } else if (code === 'auth/popup-closed-by-user') {
          guidance = 'The Google sign-in pop-up window was closed before completing sign-in.';
        } else if (code === 'auth/cancelled-popup-request') {
          guidance = 'Previous sign-in pop-up was cancelled. Please click Continue with Google once.';
        } else if (code === 'auth/unauthorized-domain') {
          const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
          guidance = `The domain "${host}" is not listed in Firebase Console → Authentication → Settings → Authorized domains.`;
        } else if (code === 'auth/operation-not-allowed') {
          guidance =
            'Google sign-in provider is not enabled in Firebase Console → Authentication → Sign-in method.';
        }

        setError({ code, message, guidance });
      })
      .finally(() => {
        setSigningIn(false);
      });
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
              Sign in securely with Google to view your own clinic appointments and maintain your
              contact details, blood group, and skin or medication allergies.
            </p>

            <div className="pt-4 border-t border-slate-200 space-y-3 text-sm text-slate-600">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                <span>Private appointments &amp; profile accessible only to your signed-in account</span>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                <span>
                  Appointments can also be booked directly without signing in
                </span>
              </div>
            </div>
          </div>

          {/* Right Sign-In Card */}
          <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6 sm:p-10 space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Sign in to Patient Portal</h2>
              <p className="text-sm text-slate-600 mt-1">
                Use your Google account to view your appointments and manage your patient profile.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-900 space-y-1.5"
              >
                <p className="font-semibold">{error.guidance}</p>
                <p className="font-[family-name:var(--font-mono)] text-xs text-red-800 break-words">
                  {error.code}: {error.message}
                </p>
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
