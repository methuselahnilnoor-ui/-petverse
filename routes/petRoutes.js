import express from 'express';
import mongoose from 'mongoose';
import { protect } from '../middleware/auth.js';
import { Pet } from '../models/Pet.js';
import { escapeRegex } from '../utils/regex.js';

const router = express.Router();

const SORT_MAP = {
  newest: { createdAt: -1 },
  popular: { likesCount: -1, createdAt: -1 },
  age_asc: { age: 1, createdAt: -1 },
  age_desc: { age: -1, createdAt: -1 },
};

function buildHandle(name) {
  const slug = String(name || 'pet')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 16);
  return `@${slug || 'pet'}.petverse`;
}

function canManagePet(pet, user) {
  if (!user) return false;
  if (user.role === 'admin') return true;
  return Boolean(pet.owner && pet.owner.toString() === user._id.toString());
}

/**
 * GET /api/pets
 * Search, filter, and sort pets stored in MongoDB.
 */
router.get('/', async (req, res, next) => {
  try {
    const { search = '', category = 'All', status = 'All', sort = 'newest', mine } = req.query;
    const filter = {};

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (status && status !== 'All') {
      filter.status = status;
    }

    if (mine && mongoose.Types.ObjectId.isValid(String(mine))) {
      filter.owner = mine;
    }

    const trimmedSearch = String(search).trim();
    if (trimmedSearch) {
      const pattern = new RegExp(escapeRegex(trimmedSearch), 'i');
      filter.$or = [{ name: pattern }, { breed: pattern }, { location: pattern }];
    }

    const sortOrder = SORT_MAP[sort] || SORT_MAP.newest;
    const pets = await Pet.find(filter).sort(sortOrder);
    return res.json({ pets });
  } catch (error) {
    return next(error);
  }
});

/**
 * GET /api/pets/:id
 * Fetch a single pet by MongoDB ObjectId.
 */
router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid pet ID.' });
    }
    const pet = await Pet.findById(req.params.id);
    if (!pet) {
      return res.status(404).json({ message: 'Pet not found.' });
    }
    return res.json({ pet });
  } catch (error) {
    return next(error);
  }
});

/**
 * POST /api/pets
 * Add a new pet listing owned by the authenticated user.
 */
router.post('/', protect, async (req, res, next) => {
  try {
    const {
      name,
      breed,
      category,
      age,
      gender = 'Unknown',
      size = 'Medium',
      location = 'T. Dasarahalli, Bengaluru',
      caption = 'Looking for a loving forever home.',
      image,
      vaccinated = true,
    } = req.body;

    if (!name || !breed || !category || age === undefined || !image) {
      return res.status(400).json({
        message: 'Name, breed, category, age, and image are required.',
      });
    }

    const pet = await Pet.create({
      name: String(name).trim(),
      breed: String(breed).trim(),
      category,
      age: Number(age),
      gender,
      size,
      location: String(location || 'T. Dasarahalli, Bengaluru').trim(),
      handle: buildHandle(name),
      caption: String(caption || 'Looking for a loving forever home.').trim(),
      image: String(image).trim(),
      vaccinated: Boolean(vaccinated),
      owner: req.user._id,
      ownerUsername: req.user.username,
    });

    return res.status(201).json({ pet });
  } catch (error) {
    return next(error);
  }
});

/**
 * PUT /api/pets/:id
 * Update an existing pet listing (owner or admin only).
 */
router.put('/:id', protect, async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid pet ID.' });
    }

    const pet = await Pet.findById(req.params.id);
    if (!pet) {
      return res.status(404).json({ message: 'Pet not found.' });
    }

    if (!canManagePet(pet, req.user)) {
      return res.status(403).json({
        message: 'You can only edit pet listings that you created.',
      });
    }

    const editableFields = [
      'name',
      'breed',
      'category',
      'age',
      'gender',
      'size',
      'location',
      'caption',
      'image',
      'status',
      'vaccinated',
    ];

    for (const field of editableFields) {
      if (req.body[field] !== undefined) {
        pet[field] = field === 'age' ? Number(req.body[field]) : req.body[field];
      }
    }

    await pet.save();
    return res.json({ pet });
  } catch (error) {
    return next(error);
  }
});

/**
 * PUT /api/pets/:id/health
 * Update a pet's health summary (spayed/neutered, microchipped, weight, allergies, vet notes).
 */
router.put('/:id/health', protect, async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid pet ID.' });
    }

    const pet = await Pet.findById(req.params.id);
    if (!pet) {
      return res.status(404).json({ message: 'Pet not found.' });
    }
    if (!canManagePet(pet, req.user)) {
      return res.status(403).json({ message: 'Only the pet owner or admin can update health records.' });
    }

    const current = pet.healthProfile || {};
    const nextWeight =
      req.body.weightKg !== undefined && req.body.weightKg !== ''
        ? Number(req.body.weightKg)
        : current.weightKg;

    pet.healthProfile = {
      spayedNeutered:
        req.body.spayedNeutered !== undefined
          ? Boolean(req.body.spayedNeutered)
          : current.spayedNeutered,
      microchipped:
        req.body.microchipped !== undefined
          ? Boolean(req.body.microchipped)
          : current.microchipped,
      microchipId:
        req.body.microchipId !== undefined
          ? String(req.body.microchipId).trim()
          : current.microchipId || '',
      bloodType:
        req.body.bloodType !== undefined
          ? String(req.body.bloodType).trim()
          : current.bloodType || '',
      weightKg: nextWeight,
      lastCheckupDate: req.body.lastCheckupDate
        ? new Date(req.body.lastCheckupDate)
        : current.lastCheckupDate,
      allergies:
        req.body.allergies !== undefined ? String(req.body.allergies).trim() : current.allergies,
      dietPlan:
        req.body.dietPlan !== undefined ? String(req.body.dietPlan).trim() : current.dietPlan || '',
      medicalConditions:
        req.body.medicalConditions !== undefined
          ? String(req.body.medicalConditions).trim()
          : current.medicalConditions || 'None reported',
      insuranceStatus:
        req.body.insuranceStatus !== undefined
          ? String(req.body.insuranceStatus).trim()
          : current.insuranceStatus || 'Shelter Covered',
      vetNotes:
        req.body.vetNotes !== undefined ? String(req.body.vetNotes).trim() : current.vetNotes,
    };

    if (
      typeof nextWeight === 'number' &&
      !Number.isNaN(nextWeight) &&
      nextWeight > 0 &&
      (nextWeight !== current.weightKg || !pet.weightHistory?.length)
    ) {
      pet.weightHistory.push({
        weightKg: nextWeight,
        recordedAt: new Date(),
        note: req.body.weightNote ? String(req.body.weightNote).trim() : 'Profile checkup',
      });
    }

    await pet.save();
    return res.json({ pet });
  } catch (error) {
    return next(error);
  }
});

/**
 * POST /api/pets/:id/vaccinations
 * Add a vaccination record to a pet.
 */
router.post('/:id/vaccinations', protect, async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid pet ID.' });
    }

    const pet = await Pet.findById(req.params.id);
    if (!pet) {
      return res.status(404).json({ message: 'Pet not found.' });
    }
    if (!canManagePet(pet, req.user)) {
      return res.status(403).json({ message: 'Only the pet owner or admin can add vaccinations.' });
    }

    const { vaccineName, administeredDate, nextDueDate, vetClinic, notes } = req.body;
    if (!vaccineName || !administeredDate) {
      return res.status(400).json({ message: 'Vaccine name and date are required.' });
    }

    pet.vaccinations.push({
      vaccineName: String(vaccineName).trim(),
      administeredDate: new Date(administeredDate),
      nextDueDate: nextDueDate ? new Date(nextDueDate) : null,
      vetClinic: String(vetClinic || 'Local Veterinary Clinic').trim(),
      notes: String(notes || '').trim(),
    });
    pet.vaccinated = true;

    await pet.save();
    return res.status(201).json({ pet });
  } catch (error) {
    return next(error);
  }
});

/**
 * DELETE /api/pets/:id/vaccinations/:recordId
 * Remove a vaccination record from a pet.
 */
router.delete('/:id/vaccinations/:recordId', protect, async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid pet ID.' });
    }

    const pet = await Pet.findById(req.params.id);
    if (!pet) {
      return res.status(404).json({ message: 'Pet not found.' });
    }
    if (!canManagePet(pet, req.user)) {
      return res.status(403).json({ message: 'Only the pet owner or admin can remove vaccinations.' });
    }

    pet.vaccinations = pet.vaccinations.filter(
      (rec) => rec._id.toString() !== req.params.recordId
    );
    await pet.save();
    return res.json({ pet });
  } catch (error) {
    return next(error);
  }
});

/**
 * POST /api/pets/:id/medical-logs
 * Add a veterinary visit / medical log entry to a pet.
 */
router.post('/:id/medical-logs', protect, async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid pet ID.' });
    }

    const pet = await Pet.findById(req.params.id);
    if (!pet) {
      return res.status(404).json({ message: 'Pet not found.' });
    }
    if (!canManagePet(pet, req.user)) {
      return res.status(403).json({ message: 'Only the pet owner or admin can add medical logs.' });
    }

    const {
      title,
      visitType = 'Checkup',
      visitDate,
      vetName = '',
      vetClinic = 'T. Dasarahalli Pet Clinic',
      diagnosis = '',
      prescription = '',
      nextFollowUpDate = null,
    } = req.body;

    if (!title || !visitDate) {
      return res.status(400).json({ message: 'Visit title and date are required.' });
    }

    pet.medicalLogs.push({
      title: String(title).trim(),
      visitType,
      visitDate: new Date(visitDate),
      vetName: String(vetName).trim(),
      vetClinic: String(vetClinic || 'T. Dasarahalli Pet Clinic').trim(),
      diagnosis: String(diagnosis).trim(),
      prescription: String(prescription).trim(),
      nextFollowUpDate: nextFollowUpDate ? new Date(nextFollowUpDate) : null,
    });

    if (!pet.healthProfile) pet.healthProfile = {};
    pet.healthProfile.lastCheckupDate = new Date(visitDate);

    await pet.save();
    return res.status(201).json({ pet });
  } catch (error) {
    return next(error);
  }
});

/**
 * DELETE /api/pets/:id/medical-logs/:logId
 * Remove a medical log entry from a pet.
 */
router.delete('/:id/medical-logs/:logId', protect, async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid pet ID.' });
    }

    const pet = await Pet.findById(req.params.id);
    if (!pet) {
      return res.status(404).json({ message: 'Pet not found.' });
    }
    if (!canManagePet(pet, req.user)) {
      return res.status(403).json({ message: 'Only the pet owner or admin can remove medical logs.' });
    }

    pet.medicalLogs = pet.medicalLogs.filter((log) => log._id.toString() !== req.params.logId);
    await pet.save();
    return res.json({ pet });
  } catch (error) {
    return next(error);
  }
});

/**
 * DELETE /api/pets/:id
 * Delete a pet listing (owner or admin only).
 */
router.delete('/:id', protect, async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid pet ID.' });
    }

    const pet = await Pet.findById(req.params.id);
    if (!pet) {
      return res.status(404).json({ message: 'Pet not found.' });
    }

    if (!canManagePet(pet, req.user)) {
      return res.status(403).json({
        message: 'You can only delete pet listings that you created.',
      });
    }

    await pet.deleteOne();
    return res.json({ ok: true, id: req.params.id });
  } catch (error) {
    return next(error);
  }
});

export default router;
