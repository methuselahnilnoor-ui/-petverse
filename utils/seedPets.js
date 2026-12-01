import { Pet } from '../models/Pet.js';

const STARTER_PETS = [
  {
    name: 'Buddy',
    breed: 'Golden Retriever',
    category: 'Dog',
    age: 2,
    gender: 'Male',
    size: 'Large',
    location: 'T. Dasarahalli, Bengaluru',
    handle: '@buddy.golden',
    status: 'Available',
    vaccinated: true,
    likesCount: 128,
    caption: 'Friendly morning walker who loves tennis balls, belly rubs, and gentle kids.',
    image: 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=700',
    ownerUsername: 'PetVerse Shelter',
    healthProfile: {
      spayedNeutered: true,
      microchipped: true,
      microchipId: 'PV-IND-900142',
      bloodType: 'DEA 1.1+',
      weightKg: 27,
      lastCheckupDate: new Date('2026-10-15'),
      allergies: 'None known',
      dietPlan: 'High-protein kibble + boiled pumpkin twice daily',
      medicalConditions: 'None reported',
      insuranceStatus: 'Shelter Covered',
      vetNotes: 'High energy, strong joints, healthy coat.',
    },
    weightHistory: [
      { weightKg: 25.2, recordedAt: new Date('2026-07-10'), note: 'Intake weigh-in' },
      { weightKg: 26.4, recordedAt: new Date('2026-09-01'), note: 'Mid-summer checkup' },
      { weightKg: 27.0, recordedAt: new Date('2026-10-15'), note: 'Healthy adult target' },
    ],
    medicalLogs: [
      {
        title: 'Annual Wellness & Dental Exam',
        visitType: 'Checkup',
        visitDate: new Date('2026-10-15'),
        vetName: 'Dr. Kavya Rao',
        vetClinic: 'Bengaluru North Vet Care',
        diagnosis: 'Optimal cardiac & dental health',
        prescription: 'Monthly heartworm preventive',
      },
    ],
    vaccinations: [
      {
        vaccineName: 'Rabies Booster',
        administeredDate: new Date('2026-09-12'),
        nextDueDate: new Date('2027-09-12'),
        vetClinic: 'Bengaluru North Vet Care',
        notes: 'Completed annual shot cleanly.',
      },
      {
        vaccineName: 'DHPPiL 7-in-1',
        administeredDate: new Date('2026-08-05'),
        nextDueDate: new Date('2027-08-05'),
        vetClinic: 'Bengaluru North Vet Care',
        notes: 'No adverse reaction.',
      },
    ],
  },
  {
    name: 'Luna',
    breed: 'Persian Cat',
    category: 'Cat',
    age: 1,
    gender: 'Female',
    size: 'Small',
    location: 'Peenya, Bengaluru',
    handle: '@luna.clouds',
    status: 'Available',
    vaccinated: true,
    likesCount: 94,
    caption: 'Fluffy cloud napper looking for a calm window perch and warm sunbeams.',
    image: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=700',
    ownerUsername: 'PetVerse Shelter',
    healthProfile: {
      spayedNeutered: true,
      microchipped: false,
      weightKg: 3.8,
      lastCheckupDate: new Date('2026-10-22'),
      allergies: 'Mild dust sensitivity',
      vetNotes: 'Needs daily brushing; clear eyes and ears.',
    },
    vaccinations: [
      {
        vaccineName: 'FVRCP Core Feline',
        administeredDate: new Date('2026-09-20'),
        nextDueDate: new Date('2027-09-20'),
        vetClinic: 'Peenya Paws Clinic',
        notes: 'Annual feline booster.',
      },
    ],
  },
  {
    name: 'Charlie',
    breed: 'Beagle',
    category: 'Dog',
    age: 3,
    gender: 'Male',
    size: 'Medium',
    location: 'Jalahalli, Bengaluru',
    handle: '@charlie.sniffs',
    status: 'Available',
    vaccinated: true,
    likesCount: 112,
    caption: 'Curious nose, cheerful tail, and fully ready for weekend park adventures.',
    image: 'https://images.unsplash.com/photo-1505628346881-b72b27e84530?w=700',
    ownerUsername: 'PetVerse Shelter',
    healthProfile: {
      spayedNeutered: true,
      microchipped: true,
      weightKg: 12.5,
      lastCheckupDate: new Date('2026-10-10'),
      allergies: 'None known',
      vetNotes: 'Ideal weight; loves scent enrichment games.',
    },
    vaccinations: [
      {
        vaccineName: 'Rabies & DHPPi',
        administeredDate: new Date('2026-08-25'),
        nextDueDate: new Date('2027-08-25'),
        vetClinic: 'Jalahalli Pet Wellness',
        notes: 'Dewormed on same visit.',
      },
    ],
  },
  {
    name: 'Milo',
    breed: 'Orange Cat',
    category: 'Cat',
    age: 2,
    gender: 'Male',
    size: 'Small',
    location: 'Yeshwanthpur, Bengaluru',
    handle: '@milo.ginger',
    status: 'Available',
    vaccinated: true,
    likesCount: 87,
    caption: 'Playful ginger purr-machine who greets everyone at the door.',
    image: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=700',
    ownerUsername: 'PetVerse Shelter',
    healthProfile: {
      spayedNeutered: true,
      microchipped: true,
      weightKg: 4.5,
      lastCheckupDate: new Date('2026-11-01'),
      allergies: 'None known',
      vetNotes: 'Very social; great appetite.',
    },
    vaccinations: [
      {
        vaccineName: 'Rabies + Tricat',
        administeredDate: new Date('2026-10-02'),
        nextDueDate: new Date('2027-10-02'),
        vetClinic: 'Yeshwanthpur Vet Hospital',
        notes: 'Clean dental check.',
      },
    ],
  },
  {
    name: 'Snowy',
    breed: 'White Rabbit',
    category: 'Rabbit',
    age: 1,
    gender: 'Female',
    size: 'Small',
    location: 'Bagalagunte, Bengaluru',
    handle: '@snowy.hops',
    status: 'Available',
    vaccinated: true,
    likesCount: 76,
    caption: 'Gentle marshmallow bunny who enjoys fresh greens and quiet indoor play.',
    image: 'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?w=700',
    ownerUsername: 'PetVerse Shelter',
    healthProfile: {
      spayedNeutered: false,
      microchipped: false,
      weightKg: 1.9,
      lastCheckupDate: new Date('2026-10-18'),
      allergies: 'Avoid sugary treats',
      vetNotes: 'Healthy teeth alignment; thrives on timothy hay.',
    },
    vaccinations: [
      {
        vaccineName: 'RHDV Routine Check',
        administeredDate: new Date('2026-10-18'),
        nextDueDate: new Date('2027-10-18'),
        vetClinic: 'Exotic & Small Pet Clinic',
        notes: 'Nail trim completed.',
      },
    ],
  },
  {
    name: 'Coco',
    breed: 'Shih Tzu',
    category: 'Dog',
    age: 2,
    gender: 'Female',
    size: 'Small',
    location: 'T. Dasarahalli, Bengaluru',
    handle: '@coco.fluff',
    status: 'Available',
    vaccinated: true,
    likesCount: 141,
    caption: 'Cuddly apartment-friendly companion with endless affection to share.',
    image: 'https://images.unsplash.com/photo-1517849845537-4d257902454a?w=700',
    ownerUsername: 'PetVerse Shelter',
    healthProfile: {
      spayedNeutered: true,
      microchipped: true,
      microchipId: 'PV-IND-900188',
      bloodType: 'DEA 1.1+',
      weightKg: 5.4,
      lastCheckupDate: new Date('2026-11-05'),
      allergies: 'Grain-free diet preferred',
      dietPlan: 'Small-breed grain-free kibble + salmon oil',
      medicalConditions: 'None reported',
      insuranceStatus: 'Shelter Covered',
      vetNotes: 'Great apartment dog; calm temperament.',
    },
    weightHistory: [
      { weightKg: 4.9, recordedAt: new Date('2026-08-12'), note: 'Intake checkup' },
      { weightKg: 5.2, recordedAt: new Date('2026-09-28'), note: 'Booster visit' },
      { weightKg: 5.4, recordedAt: new Date('2026-11-05'), note: 'Stable ideal weight' },
    ],
    medicalLogs: [
      {
        title: 'Microchip & Coat Wellness Check',
        visitType: 'Checkup',
        visitDate: new Date('2026-11-05'),
        vetName: 'Dr. Rohan Menon',
        vetClinic: 'T. Dasarahalli Pet Clinic',
        diagnosis: 'Healthy skin & clear eyes',
        prescription: 'Oatmeal shampoo bi-weekly',
      },
    ],
    vaccinations: [
      {
        vaccineName: 'Rabies & 9-in-1',
        administeredDate: new Date('2026-09-28'),
        nextDueDate: new Date('2027-09-28'),
        vetClinic: 'T. Dasarahalli Pet Clinic',
        notes: 'Microchip verified.',
      },
    ],
  },
];

/**
 * Seed starter pets if empty, and backfill starter health/vaccination records on original shelter pets.
 */
export async function seedInitialPets() {
  const count = await Pet.countDocuments();
  if (count === 0) {
    await Pet.insertMany(STARTER_PETS);
    console.log(`Seeded ${STARTER_PETS.length} starter pets into MongoDB.`);
    return;
  }

  // Backfill health & vaccination details onto existing starter pets if not yet populated
  for (const starter of STARTER_PETS) {
    await Pet.updateOne(
      {
        name: starter.name,
        owner: null,
        $or: [
          { vaccinations: { $exists: false } },
          { vaccinations: { $size: 0 } },
          { medicalLogs: { $exists: false } },
          { weightHistory: { $exists: false } },
        ],
      },
      {
        $set: {
          healthProfile: starter.healthProfile,
          vaccinations: starter.vaccinations,
          medicalLogs: starter.medicalLogs || [],
          weightHistory: starter.weightHistory || [],
        },
      }
    );
  }
}
