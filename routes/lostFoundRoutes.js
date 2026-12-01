import express from 'express';
import mongoose from 'mongoose';
import { protect } from '../middleware/auth.js';
import { LostFoundReport } from '../models/LostFoundReport.js';
import { escapeRegex } from '../utils/regex.js';

const router = express.Router();

/**
 * GET /api/lost-found
 * List lost and found pet reports with search and status filters.
 */
router.get('/', async (req, res, next) => {
  try {
    const { reportType = 'All', status = 'All', search = '' } = req.query;
    const filter = {};

    if (reportType && reportType !== 'All') {
      filter.reportType = reportType;
    }
    if (status && status !== 'All') {
      filter.status = status;
    }

    const trimmed = String(search).trim();
    if (trimmed) {
      const pattern = new RegExp(escapeRegex(trimmed), 'i');
      filter.$or = [
        { petName: pattern },
        { breed: pattern },
        { location: pattern },
        { color: pattern },
      ];
    }

    const reports = await LostFoundReport.find(filter).sort({ createdAt: -1 });
    return res.json({ reports });
  } catch (error) {
    return next(error);
  }
});

const NEIGHBORHOOD_COORDS = [
  { match: /dasarahalli/i, lat: 13.0439, lng: 77.513 },
  { match: /peenya/i, lat: 13.0329, lng: 77.5273 },
  { match: /jalahalli/i, lat: 13.0504, lng: 77.5474 },
  { match: /yeshwanthpur/i, lat: 13.0285, lng: 77.5409 },
  { match: /bagalagunte/i, lat: 13.0584, lng: 77.5037 },
  { match: /hebbal/i, lat: 13.0358, lng: 77.597 },
  { match: /malleshwaram/i, lat: 13.0055, lng: 77.5692 },
  { match: /indiranagar/i, lat: 12.9784, lng: 77.6408 },
  { match: /koramangala/i, lat: 12.9352, lng: 77.6245 },
];

function inferCoordinates(location, lat, lng) {
  const parsedLat = Number(lat);
  const parsedLng = Number(lng);
  if (Number.isFinite(parsedLat) && Number.isFinite(parsedLng) && parsedLat !== 0 && parsedLng !== 0) {
    return { lat: parsedLat, lng: parsedLng };
  }
  const matched = NEIGHBORHOOD_COORDS.find((item) => item.match.test(String(location || '')));
  if (matched) {
    return { lat: matched.lat, lng: matched.lng };
  }
  return { lat: 13.0439, lng: 77.513 };
}

/**
 * POST /api/lost-found
 * Create a lost or found pet alert with map coordinates.
 */
router.post('/', protect, async (req, res, next) => {
  try {
    const {
      reportType,
      petName,
      species = 'Dog',
      breed = 'Unknown',
      color = '',
      location,
      lat,
      lng,
      lastSeenDate,
      description,
      contactName,
      contactPhone,
      rewardOffered = '',
      microchipNumber = '',
      image = '',
    } = req.body;

    if (
      !reportType ||
      !petName ||
      !location ||
      !lastSeenDate ||
      !description ||
      !contactName ||
      !contactPhone
    ) {
      return res.status(400).json({
        message: 'Please complete all required Lost & Found fields.',
      });
    }

    const coordinates = inferCoordinates(location, lat, lng);

    const report = await LostFoundReport.create({
      reportType,
      petName: String(petName).trim(),
      species,
      breed: String(breed || 'Unknown').trim(),
      color: String(color || '').trim(),
      location: String(location).trim(),
      coordinates,
      lastSeenDate: new Date(lastSeenDate),
      description: String(description).trim(),
      contactName: String(contactName).trim(),
      contactPhone: String(contactPhone).trim(),
      rewardOffered: String(rewardOffered || '').trim(),
      microchipNumber: String(microchipNumber || '').trim(),
      image: String(image || '').trim(),
      reporter: req.user._id,
      reporterUsername: req.user.username,
    });

    return res.status(201).json({ report });
  } catch (error) {
    return next(error);
  }
});

/**
 * POST /api/lost-found/:id/sightings
 * Log a community sighting pin onto an active Lost & Found alert.
 */
router.post('/:id/sightings', protect, async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid report ID.' });
    }

    const report = await LostFoundReport.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ message: 'Report not found.' });
    }

    const { note, location = report.location, lat, lng, sightedAt } = req.body;
    if (!String(note || '').trim()) {
      return res.status(400).json({ message: 'Please describe the sighting.' });
    }

    const coords = inferCoordinates(
      location,
      lat ?? report.coordinates?.lat,
      lng ?? report.coordinates?.lng
    );

    report.sightings.push({
      reporter: req.user._id,
      reporterUsername: req.user.username,
      note: String(note).trim(),
      location: String(location || report.location).trim(),
      lat: coords.lat,
      lng: coords.lng,
      sightedAt: sightedAt ? new Date(sightedAt) : new Date(),
    });

    await report.save();
    return res.status(201).json({ report });
  } catch (error) {
    return next(error);
  }
});

/**
 * PATCH /api/lost-found/:id/status
 * Toggle report status between Active and Reunited (reporter or admin).
 */
router.patch('/:id/status', protect, async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid report ID.' });
    }

    const report = await LostFoundReport.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ message: 'Report not found.' });
    }

    const isReporter = report.reporter && report.reporter.toString() === req.user._id.toString();
    if (!isReporter && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only the reporter or admin can update this alert.' });
    }

    report.status = req.body.status === 'Active' ? 'Active' : 'Reunited';
    await report.save();
    return res.json({ report });
  } catch (error) {
    return next(error);
  }
});

/**
 * DELETE /api/lost-found/:id
 * Delete a lost & found report (reporter or admin).
 */
router.delete('/:id', protect, async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid report ID.' });
    }

    const report = await LostFoundReport.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ message: 'Report not found.' });
    }

    const isReporter = report.reporter && report.reporter.toString() === req.user._id.toString();
    if (!isReporter && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only the reporter or admin can delete this alert.' });
    }

    await report.deleteOne();
    return res.json({ ok: true, id: req.params.id });
  } catch (error) {
    return next(error);
  }
});

export default router;
