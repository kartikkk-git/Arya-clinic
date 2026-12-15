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

export interface AppointmentRecord {
  id: string;
  patientId?: string;
  patientName: string;
  age: number;
  gender: string;
  email: string;
  phone: string;
  serviceCategory: ServiceCategory;
  treatmentName: string;
  preferredDate: string;
  timeSlot: string;
  consultationType: ConsultationType;
  notes: string;
  status: AppointmentStatus;
  doctorNotes?: string;
  createdAt: string;
}

export interface PatientAccount {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  age: number;
  gender: string;
  bloodGroup?: string;
  allergies?: string;
  passwordHash: string;
  createdAt: string;
}

export interface PatientSession {
  patientId: string;
  email: string;
  fullName: string;
  signedInAt: string;
}

export type InquiryStatus = 'New' | 'Reviewed' | 'Replied';

export interface ContactInquiry {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: InquiryStatus;
  adminNote?: string;
  createdAt: string;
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
  adminPasscode: string;
}
