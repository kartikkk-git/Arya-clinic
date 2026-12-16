# Firestore Security Specification

## 1. Data Invariants
1. **Booking Creation Integrity**: Any visitor may create a document in `/appointments/{appointmentId}`, provided `status == 'Pending'`, `doctorNotes == ''`, `createdAt == request.time`, `updatedAt == request.time`, and all string fields adhere strictly to blueprint length and regex constraints. Signed-in verified patients bind `patientUid == request.auth.uid`, while unauthenticated visitors must set `patientUid == ''`.
2. **No Public PII Exposure**: Unauthenticated visitors (`request.auth == null`) MUST NEVER read, list, update, or delete bookings in `/appointments/{appointmentId}` or contact inquiries in `/inquiries/{inquiryId}`. Signed-in patients can ONLY read (`get`/`list`) appointments where `resource.data.patientUid == request.auth.uid`.
3. **Admin-Only Management**: Only the single verified Firebase Auth admin (`kartikgaikwad7350@gmail.com` with `email_verified == true`) may read all appointments/inquiries, update appointment statuses/doctor notes, update inquiry statuses, delete appointments/inquiries, or modify `/settings/{settingId}`.
4. **Patient Ownership Isolation**: Authenticated verified users in `/patients/{patientId}` may only read and write their own document (`request.auth.uid == patientId`), and in `/appointments/{appointmentId}` may only read appointments where `resource.data.patientUid == request.auth.uid` (never update or delete).
5. **Immutable Audit Fields**: `createdAt`, `bookingRef`, `inquiryRef`, and `patientUid` / `uid` cannot be altered after document creation.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Appointment List**: Anonymous client runs `getDocs(collection(db, 'appointments'))` -> Denied.
2. **Unauthenticated Appointment Get**: Anonymous client runs `getDoc(doc(db, 'appointments', 'ARYA-2026-1001'))` -> Denied.
3. **Pre-Confirmed Status Spoofing on Create**: Visitor creates appointment with `status: 'Confirmed'` -> Denied (`status` must be `'Pending'`).
4. **Shadow Field Injection on Create**: Visitor creates appointment with extra ghost field `isAdminApproved: true` -> Denied (`hasOnly(...)` blocks extra keys).
5. **Client Timestamp Forgery**: Visitor creates appointment with backdated `createdAt` instead of `serverTimestamp()` -> Denied (`createdAt == request.time`).
6. **Doctor Notes Spoofing on Create**: Visitor submits `doctorNotes: 'Prescribed free laser'` on create -> Denied (`doctorNotes == ''`).
7. **Patient UID Impersonation**: Unauthenticated or mismatched user sets `patientUid: 'victim-uid'` on create -> Denied.
8. **Non-Admin Appointment Update**: Non-admin signed-in user attempts `updateDoc(doc(db, 'appointments', id), { status: 'Confirmed' })` -> Denied.
9. **Non-Admin Appointment Delete**: Non-admin user attempts `deleteDoc(doc(db, 'appointments', id))` -> Denied.
10. **Unverified Admin Email Spoof**: User with matching admin email string where `email_verified == false` attempts admin read -> Denied (`email_verified == true` enforced).
11. **Inquiry List Scraping**: Non-admin signed-in user runs `getDocs(collection(db, 'inquiries'))` -> Denied.
12. **Resource Poisoning / Oversized Payload**: Visitor submits a 5KB `notes` string or invalid 500-char document ID -> Denied (`isValidId` + `.size()` limits enforced).
