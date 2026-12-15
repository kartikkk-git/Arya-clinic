import React, { useState } from 'react';
import { Stethoscope } from 'lucide-react';
import { CLINIC_MEDIA } from '../data/clinicData';

interface BrandMarkProps {
  className?: string;
  onDark?: boolean;
}

export function BrandMark({ className = 'w-10 h-10', onDark = false }: BrandMarkProps) {
  const [logoError, setLogoError] = useState(false);

  if (logoError) {
    return (
      <span
        className={`inline-flex items-center justify-center rounded-lg bg-teal-700 text-white font-bold text-sm shrink-0 ${className}`}
        aria-hidden="true"
      >
        A
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center justify-center overflow-hidden rounded-lg shrink-0 ${
        onDark ? 'bg-white p-0.5' : 'bg-white'
      } ${className}`}
    >
      <img
        src={CLINIC_MEDIA.clinicLogo}
        alt="Arya Skin, Cosmetic and Laser Clinic logo"
        referrerPolicy="no-referrer"
        onError={() => setLogoError(true)}
        className="w-full h-full object-contain scale-125"
      />
    </span>
  );
}

interface ClinicImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ClinicImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle = 'Arya Skin, Cosmetic and Laser Clinic',
}: ClinicImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-teal-50/50 to-slate-100 text-slate-600 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Stethoscope className="w-8 h-8 text-teal-700 mb-3" />
        <span className="text-sm font-medium text-slate-800">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
