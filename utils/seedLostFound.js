import { LostFoundReport } from '../models/LostFoundReport.js';

const STARTER_REPORTS = [
  {
    reportType: 'Lost',
    petName: 'Bruno',
    species: 'Dog',
    breed: 'Indie Mix',
    color: 'Golden Brown · Red Collar',
    location: 'T. Dasarahalli Metro Station, Bengaluru',
    coordinates: { lat: 13.0437, lng: 77.5129 },
    lastSeenDate: new Date('2026-11-28'),
    description:
      'Friendly medium-sized indie boy wearing a red reflective collar with a bell. Responds to "Bruno" and treats.',
    contactName: 'PetVerse Alert Desk',
    contactPhone: '+91 98450 11223',
    rewardOffered: '₹3,000 Gratitude Reward',
    image: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=700',
    status: 'Active',
    reporterUsername: 'PetVerse Shelter',
  },
  {
    reportType: 'Found',
    petName: 'Calico Kitten (Found)',
    species: 'Cat',
    breed: 'Domestic Shorthair',
    color: 'Tricolor · Lavender Ribbon',
    location: 'Peenya Industrial Area Phase 2, Bengaluru',
    coordinates: { lat: 13.0329, lng: 77.5273 },
    lastSeenDate: new Date('2026-11-29'),
    description:
      'Sweet young calico kitten found near Peenya 2nd Stage bakery. Very calm, litter-trained, currently fostered safely.',
    contactName: 'Ananya K.',
    contactPhone: '+91 98801 44556',
    image: 'https://images.unsplash.com/photo-1574158622682-e40e69881006?w=700',
    status: 'Active',
    reporterUsername: 'PetVerse Shelter',
  },
  {
    reportType: 'Lost',
    petName: 'Pepper',
    species: 'Dog',
    breed: 'Pug',
    color: 'Fawn · Black Mask',
    location: 'Jalahalli Cross Circle, Bengaluru',
    coordinates: { lat: 13.0488, lng: 77.5424 },
    lastSeenDate: new Date('2026-11-22'),
    description:
      'Spotted near Jalahalli park by a PetVerse neighbor and safely reunited with family the same evening!',
    contactName: 'Karthik R.',
    contactPhone: '+91 99002 77889',
    image: 'https://images.unsplash.com/photo-1517423440428-a5a00ad493e8?w=700',
    status: 'Reunited',
    reporterUsername: 'PetVerse Shelter',
  },
];

/**
 * Seed initial Lost & Found map alerts when the collection is empty.
 */
export async function seedInitialLostFound() {
  const count = await LostFoundReport.countDocuments();
  if (count === 0) {
    await LostFoundReport.insertMany(STARTER_REPORTS);
    console.log(`Seeded ${STARTER_REPORTS.length} starter Lost & Found alerts into MongoDB.`);
  }
}
