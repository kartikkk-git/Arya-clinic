import {
  AppointmentRecord,
  AppointmentStatus,
  ClinicSettings,
  ContactInquiry,
  InquiryStatus,
  PatientAccount,
  PatientSession,
} from '../types';

const KEYS = {
  APPOINTMENTS: 'arya_clinic_appointments_v1',
  PATIENTS: 'arya_clinic_patients_v1',
  SESSION: 'arya_clinic_patient_session_v1',
  INQUIRIES: 'arya_clinic_inquiries_v1',
  SETTINGS: 'arya_clinic_settings_v1',
  ADMIN_AUTH: 'arya_clinic_admin_unlocked_v1',
  INITIALIZED: 'arya_clinic_seeded_v1',
};

export const DEFAULT_ADMIN_PASSCODE = 'AryaAdmin2026';

export const DEFAULT_CLINIC_SETTINGS: ClinicSettings = {
  clinicName: 'Arya Skin, Cosmetic and Laser Clinic',
  doctorName: 'Dr. Suresh Pachare',
  qualification: 'MBBS, DDV',
  speciality: 'Dermatologist and Venereal Disease Specialist',
  locationLabel: 'Main Consultation & Laser Wing',
  addressLine: 'Arya Skin, Cosmetic and Laser Clinic — Direct In-Clinic OPD (Configure street address in Admin Settings)',
  receptionContact: 'In-clinic front desk & online appointment portal (Configure clinic phone in Admin Settings)',
  clinicEmail: 'Online Inquiry Desk (Configure official email in Admin Settings)',
  opdMorningHours: 'Monday – Saturday · 10:00 AM – 1:30 PM',
  opdEveningHours: 'Monday – Saturday · 5:00 PM – 8:30 PM',
  closedDay: 'Sunday (By Prior Appointment Only)',
  mapLat: 19.076,
  mapLng: 72.8777,
  mapZoom: 13,
  adminPasscode: DEFAULT_ADMIN_PASSCODE,
};

function simpleHash(input: string): string {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `h_${(hash >>> 0).toString(16)}`;
}

function getRelativeDate(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const DEMO_PATIENT_CREDENTIALS = {
  email: 'aarav.patient@aryaclinic.local',
  password: 'Patient@2026',
};

function seedInitialData(): void {
  if (typeof window === 'undefined') return;
  if (localStorage.getItem(KEYS.INITIALIZED) === 'true') return;

  const demoPatientId = 'PAT-1001';
  const secondPatientId = 'PAT-1002';

  const initialPatients: PatientAccount[] = [
    {
      id: demoPatientId,
      fullName: 'Aarav Deshmukh',
      email: DEMO_PATIENT_CREDENTIALS.email,
      phone: 'Provided at reception',
      age: 29,
      gender: 'Male',
      bloodGroup: 'O+',
      allergies: 'None reported',
      passwordHash: simpleHash(DEMO_PATIENT_CREDENTIALS.password),
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14).toISOString(),
    },
    {
      id: secondPatientId,
      fullName: 'Meera Kulkarni',
      email: 'meera.patient@aryaclinic.local',
      phone: 'Provided at reception',
      age: 34,
      gender: 'Female',
      bloodGroup: 'B+',
      allergies: 'Mild fragrance sensitivity',
      passwordHash: simpleHash('Patient@2026'),
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 8).toISOString(),
    },
  ];

  const initialAppointments: AppointmentRecord[] = [
    {
      id: 'ARYA-2026-1042',
      patientId: demoPatientId,
      patientName: 'Aarav Deshmukh',
      age: 29,
      gender: 'Male',
      email: DEMO_PATIENT_CREDENTIALS.email,
      phone: 'Provided at reception',
      serviceCategory: 'Skin',
      treatmentName: 'Acne & Post-Acne Scar Management',
      preferredDate: getRelativeDate(2),
      timeSlot: '11:00 AM',
      consultationType: 'Follow-Up Visit',
      notes: 'Reviewing topical retinoid tolerance and evaluating fractional laser readiness.',
      status: 'Confirmed',
      doctorNotes: 'Scheduled for 4-week skin barrier progress evaluation.',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString(),
    },
    {
      id: 'ARYA-2026-1018',
      patientId: demoPatientId,
      patientName: 'Aarav Deshmukh',
      age: 29,
      gender: 'Male',
      email: DEMO_PATIENT_CREDENTIALS.email,
      phone: 'Provided at reception',
      serviceCategory: 'Hair',
      treatmentName: 'Hair Fall & Scalp Evaluation',
      preferredDate: getRelativeDate(-10),
      timeSlot: '05:30 PM',
      consultationType: 'New Consultation',
      notes: 'Initial trichoscopy and nutritional hair thinning assessment.',
      status: 'Completed',
      doctorNotes: 'Prescribed topical regimen and follow-up review in 8 weeks.',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 12).toISOString(),
    },
    {
      id: 'ARYA-2026-1048',
      patientId: secondPatientId,
      patientName: 'Meera Kulkarni',
      age: 34,
      gender: 'Female',
      email: 'meera.patient@aryaclinic.local',
      phone: 'Provided at reception',
      serviceCategory: 'Laser',
      treatmentName: 'Pigmentation & Melasma Laser Protocol',
      preferredDate: getRelativeDate(1),
      timeSlot: '06:00 PM',
      consultationType: 'New Consultation',
      notes: 'Requesting patch test consultation for melasma laser toning.',
      status: 'Pending',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    },
    {
      id: 'ARYA-2026-1051',
      patientName: 'Rohan Joshi',
      age: 31,
      gender: 'Male',
      email: 'rohan.visit@aryaclinic.local',
      phone: 'Provided at reception',
      serviceCategory: 'Venereal Disease',
      treatmentName: 'Confidential STI Screening & Consultation',
      preferredDate: getRelativeDate(3),
      timeSlot: '07:00 PM',
      consultationType: 'New Consultation',
      notes: 'Private consultation requested with Dr. Suresh Pachare.',
      status: 'Pending',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    },
  ];

  const initialInquiries: ContactInquiry[] = [
    {
      id: 'INQ-2026-301',
      fullName: 'Sneha Patil',
      email: 'sneha.inquiry@aryaclinic.local',
      phone: 'Provided via portal',
      subject: 'Laser Hair Reduction Sessions',
      message: 'Could you share how many sessions are typically planned for laser hair reduction and whether an initial skin evaluation is required first?',
      status: 'New',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
    },
    {
      id: 'INQ-2026-298',
      fullName: 'Vikram Shinde',
      email: 'vikram.inquiry@aryaclinic.local',
      phone: 'Provided via portal',
      subject: 'Confidential Dermatology Consultation',
      message: 'I would like to schedule an evening consultation for a chronic dermatological concern. Are evening OPD slots open on Saturdays?',
      status: 'Reviewed',
      adminNote: 'Confirmed Saturday evening OPD availability.',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 30).toISOString(),
    },
  ];

  localStorage.setItem(KEYS.PATIENTS, JSON.stringify(initialPatients));
  localStorage.setItem(KEYS.APPOINTMENTS, JSON.stringify(initialAppointments));
  localStorage.setItem(KEYS.INQUIRIES, JSON.stringify(initialInquiries));
  localStorage.setItem(KEYS.SETTINGS, JSON.stringify(DEFAULT_CLINIC_SETTINGS));
  localStorage.setItem(KEYS.INITIALIZED, 'true');
}

function readJSON<T>(key: string, fallback: T): T {
  seedInitialData();
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJSON<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

// --- Clinic Settings ---
export function getClinicSettings(): ClinicSettings {
  const saved = readJSON<Partial<ClinicSettings>>(KEYS.SETTINGS, DEFAULT_CLINIC_SETTINGS);
  return { ...DEFAULT_CLINIC_SETTINGS, ...saved };
}

export function saveClinicSettings(updated: ClinicSettings): ClinicSettings {
  writeJSON(KEYS.SETTINGS, updated);
  return updated;
}

// --- Appointments ---
export function getAppointments(): AppointmentRecord[] {
  return readJSON<AppointmentRecord[]>(KEYS.APPOINTMENTS, []);
}

export function createAppointment(
  data: Omit<AppointmentRecord, 'id' | 'status' | 'createdAt'>
): AppointmentRecord {
  const existing = getAppointments();
  const randomCode = Math.floor(1000 + Math.random() * 9000);
  const year = new Date().getFullYear();
  const record: AppointmentRecord = {
    ...data,
    id: `ARYA-${year}-${randomCode}`,
    status: 'Pending',
    createdAt: new Date().toISOString(),
  };
  writeJSON(KEYS.APPOINTMENTS, [record, ...existing]);
  return record;
}

export function updateAppointmentStatus(
  id: string,
  status: AppointmentStatus,
  doctorNotes?: string
): AppointmentRecord[] {
  const updated = getAppointments().map((apt) =>
    apt.id === id
      ? { ...apt, status, ...(doctorNotes !== undefined ? { doctorNotes } : {}) }
      : apt
  );
  writeJSON(KEYS.APPOINTMENTS, updated);
  return updated;
}

export function rescheduleAppointment(
  id: string,
  preferredDate: string,
  timeSlot: string
): AppointmentRecord[] {
  const updated = getAppointments().map((apt) =>
    apt.id === id
      ? { ...apt, preferredDate, timeSlot, status: 'Pending' as AppointmentStatus }
      : apt
  );
  writeJSON(KEYS.APPOINTMENTS, updated);
  return updated;
}

export function deleteAppointment(id: string): AppointmentRecord[] {
  const updated = getAppointments().filter((apt) => apt.id !== id);
  writeJSON(KEYS.APPOINTMENTS, updated);
  return updated;
}

export function getPatientAppointments(patient: PatientAccount): AppointmentRecord[] {
  const emailLower = patient.email.trim().toLowerCase();
  return getAppointments().filter(
    (apt) =>
      apt.patientId === patient.id ||
      apt.email.trim().toLowerCase() === emailLower
  );
}

// --- Patients & Auth ---
export function getPatients(): PatientAccount[] {
  return readJSON<PatientAccount[]>(KEYS.PATIENTS, []);
}

export function getActiveSession(): PatientSession | null {
  seedInitialData();
  try {
    const raw = localStorage.getItem(KEYS.SESSION);
    if (!raw) return null;
    return JSON.parse(raw) as PatientSession;
  } catch {
    return null;
  }
}

export function getActivePatient(): PatientAccount | null {
  const session = getActiveSession();
  if (!session) return null;
  return getPatients().find((p) => p.id === session.patientId) || null;
}

export function registerPatient(input: {
  fullName: string;
  email: string;
  phone: string;
  age: number;
  gender: string;
  password: string;
}): { ok: true; patient: PatientAccount } | { ok: false; error: string } {
  const patients = getPatients();
  const normalizedEmail = input.email.trim().toLowerCase();
  if (patients.some((p) => p.email.trim().toLowerCase() === normalizedEmail)) {
    return { ok: false, error: 'An account with this email address already exists. Please sign in.' };
  }

  const newPatient: PatientAccount = {
    id: `PAT-${Math.floor(1000 + Math.random() * 9000)}`,
    fullName: input.fullName.trim(),
    email: normalizedEmail,
    phone: input.phone.trim(),
    age: input.age,
    gender: input.gender,
    allergies: 'None reported',
    passwordHash: simpleHash(input.password),
    createdAt: new Date().toISOString(),
  };

  writeJSON(KEYS.PATIENTS, [newPatient, ...patients]);

  const session: PatientSession = {
    patientId: newPatient.id,
    email: newPatient.email,
    fullName: newPatient.fullName,
    signedInAt: new Date().toISOString(),
  };
  writeJSON(KEYS.SESSION, session);
  return { ok: true, patient: newPatient };
}

export function loginPatient(
  email: string,
  password: string
): { ok: true; patient: PatientAccount } | { ok: false; error: string } {
  const normalizedEmail = email.trim().toLowerCase();
  const patient = getPatients().find(
    (p) => p.email.trim().toLowerCase() === normalizedEmail
  );
  if (!patient) {
    return { ok: false, error: 'No patient account found for this email address.' };
  }
  if (patient.passwordHash !== simpleHash(password)) {
    return { ok: false, error: 'Incorrect password. Please try again.' };
  }

  const session: PatientSession = {
    patientId: patient.id,
    email: patient.email,
    fullName: patient.fullName,
    signedInAt: new Date().toISOString(),
  };
  writeJSON(KEYS.SESSION, session);
  return { ok: true, patient };
}

export function updatePatientProfile(
  patientId: string,
  updates: Partial<Pick<PatientAccount, 'fullName' | 'phone' | 'age' | 'gender' | 'bloodGroup' | 'allergies'>>
): PatientAccount | null {
  let updatedRecord: PatientAccount | null = null;
  const updatedList = getPatients().map((p) => {
    if (p.id === patientId) {
      updatedRecord = { ...p, ...updates };
      return updatedRecord;
    }
    return p;
  });
  writeJSON(KEYS.PATIENTS, updatedList);
  if (updatedRecord) {
    const session = getActiveSession();
    if (session && session.patientId === patientId) {
      writeJSON(KEYS.SESSION, {
        ...session,
        fullName: (updatedRecord as PatientAccount).fullName,
      });
    }
  }
  return updatedRecord;
}

export function logoutPatient(): void {
  localStorage.removeItem(KEYS.SESSION);
}

// --- Inquiries ---
export function getInquiries(): ContactInquiry[] {
  return readJSON<ContactInquiry[]>(KEYS.INQUIRIES, []);
}

export function createInquiry(
  data: Omit<ContactInquiry, 'id' | 'status' | 'createdAt'>
): ContactInquiry {
  const existing = getInquiries();
  const inquiry: ContactInquiry = {
    ...data,
    id: `INQ-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
    status: 'New',
    createdAt: new Date().toISOString(),
  };
  writeJSON(KEYS.INQUIRIES, [inquiry, ...existing]);
  return inquiry;
}

export function updateInquiryStatus(
  id: string,
  status: InquiryStatus,
  adminNote?: string
): ContactInquiry[] {
  const updated = getInquiries().map((inq) =>
    inq.id === id
      ? { ...inq, status, ...(adminNote !== undefined ? { adminNote } : {}) }
      : inq
  );
  writeJSON(KEYS.INQUIRIES, updated);
  return updated;
}

export function deleteInquiry(id: string): ContactInquiry[] {
  const updated = getInquiries().filter((inq) => inq.id !== id);
  writeJSON(KEYS.INQUIRIES, updated);
  return updated;
}

// --- Hidden Admin Gate ---
export function isAdminUnlocked(): boolean {
  if (typeof window === 'undefined') return false;
  return sessionStorage.getItem(KEYS.ADMIN_AUTH) === 'true';
}

export function verifyAdminPasscode(passcode: string): boolean {
  const settings = getClinicSettings();
  const valid = passcode === settings.adminPasscode;
  if (valid) {
    sessionStorage.setItem(KEYS.ADMIN_AUTH, 'true');
  }
  return valid;
}

export function lockAdminSession(): void {
  sessionStorage.removeItem(KEYS.ADMIN_AUTH);
}
