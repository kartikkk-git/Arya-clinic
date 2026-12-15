import { ServiceCategory } from '../types';

export const CLINIC_MEDIA = {
  doctorPortrait: '/assets/aistudio/Screenshot_2026-12-15_230829_04bad63a.png',
  clinicLogo: '/assets/aistudio/Gemini_Generated_Image_81yu7o81yu7o81yu_562f5b66.png',
};

export interface CoreServiceHighlight {
  id: string;
  number: string;
  title: string;
  category: ServiceCategory;
  summary: string;
  procedures: string[];
}

export const CORE_HOME_SERVICES: CoreServiceHighlight[] = [
  {
    id: 'clinical-dermatology',
    number: '01',
    title: 'Clinical Dermatology & Skin Care',
    category: 'Skin',
    summary:
      'Accurate medical diagnosis and structured treatment plans for acute and chronic skin conditions across all age groups, guided by evidence-based protocols.',
    procedures: [
      'Acne & Post-Acne Scar Management',
      'Eczema, Psoriasis & Dermatitis Care',
      'Fungal, Viral & Allergic Skin Conditions',
    ],
  },
  {
    id: 'cosmetic-hair',
    number: '02',
    title: 'Cosmetic Dermatology & Hair Restoration',
    category: 'Cosmetic',
    summary:
      'Physician-supervised aesthetic dermatology and medical trichology aimed at healthy skin renewal, pigment correction, and scalp density restoration.',
    procedures: [
      'Medical Chemical Peels & Tone Correction',
      'Hair Fall Evaluation & Scalp Therapy',
      'Anti-Aging & Skin Rejuvenation Plans',
    ],
  },
  {
    id: 'laser-venereal',
    number: '03',
    title: 'Precision Laser & Confidential Venereal Care',
    category: 'Laser',
    summary:
      'Targeted dermatological laser protocols tailored to Indian skin phototypes, alongside private, compassionate venereology and sexual health management.',
    procedures: [
      'Laser Hair Reduction & Pigment Toning',
      'Fractional Laser Scar Resurfacing',
      'Confidential STI Diagnosis & Counseling',
    ],
  },
];

export interface ServiceTreatment {
  id: string;
  category: ServiceCategory;
  title: string;
  subtitle: string;
  description: string;
  approach: string;
  sessionNote: string;
}

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  'Skin',
  'Hair',
  'Cosmetic',
  'Laser',
  'Venereal Disease',
];

export const SERVICE_CATALOG: ServiceTreatment[] = [
  // SKIN
  {
    id: 'skin-acne',
    category: 'Skin',
    title: 'Acne & Post-Acne Scar Management',
    subtitle: 'Comedonal, inflammatory & cystic acne care',
    description:
      'Comprehensive evaluation of hormonal, sebaceous, and lifestyle triggers paired with prescription topicals, oral therapy when indicated, and scar-prevention regimens.',
    approach: 'Tailored medical therapy with regular barrier monitoring',
    sessionNote: 'Initial consultation + 4-week progress review',
  },
  {
    id: 'skin-eczema-psoriasis',
    category: 'Skin',
    title: 'Eczema, Psoriasis & Chronic Dermatitis',
    subtitle: 'Long-term inflammatory skin control',
    description:
      'Structured flare management and remission-maintenance care for atopic dermatitis, contact allergies, lichen planus, and plaque psoriasis.',
    approach: 'Trigger identification and barrier-first clinical protocols',
    sessionNote: 'Personalized ongoing maintenance schedule',
  },
  {
    id: 'skin-infections-pigmentation',
    category: 'Skin',
    title: 'Infections, Vitiligo & Pigmentation Disorders',
    subtitle: 'Fungal, bacterial, melasma & vitiligo management',
    description:
      'Targeted treatment for recurrent fungal infections, urticaria, melasma, post-inflammatory hyperpigmentation, and vitiligo with dermatoscopic evaluation.',
    approach: 'Microscopic clinical correlation and safe depigmenting therapy',
    sessionNote: 'Consultation and periodic pigment tracking',
  },

  // HAIR
  {
    id: 'hair-fall-alopecia',
    category: 'Hair',
    title: 'Hair Fall & Pattern Alopecia Treatment',
    subtitle: 'Male & female hair thinning, telogen effluvium',
    description:
      'Root-cause trichology assessment evaluating nutritional, endocrine, and follicular factors to slow hair shedding and stimulate regrowth.',
    approach: 'Medical scalp therapy and evidence-backed topical formulations',
    sessionNote: 'Baseline scalp assessment with 8–12 week review',
  },
  {
    id: 'hair-scalp-prp',
    category: 'Hair',
    title: 'Scalp Disorders & Growth Factor / PRP Therapy',
    subtitle: 'Seborrheic dermatitis, alopecia areata & follicular support',
    description:
      'Management of stubborn dandruff, scalp psoriasis, and patchy hair loss, alongside physician-performed regenerative scalp procedures where clinically suitable.',
    approach: 'Sterile in-clinic procedural care paired with medical maintenance',
    sessionNote: 'Procedure suitability assessed during primary consultation',
  },

  // COSMETIC
  {
    id: 'cosmetic-peels',
    category: 'Cosmetic',
    title: 'Medical Chemical Peels & Skin Brightening',
    subtitle: 'Glycolic, salicylic, lactic & combination peels',
    description:
      'Dermatologist-selected resurfacing peels designed to reduce acne marks, uneven skin tone, sun tan, and dull texture safely across deeper skin tones.',
    approach: 'Controlled depth exfoliation with strict photoprotection plan',
    sessionNote: 'Typically planned in 3–6 spaced sessions',
  },
  {
    id: 'cosmetic-rejuvenation',
    category: 'Cosmetic',
    title: 'Anti-Aging & Skin Rejuvenation Protocols',
    subtitle: 'Fine lines, texture refinement & collagen support',
    description:
      'Non-surgical dermatological protocols combining medical-grade actives, microneedling, and restorative therapies for natural, healthy skin vitality.',
    approach: 'Conservative, natural-looking physician-led rejuvenation',
    sessionNote: 'Customized multi-step skincare and clinic plan',
  },
  {
    id: 'cosmetic-lesion-removal',
    category: 'Cosmetic',
    title: 'Mole, Wart, Skin Tag & Cyst Removal',
    subtitle: 'Radiofrequency & minor dermatosurgery',
    description:
      'Precision minor dermatological procedures performed under local anesthesia for benign skin growths, corns, molluscum, and nail disorders with minimal downtime.',
    approach: 'Aseptic in-clinic dermatosurgery with scar-minimizing aftercare',
    sessionNote: 'Single-visit outpatient procedure in most cases',
  },

  // LASER
  {
    id: 'laser-hair-reduction',
    category: 'Laser',
    title: 'Medical Laser Hair Reduction',
    subtitle: 'Long-term reduction for face & body areas',
    description:
      'Medical-grade laser hair reduction calibrated to individual skin phototype and hair thickness for safe, comfortable, progressive reduction.',
    approach: 'Pre-session skin evaluation and customized fluence settings',
    sessionNote: 'Structured multi-session cycle spaced 4–6 weeks apart',
  },
  {
    id: 'laser-scar-resurfacing',
    category: 'Laser',
    title: 'Fractional Laser Acne Scar Resurfacing',
    subtitle: 'Atrophic acne scars, pores & surgical marks',
    description:
      'Targeted fractional resurfacing to stimulate dermal remodeling and smooth pitted acne scars, uneven texture, and post-traumatic marks.',
    approach: 'Staged collagen remodeling with guided post-laser recovery',
    sessionNote: 'Patch assessment followed by scheduled resurfacing sessions',
  },
  {
    id: 'laser-pigment-toning',
    category: 'Laser',
    title: 'Laser Pigment Toning & Tattoo Removal',
    subtitle: 'Stubborn pigmentation, freckles & ink clearance',
    description:
      'Selective photothermolysis protocols targeting dermal and epidermal pigment clusters, sun spots, birthmarks, and unwanted tattoos without harming surrounding tissue.',
    approach: 'Precision wavelength targeting for Indian skin safety',
    sessionNote: 'Progress evaluated before every subsequent session',
  },

  // VENEREAL DISEASE
  {
    id: 'vd-sti-management',
    category: 'Venereal Disease',
    title: 'Confidential STI / STD Diagnosis & Management',
    subtitle: 'Evidence-based venereology with complete privacy',
    description:
      'Discreet, non-judgmental clinical evaluation, laboratory guidance, and targeted treatment for bacterial, viral, and fungal sexually transmitted infections.',
    approach: 'Private one-on-one consultation with Dr. Suresh Pachare',
    sessionNote: 'Strict patient confidentiality at reception and consultation',
  },
  {
    id: 'vd-genital-dermatology',
    category: 'Venereal Disease',
    title: 'Genital Dermatology & Preventive Counseling',
    subtitle: 'Non-infectious genital skin conditions & partner guidance',
    description:
      'Accurate distinction between infectious venereal conditions and benign genital dermatoses such as lichen sclerosus, contact dermatitis, and psoriasis, plus preventive counseling.',
    approach: 'Respectful clinical examination and clear follow-up care',
    sessionNote: 'Dedicated private consultation and test review',
  },
];

export const TIME_SLOTS = [
  { period: 'Morning OPD', slots: ['10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM'] },
  { period: 'Evening OPD', slots: ['05:00 PM', '05:30 PM', '06:00 PM', '06:30 PM', '07:00 PM', '07:30 PM'] },
];

export const DOCTOR_PROFILE = {
  name: 'Dr. Suresh Pachare',
  qualification: 'MBBS, DDV',
  speciality: 'Dermatologist and Venereal Disease Specialist',
  clinicName: 'Arya Skin, Cosmetic and Laser Clinic',
  biography: [
    'Dr. Suresh Pachare is a qualified Dermatologist and Venereal Disease Specialist holding an MBBS degree and a postgraduate Diploma in Dermatology and Venereology (DDV). At Arya Skin, Cosmetic and Laser Clinic, he leads comprehensive medical, cosmetic, and laser dermatology care with a focus on accurate clinical diagnosis before any procedure.',
    'His clinical practice bridges everyday medical dermatology—such as stubborn acne, chronic eczema, psoriasis, fungal infections, and hair fall—with modern procedural care including chemical peels, minor dermatosurgery, and laser treatments calibrated safely for diverse skin phototypes.',
    'As a Venereal Disease Specialist, Dr. Pachare maintains a strictly confidential, respectful, and evidence-based consultation environment for patients seeking diagnosis, treatment, or preventive guidance for sexually transmitted infections and genital dermatology.',
  ],
  credentials: [
    {
      label: 'Primary Medical Degree',
      value: 'MBBS',
      detail: 'Bachelor of Medicine and Bachelor of Surgery',
    },
    {
      label: 'Postgraduate Specialization',
      value: 'DDV',
      detail: 'Diploma in Dermatology and Venereology',
    },
    {
      label: 'Clinical Focus',
      value: 'Dermatology, Cosmetology, Lasers & Venereology',
      detail: 'Comprehensive medical and procedural skin & hair care',
    },
  ],
  clinicalPrinciples: [
    {
      title: 'Diagnosis-First Care',
      description:
        'Every skin, hair, or cosmetic concern begins with thorough clinical history and examination rather than one-size-fits-all packages.',
    },
    {
      title: 'Safety for Every Skin Phototype',
      description:
        'Chemical peels and laser parameters are carefully tailored to minimize post-inflammatory pigmentation and ensure predictable recovery.',
    },
    {
      title: 'Respectful Confidentiality',
      description:
        'All dermatological and venereal consultations are conducted privately with discreet record handling and transparent treatment counseling.',
    },
    {
      title: 'Clear Follow-Up Protocols',
      description:
        'Patients leave with practical written skincare instructions, realistic recovery timelines, and structured follow-up checkpoints.',
    },
  ],
};
