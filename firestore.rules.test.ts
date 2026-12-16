/**
 * Security Rules Verification Specification for Arya Skin, Cosmetic and Laser Clinic
 * Maps the 12 adversarial payloads from security_spec.md against firestore.rules.
 */

export const SECURITY_TEST_CASES = [
  { name: 'Unauthenticated appointment list is denied', collection: 'appointments', op: 'list', expected: 'PERMISSION_DENIED' },
  { name: 'Unauthenticated appointment get is denied', collection: 'appointments', op: 'get', expected: 'PERMISSION_DENIED' },
  { name: 'Appointment create with Confirmed status is denied', collection: 'appointments', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Appointment create with extra shadow field is denied', collection: 'appointments', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Appointment create with forged createdAt is denied', collection: 'appointments', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Appointment create with non-empty doctorNotes is denied', collection: 'appointments', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Appointment create with spoofed patientUid is denied', collection: 'appointments', op: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Non-admin appointment update is denied', collection: 'appointments', op: 'update', expected: 'PERMISSION_DENIED' },
  { name: 'Non-admin appointment delete is denied', collection: 'appointments', op: 'delete', expected: 'PERMISSION_DENIED' },
  { name: 'Unverified email admin spoof is denied', collection: 'appointments', op: 'list', expected: 'PERMISSION_DENIED' },
  { name: 'Non-admin inquiry list scraping is denied', collection: 'inquiries', op: 'list', expected: 'PERMISSION_DENIED' },
  { name: 'Oversized payload or invalid doc ID is denied', collection: 'appointments', op: 'create', expected: 'PERMISSION_DENIED' },
] as const;
