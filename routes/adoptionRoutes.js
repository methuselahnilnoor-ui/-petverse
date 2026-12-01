import express from 'express';
import mongoose from 'mongoose';
import { protect } from '../middleware/auth.js';
import { AdoptionApplication } from '../models/AdoptionApplication.js';
import { Pet } from '../models/Pet.js';

const router = express.Router();

const ACTIVE_STATUSES = ['Pending', 'Under Review', 'Meet & Greet'];

/**
 * POST /api/adoptions
 * Submit an adoption application for an available pet.
 */
router.post('/', protect, async (req, res, next) => {
  try {
    const {
      petId,
      fullName,
      email,
      phone,
      city = 'T. Dasarahalli, Bengaluru',
      housingType = 'Apartment',
      hasOtherPets = false,
      experience = '',
      reason,
    } = req.body;

    if (!petId || !mongoose.Types.ObjectId.isValid(petId)) {
      return res.status(400).json({ message: 'A valid petId is required.' });
    }

    const pet = await Pet.findById(petId);
    if (!pet) {
      return res.status(404).json({ message: 'Pet not found.' });
    }

    if (pet.status === 'Adopted') {
      return res.status(400).json({ message: `${pet.name} has already been adopted.` });
    }

    if (pet.owner && pet.owner.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot submit an adoption application for your own listing.' });
    }

    const duplicate = await AdoptionApplication.findOne({
      pet: pet._id,
      applicant: req.user._id,
      status: { $in: ACTIVE_STATUSES },
    });
    if (duplicate) {
      return res.status(409).json({
        message: `You already have an active adoption application for ${pet.name}.`,
      });
    }

    const applicantName = String(fullName || req.user.username).trim();
    const application = await AdoptionApplication.create({
      pet: pet._id,
      applicant: req.user._id,
      petOwner: pet.owner || null,
      fullName: applicantName,
      email: String(email || req.user.email).trim().toLowerCase(),
      phone: String(phone || '').trim(),
      city: String(city || 'T. Dasarahalli, Bengaluru').trim(),
      housingType,
      hasOtherPets: Boolean(hasOtherPets),
      experience: String(experience || '').trim(),
      reason: String(reason || '').trim(),
      timeline: [
        {
          status: 'Pending',
          note: `Application submitted for ${pet.name}.`,
          updatedBy: req.user.username,
        },
      ],
    });

    const populated = await application.populate('pet', 'name breed category image status location ownerUsername');
    return res.status(201).json({ application: populated });
  } catch (error) {
    return next(error);
  }
});

/**
 * GET /api/adoptions/mine
 * List all adoption applications submitted by the authenticated user.
 */
router.get('/mine', protect, async (req, res, next) => {
  try {
    const applications = await AdoptionApplication.find({ applicant: req.user._id })
      .populate('pet', 'name breed category image status location ownerUsername')
      .sort({ createdAt: -1 });
    return res.json({ applications });
  } catch (error) {
    return next(error);
  }
});

/**
 * GET /api/adoptions/incoming
 * List adoption applications for pets owned by the user (or all applications for admins).
 */
router.get('/incoming', protect, async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { petOwner: req.user._id };
    const applications = await AdoptionApplication.find(filter)
      .populate('pet', 'name breed category image status location')
      .populate('applicant', 'username email phone location')
      .sort({ createdAt: -1 });
    return res.json({ applications });
  } catch (error) {
    return next(error);
  }
});

/**
 * GET /api/adoptions/:id
 * Fetch detailed tracking timeline for a single adoption application.
 */
router.get('/:id', protect, async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid application ID.' });
    }

    const application = await AdoptionApplication.findById(req.params.id)
      .populate('pet', 'name breed category image status location ownerUsername')
      .populate('applicant', 'username email phone location');

    if (!application) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    const isApplicant = application.applicant?._id?.toString() === req.user._id.toString();
    const isOwner = application.petOwner && application.petOwner.toString() === req.user._id.toString();
    if (!isApplicant && !isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to view this application.' });
    }

    return res.json({ application });
  } catch (error) {
    return next(error);
  }
});

/**
 * PATCH /api/adoptions/:id/withdraw
 * Allow an applicant to withdraw their active application.
 */
router.patch('/:id/withdraw', protect, async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid application ID.' });
    }

    const application = await AdoptionApplication.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    if (application.applicant.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only withdraw your own application.' });
    }

    if (!ACTIVE_STATUSES.includes(application.status)) {
      return res.status(400).json({ message: 'Only active applications can be withdrawn.' });
    }

    application.status = 'Withdrawn';
    application.timeline.push({
      status: 'Withdrawn',
      note: 'Application withdrawn by the applicant.',
      updatedBy: req.user.username,
    });
    await application.save();

    const remainingActive = await AdoptionApplication.countDocuments({
      pet: application.pet,
      status: { $in: ['Under Review', 'Meet & Greet'] },
    });
    if (remainingActive === 0) {
      await Pet.findOneAndUpdate({ _id: application.pet, status: 'Pending' }, { status: 'Available' });
    }

    const populated = await application.populate('pet', 'name breed category image status location ownerUsername');
    return res.json({ application: populated });
  } catch (error) {
    return next(error);
  }
});

/**
 * PATCH /api/adoptions/:id/status
 * Update application status (pet owner or admin only) and sync pet adoption status.
 */
router.patch('/:id/status', protect, async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid application ID.' });
    }

    const { status, reviewerNote = '', meetAndGreetDate = null, meetAndGreetLocation = '' } = req.body;
    if (!['Under Review', 'Meet & Greet', 'Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status value.' });
    }

    const application = await AdoptionApplication.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    const isOwner =
      application.petOwner && application.petOwner.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({
        message: 'Only the pet owner or an admin can review this application.',
      });
    }

    const cleanNote = String(reviewerNote).trim();
    application.status = status;
    if (cleanNote) {
      application.reviewerNote = cleanNote;
    }

    if (status === 'Meet & Greet') {
      if (meetAndGreetDate) {
        application.meetAndGreetDate = new Date(meetAndGreetDate);
      }
      if (meetAndGreetLocation) {
        application.meetAndGreetLocation = String(meetAndGreetLocation).trim();
      }
    }

    const defaultNotes = {
      'Under Review': 'Application moved to review by shelter/owner.',
      'Meet & Greet': application.meetAndGreetDate
        ? `Meet & Greet scheduled for ${new Date(application.meetAndGreetDate).toLocaleString()}.`
        : 'Applicant invited for Meet & Greet.',
      Approved: 'Application approved! Welcome to your new best friend.',
      Rejected: 'Application was not selected at this time.',
    };

    application.timeline.push({
      status,
      note: cleanNote || defaultNotes[status],
      updatedBy: req.user.username,
    });
    await application.save();

    if (status === 'Approved') {
      await Pet.findByIdAndUpdate(application.pet, { status: 'Adopted' });
      const competing = await AdoptionApplication.find({
        pet: application.pet,
        _id: { $ne: application._id },
        status: { $in: ACTIVE_STATUSES },
      });
      for (const other of competing) {
        other.status = 'Rejected';
        other.reviewerNote = 'Another applicant was approved for this pet.';
        other.timeline.push({
          status: 'Rejected',
          note: 'Another applicant was approved for this pet.',
          updatedBy: req.user.username,
        });
        await other.save();
      }
    } else if (status === 'Under Review' || status === 'Meet & Greet') {
      await Pet.findOneAndUpdate(
        { _id: application.pet, status: 'Available' },
        { status: 'Pending' }
      );
    } else if (status === 'Rejected') {
      const remainingActive = await AdoptionApplication.countDocuments({
        pet: application.pet,
        status: { $in: ['Under Review', 'Meet & Greet'] },
      });
      if (remainingActive === 0) {
        await Pet.findOneAndUpdate({ _id: application.pet, status: 'Pending' }, { status: 'Available' });
      }
    }

    const populated = await application.populate([
      { path: 'pet', select: 'name breed category image status location ownerUsername' },
      { path: 'applicant', select: 'username email phone location' },
    ]);

    return res.json({ application: populated });
  } catch (error) {
    return next(error);
  }
});

export default router;
