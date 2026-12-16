export type RoutePath =
  | '/'
  | '/about'
  | '/services'
  | '/appointment'
  | '/contact'
  | '/login'
  | '/register'
  | '/patient-dashboard'
  | '/admin';

export type ServiceCategory =
  | 'Skin'
  | 'Hair'
  | 'Cosmetic'
  | 'Laser'
  | 'Venereal Disease';

export type AppointmentStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Completed'
  | 'Cancelled';

export type ConsultationType = 'New Consultation' | 'Follow-Up Visit';

export type GenderOption = 'Female' | 'Male' | 'Other' | 'Prefer not to say';

export interface AppointmentRecord {
  id: string;
  bookingRef: string;
  patientUid: string;
  patientName: string;
  age: number;
  gender: GenderOption;
  email: string;
  phone: string;
  serviceCategory: ServiceCategory;
  treatmentName: string;
  preferredDate: string;
  timeSlot: string;
  consultationType: ConsultationType;
  notes: string;
  status: AppointmentStatus;
  doctorNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface PatientAccount {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  age: number;
  gender: GenderOption;
  bloodGroup: string;
  allergies: string;
  createdAt: string;
  updatedAt: string;
}

export type InquiryStatus = 'New' | 'Reviewed' | 'Replied';

export interface ContactInquiry {
  id: string;
  inquiryRef: string;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: InquiryStatus;
  adminNote: string;
  createdAt: string;
  updatedAt: string;
}

export interface ClinicSettings {
  clinicName: string;
  doctorName: string;
  qualification: string;
  speciality: string;
  locationLabel: string;
  addressLine: string;
  receptionContact: string;
  clinicEmail: string;
  opdMorningHours: string;
  opdEveningHours: string;
  closedDay: string;
  mapLat: number;
  mapLng: number;
  mapZoom: number;
}
