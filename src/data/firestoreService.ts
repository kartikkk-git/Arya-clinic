import {
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  User,
} from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  OperationType,
  auth,
  db,
  handleFirestoreError,
} from '../firebase';
import {
  AppointmentRecord,
  AppointmentStatus,
  ClinicSettings,
  ConsultationType,
  ContactInquiry,
  GenderOption,
  InquiryStatus,
  PatientAccount,
  ServiceCategory,
} from '../types';

export const ADMIN_PRIMARY_EMAIL = 'kartikgaikwad7350@gmail.com';

export const DEFAULT_CLINIC_SETTINGS: ClinicSettings = {
  clinicName: 'Arya Skin, Cosmetic and Laser Clinic',
  doctorName: 'Dr. Suresh Pachare',
  qualification: 'MBBS, DDV',
  speciality: 'Dermatologist and Venereal Disease Specialist',
  locationLabel: 'Main Consultation & Laser Wing',
  addressLine:
    'Arya Skin, Cosmetic and Laser Clinic — Direct In-Clinic OPD (Configure street address in Admin Settings)',
  receptionContact:
    'In-clinic front desk & online appointment portal (Configure clinic phone in Admin Settings)',
  clinicEmail: 'Online Inquiry Desk (Configure official email in Admin Settings)',
  opdMorningHours: 'Monday – Saturday · 10:00 AM – 1:30 PM',
  opdEveningHours: 'Monday – Saturday · 5:00 PM – 8:30 PM',
  closedDay: 'Sunday (By Prior Appointment Only)',
  mapLat: 19.076,
  mapLng: 72.8777,
  mapZoom: 13,
};

function toIsoString(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export async function signInAdminWithEmailPassword(
  email: string,
  password: string
): Promise<User> {
  const result = await signInWithEmailAndPassword(auth, email.trim(), password);
  return result.user;
}

export async function sendAdminVerificationEmail(user: User): Promise<void> {
  await sendEmailVerification(user);
}

export async function sendAdminPasswordReset(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function signOutFirebase(): Promise<void> {
  await signOut(auth);
}

export function isAuthorizedAdminEmail(user: User | null): boolean {
  if (!user || !user.email) return false;
  return user.email.toLowerCase() === ADMIN_PRIMARY_EMAIL.toLowerCase();
}

export function checkIsAdminUser(user: User | null): boolean {
  return Boolean(user && user.emailVerified && isAuthorizedAdminEmail(user));
}

// --- Clinic Settings ---
export async function getClinicSettingsFromFirestore(): Promise<ClinicSettings> {
  const path = 'settings/clinic';
  try {
    const snap = await getDoc(doc(db, 'settings', 'clinic'));
    if (!snap.exists()) {
      return DEFAULT_CLINIC_SETTINGS;
    }
    const data = snap.data();
    return {
      ...DEFAULT_CLINIC_SETTINGS,
      clinicName: String(data.clinicName || DEFAULT_CLINIC_SETTINGS.clinicName),
      doctorName: String(data.doctorName || DEFAULT_CLINIC_SETTINGS.doctorName),
      qualification: String(data.qualification || DEFAULT_CLINIC_SETTINGS.qualification),
      speciality: String(data.speciality || DEFAULT_CLINIC_SETTINGS.speciality),
      locationLabel: String(data.locationLabel || DEFAULT_CLINIC_SETTINGS.locationLabel),
      addressLine: String(data.addressLine || DEFAULT_CLINIC_SETTINGS.addressLine),
      receptionContact: String(
        data.receptionContact || DEFAULT_CLINIC_SETTINGS.receptionContact
      ),
      clinicEmail: String(data.clinicEmail || DEFAULT_CLINIC_SETTINGS.clinicEmail),
      opdMorningHours: String(
        data.opdMorningHours || DEFAULT_CLINIC_SETTINGS.opdMorningHours
      ),
      opdEveningHours: String(
        data.opdEveningHours || DEFAULT_CLINIC_SETTINGS.opdEveningHours
      ),
      closedDay: String(data.closedDay || DEFAULT_CLINIC_SETTINGS.closedDay),
      mapLat: typeof data.mapLat === 'number' ? data.mapLat : DEFAULT_CLINIC_SETTINGS.mapLat,
      mapLng: typeof data.mapLng === 'number' ? data.mapLng : DEFAULT_CLINIC_SETTINGS.mapLng,
      mapZoom: typeof data.mapZoom === 'number' ? data.mapZoom : DEFAULT_CLINIC_SETTINGS.mapZoom,
    };
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      return DEFAULT_CLINIC_SETTINGS;
    }
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveClinicSettingsToFirestore(
  settings: ClinicSettings
): Promise<ClinicSettings> {
  const path = 'settings/clinic';
  const payload = {
    clinicName: settings.clinicName.trim().slice(0, 150) || DEFAULT_CLINIC_SETTINGS.clinicName,
    doctorName: settings.doctorName.trim().slice(0, 120) || DEFAULT_CLINIC_SETTINGS.doctorName,
    qualification:
      settings.qualification.trim().slice(0, 60) || DEFAULT_CLINIC_SETTINGS.qualification,
    speciality: settings.speciality.trim().slice(0, 150) || DEFAULT_CLINIC_SETTINGS.speciality,
    locationLabel:
      settings.locationLabel.trim().slice(0, 120) || DEFAULT_CLINIC_SETTINGS.locationLabel,
    addressLine: settings.addressLine.trim().slice(0, 300) || DEFAULT_CLINIC_SETTINGS.addressLine,
    receptionContact:
      settings.receptionContact.trim().slice(0, 200) ||
      DEFAULT_CLINIC_SETTINGS.receptionContact,
    clinicEmail: settings.clinicEmail.trim().slice(0, 150) || DEFAULT_CLINIC_SETTINGS.clinicEmail,
    opdMorningHours:
      settings.opdMorningHours.trim().slice(0, 120) || DEFAULT_CLINIC_SETTINGS.opdMorningHours,
    opdEveningHours:
      settings.opdEveningHours.trim().slice(0, 120) || DEFAULT_CLINIC_SETTINGS.opdEveningHours,
    closedDay: settings.closedDay.trim().slice(0, 120) || DEFAULT_CLINIC_SETTINGS.closedDay,
    mapLat: Math.max(-90, Math.min(90, Number(settings.mapLat) || 19.076)),
    mapLng: Math.max(-180, Math.min(180, Number(settings.mapLng) || 72.8777)),
    mapZoom: Math.max(1, Math.min(20, Number(settings.mapZoom) || 13)),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'settings', 'clinic'), payload);
    return settings;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- Appointments ---
export async function createAppointmentInFirestore(input: {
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
}): Promise<AppointmentRecord> {
  const year = new Date().getFullYear();
  const randomCode = Math.floor(1000 + Math.random() * 9000);
  const bookingRef = `ARYA-${year}-${randomCode}`;
  const path = `appointments/${bookingRef}`;

  const patientUid =
    auth.currentUser && auth.currentUser.emailVerified ? auth.currentUser.uid : '';

  const payload = {
    patientUid,
    bookingRef,
    patientName: input.patientName.trim().slice(0, 100),
    age: Math.max(1, Math.min(115, Math.round(input.age))),
    gender: input.gender,
    email: input.email.trim().toLowerCase().slice(0, 150),
    phone: input.phone.trim().slice(0, 30),
    serviceCategory: input.serviceCategory,
    treatmentName: input.treatmentName.trim().slice(0, 160),
    preferredDate: input.preferredDate.trim().slice(0, 10),
    timeSlot: input.timeSlot.trim().slice(0, 20),
    consultationType: input.consultationType,
    notes: input.notes.trim().slice(0, 1000),
    status: 'Pending' as AppointmentStatus,
    doctorNotes: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'appointments', bookingRef), payload);
    const nowIso = new Date().toISOString();
    return {
      id: bookingRef,
      bookingRef,
      patientUid,
      patientName: payload.patientName,
      age: payload.age,
      gender: payload.gender,
      email: payload.email,
      phone: payload.phone,
      serviceCategory: payload.serviceCategory,
      treatmentName: payload.treatmentName,
      preferredDate: payload.preferredDate,
      timeSlot: payload.timeSlot,
      consultationType: payload.consultationType,
      notes: payload.notes,
      status: 'Pending',
      doctorNotes: '',
      createdAt: nowIso,
      updatedAt: nowIso,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeAppointmentsRealtime(
  onData: (appointments: AppointmentRecord[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = 'appointments';
  const q = query(
    collection(db, path),
    orderBy('createdAt', 'desc'),
    limit(100)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: AppointmentRecord[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          bookingRef: String(data.bookingRef || d.id),
          patientUid: String(data.patientUid || ''),
          patientName: String(data.patientName || ''),
          age: Number(data.age || 0),
          gender: (data.gender as GenderOption) || 'Prefer not to say',
          email: String(data.email || ''),
          phone: String(data.phone || ''),
          serviceCategory: data.serviceCategory as ServiceCategory,
          treatmentName: String(data.treatmentName || ''),
          preferredDate: String(data.preferredDate || ''),
          timeSlot: String(data.timeSlot || ''),
          consultationType: (data.consultationType as ConsultationType) || 'New Consultation',
          notes: String(data.notes || ''),
          status: (data.status as AppointmentStatus) || 'Pending',
          doctorNotes: String(data.doctorNotes || ''),
          createdAt: toIsoString(data.createdAt),
          updatedAt: toIsoString(data.updatedAt),
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export function subscribePatientAppointmentsRealtime(
  patientUid: string,
  onData: (appointments: AppointmentRecord[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = 'appointments';
  const q = query(
    collection(db, path),
    where('patientUid', '==', patientUid),
    limit(100)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: AppointmentRecord[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          bookingRef: String(data.bookingRef || d.id),
          patientUid: String(data.patientUid || ''),
          patientName: String(data.patientName || ''),
          age: Number(data.age || 0),
          gender: (data.gender as GenderOption) || 'Prefer not to say',
          email: String(data.email || ''),
          phone: String(data.phone || ''),
          serviceCategory: data.serviceCategory as ServiceCategory,
          treatmentName: String(data.treatmentName || ''),
          preferredDate: String(data.preferredDate || ''),
          timeSlot: String(data.timeSlot || ''),
          consultationType: (data.consultationType as ConsultationType) || 'New Consultation',
          notes: String(data.notes || ''),
          status: (data.status as AppointmentStatus) || 'Pending',
          doctorNotes: String(data.doctorNotes || ''),
          createdAt: toIsoString(data.createdAt),
          updatedAt: toIsoString(data.updatedAt),
        };
      });
      items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function updateAppointmentInFirestore(
  id: string,
  updates: { status?: AppointmentStatus; doctorNotes?: string }
): Promise<void> {
  const path = `appointments/${id}`;
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (updates.status !== undefined) payload.status = updates.status;
  if (updates.doctorNotes !== undefined) {
    payload.doctorNotes = updates.doctorNotes.trim().slice(0, 1000);
  }

  try {
    await updateDoc(doc(db, 'appointments', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAppointmentInFirestore(id: string): Promise<void> {
  const path = `appointments/${id}`;
  try {
    await deleteDoc(doc(db, 'appointments', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Contact Inquiries ---
export async function createInquiryInFirestore(input: {
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}): Promise<ContactInquiry> {
  const year = new Date().getFullYear();
  const code = Math.floor(100 + Math.random() * 900);
  const inquiryRef = `INQ-${year}-${code}`;
  const path = `inquiries/${inquiryRef}`;

  const payload = {
    inquiryRef,
    fullName: input.fullName.trim().slice(0, 100),
    email: input.email.trim().toLowerCase().slice(0, 150),
    phone: (input.phone.trim() || 'Not provided').slice(0, 30),
    subject: input.subject.trim().slice(0, 150),
    message: input.message.trim().slice(0, 2000),
    status: 'New' as InquiryStatus,
    adminNote: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'inquiries', inquiryRef), payload);
    const nowIso = new Date().toISOString();
    return {
      id: inquiryRef,
      inquiryRef,
      fullName: payload.fullName,
      email: payload.email,
      phone: payload.phone,
      subject: payload.subject,
      message: payload.message,
      status: 'New',
      adminNote: '',
      createdAt: nowIso,
      updatedAt: nowIso,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeInquiriesRealtime(
  onData: (inquiries: ContactInquiry[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = 'inquiries';
  const q = query(
    collection(db, path),
    orderBy('createdAt', 'desc'),
    limit(100)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: ContactInquiry[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          inquiryRef: String(data.inquiryRef || d.id),
          fullName: String(data.fullName || ''),
          email: String(data.email || ''),
          phone: String(data.phone || ''),
          subject: String(data.subject || ''),
          message: String(data.message || ''),
          status: (data.status as InquiryStatus) || 'New',
          adminNote: String(data.adminNote || ''),
          createdAt: toIsoString(data.createdAt),
          updatedAt: toIsoString(data.updatedAt),
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function updateInquiryInFirestore(
  id: string,
  updates: { status?: InquiryStatus; adminNote?: string }
): Promise<void> {
  const path = `inquiries/${id}`;
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (updates.status !== undefined) payload.status = updates.status;
  if (updates.adminNote !== undefined) {
    payload.adminNote = updates.adminNote.trim().slice(0, 1000);
  }

  try {
    await updateDoc(doc(db, 'inquiries', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInquiryInFirestore(id: string): Promise<void> {
  const path = `inquiries/${id}`;
  try {
    await deleteDoc(doc(db, 'inquiries', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Patient Profiles ---
export async function getOrCreatePatientProfile(user: User): Promise<PatientAccount> {
  const path = `patients/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'patients', user.uid));
    if (snap.exists()) {
      const d = snap.data();
      return {
        uid: user.uid,
        fullName: String(d.fullName || user.displayName || 'Patient'),
        email: String(d.email || user.email || ''),
        phone: String(d.phone || ''),
        age: Number(d.age || 25),
        gender: (d.gender as GenderOption) || 'Prefer not to say',
        bloodGroup: String(d.bloodGroup || ''),
        allergies: String(d.allergies || 'None reported'),
        createdAt: toIsoString(d.createdAt),
        updatedAt: toIsoString(d.updatedAt),
      };
    }

    const fallbackName = (user.displayName || 'Clinic Patient').trim().slice(0, 100);
    const email = (user.email || '').trim().toLowerCase().slice(0, 150);
    const initialDoc = {
      uid: user.uid,
      fullName: fallbackName.length >= 2 ? fallbackName : 'Clinic Patient',
      email,
      phone: '',
      age: 25,
      gender: 'Prefer not to say' as GenderOption,
      bloodGroup: '',
      allergies: 'None reported',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'patients', user.uid), initialDoc);
    const nowIso = new Date().toISOString();
    return {
      ...initialDoc,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function updatePatientProfileInFirestore(
  uid: string,
  updates: {
    fullName: string;
    email: string;
    phone: string;
    age: number;
    gender: GenderOption;
    bloodGroup: string;
    allergies: string;
  }
): Promise<PatientAccount> {
  const path = `patients/${uid}`;
  const payload = {
    fullName: updates.fullName.trim().slice(0, 100),
    email: updates.email.trim().toLowerCase().slice(0, 150),
    phone: updates.phone.trim().slice(0, 30),
    age: Math.max(1, Math.min(115, Math.round(updates.age))),
    gender: updates.gender,
    bloodGroup: updates.bloodGroup.trim().slice(0, 12),
    allergies: (updates.allergies.trim() || 'None reported').slice(0, 500),
    updatedAt: serverTimestamp(),
  };

  try {
    await updateDoc(doc(db, 'patients', uid), payload);
    return {
      uid,
      ...payload,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function loadPatientsForAdmin(): Promise<PatientAccount[]> {
  const path = 'patients';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: d.id,
        fullName: String(data.fullName || ''),
        email: String(data.email || ''),
        phone: String(data.phone || ''),
        age: Number(data.age || 0),
        gender: (data.gender as GenderOption) || 'Prefer not to say',
        bloodGroup: String(data.bloodGroup || ''),
        allergies: String(data.allergies || 'None reported'),
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
