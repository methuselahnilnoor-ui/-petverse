import express from 'express';
import mongoose from 'mongoose';
import { protect, requireAdmin } from '../middleware/auth.js';
import { AdoptionApplication } from '../models/AdoptionApplication.js';
import { CommunityPost } from '../models/CommunityPost.js';
import { LostFoundReport } from '../models/LostFoundReport.js';
import { Pet } from '../models/Pet.js';
import { User } from '../models/User.js';

const router = express.Router();

router.use(protect, requireAdmin);

/**
 * GET /api/admin/overview
 * Platform-wide real MongoDB analytics for admins.
 */
router.get('/overview', async (_req, res, next) => {
  try {
    const [
      totalUsers,
      totalPets,
      availablePets,
      pendingPets,
      adoptedPets,
      totalApplications,
      pendingApplications,
      approvedApplications,
      activeLostFound,
      reunitedLostFound,
      communityPosts,
    ] = await Promise.all([
      User.countDocuments(),
      Pet.countDocuments(),
      Pet.countDocuments({ status: 'Available' }),
      Pet.countDocuments({ status: 'Pending' }),
      Pet.countDocuments({ status: 'Adopted' }),
      AdoptionApplication.countDocuments(),
      AdoptionApplication.countDocuments({
        status: { $in: ['Pending', 'Under Review', 'Meet & Greet'] },
      }),
      AdoptionApplication.countDocuments({ status: 'Approved' }),
      LostFoundReport.countDocuments({ status: 'Active' }),
      LostFoundReport.countDocuments({ status: 'Reunited' }),
      CommunityPost.countDocuments(),
    ]);

    return res.json({
      stats: {
        totalUsers,
        totalPets,
        availablePets,
        pendingPets,
        adoptedPets,
        totalApplications,
        pendingApplications,
        approvedApplications,
        activeLostFound,
        reunitedLostFound,
        communityPosts,
      },
    });
  } catch (error) {
    return next(error);
  }
});

/**
 * GET /api/admin/analytics
 * Detailed aggregations for Admin Analytics charts, health compliance, and activity trends.
 */
router.get('/analytics', async (_req, res, next) => {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const [
      pets,
      applications,
      reports,
      posts,
      totalUsers,
      recentApps,
      recentReports,
    ] = await Promise.all([
      Pet.find().select('name category status vaccinated healthProfile vaccinations medicalLogs location createdAt'),
      AdoptionApplication.find().select('status createdAt'),
      LostFoundReport.find().select('reportType status location sightings createdAt petName'),
      CommunityPost.find().select('petTag location likes comments createdAt'),
      User.countDocuments(),
      AdoptionApplication.find()
        .populate('pet', 'name')
        .sort({ createdAt: -1 })
        .limit(5)
        .select('fullName status pet createdAt'),
      LostFoundReport.find().sort({ createdAt: -1 }).limit(5).select('petName reportType status location createdAt'),
    ]);

    const categoryMap = {};
    const statusMap = { Available: 0, Pending: 0, Adopted: 0 };
    const locationMap = {};
    let vaccinatedCount = 0;
    let spayedCount = 0;
    let microchippedCount = 0;
    let vetLogCount = 0;

    for (const pet of pets) {
      categoryMap[pet.category] = (categoryMap[pet.category] || 0) + 1;
      statusMap[pet.status] = (statusMap[pet.status] || 0) + 1;
      const area = (pet.location || 'Bengaluru').split(',')[0].trim();
      locationMap[area] = (locationMap[area] || 0) + 1;

      if (pet.vaccinated || pet.vaccinations?.length > 0) vaccinatedCount += 1;
      if (pet.healthProfile?.spayedNeutered) spayedCount += 1;
      if (pet.healthProfile?.microchipped) microchippedCount += 1;
      if (pet.medicalLogs?.length > 0) vetLogCount += 1;
    }

    const funnel = {
      Pending: 0,
      'Under Review': 0,
      'Meet & Greet': 0,
      Approved: 0,
      Rejected: 0,
      Withdrawn: 0,
    };
    for (const app of applications) {
      funnel[app.status] = (funnel[app.status] || 0) + 1;
    }

    let activeLost = 0;
    let activeFound = 0;
    let reunitedCount = 0;
    let totalSightings = 0;
    for (const rep of reports) {
      totalSightings += rep.sightings?.length || 0;
      if (rep.status === 'Reunited') {
        reunitedCount += 1;
      } else if (rep.reportType === 'Lost') {
        activeLost += 1;
      } else {
        activeFound += 1;
      }
      const area = (rep.location || 'Bengaluru').split(',')[0].trim();
      locationMap[area] = (locationMap[area] || 0) + 1;
    }

    // Build 6-month trend buckets
    const monthBuckets = [];
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date();
      d.setDate(1);
      d.setMonth(d.getMonth() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-US', { month: 'short' });
      monthBuckets.push({ key, label, pets: 0, applications: 0, posts: 0 });
    }
    const bucketByKey = Object.fromEntries(monthBuckets.map((b) => [b.key, b]));

    const addToBucket = (items, field) => {
      for (const item of items) {
        const d = new Date(item.createdAt);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        if (bucketByKey[key]) {
          bucketByKey[key][field] += 1;
        }
      }
    };

    addToBucket(pets, 'pets');
    addToBucket(applications, 'applications');
    addToBucket(posts, 'posts');

    const petTotal = pets.length || 1;
    const appTotal = applications.length || 0;
    const reportTotal = reports.length || 0;

    const topLocations = Object.entries(locationMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({ name, count }));

    return res.json({
      analytics: {
        summary: {
          totalUsers,
          totalPets: pets.length,
          totalApplications: appTotal,
          adoptionRate: pets.length ? Math.round((statusMap.Adopted / pets.length) * 100) : 0,
          approvalRate: appTotal ? Math.round((funnel.Approved / appTotal) * 100) : 0,
          reunionRate: reportTotal ? Math.round((reunitedCount / reportTotal) * 100) : 0,
          totalSightings,
          communityEngagement: posts.reduce(
            (sum, p) => sum + (p.likes?.length || 0) + (p.comments?.length || 0),
            0
          ),
        },
        categories: Object.entries(categoryMap).map(([name, count]) => ({ name, count })),
        petStatuses: Object.entries(statusMap).map(([name, count]) => ({ name, count })),
        adoptionFunnel: Object.entries(funnel).map(([stage, count]) => ({ stage, count })),
        lostFoundSummary: {
          activeLost,
          activeFound,
          reunited: reunitedCount,
          totalSightings,
        },
        healthCompliance: {
          vaccinatedPct: Math.round((vaccinatedCount / petTotal) * 100),
          spayedPct: Math.round((spayedCount / petTotal) * 100),
          microchippedPct: Math.round((microchippedCount / petTotal) * 100),
          vetLogPct: Math.round((vetLogCount / petTotal) * 100),
        },
        monthlyTrend: monthBuckets,
        topLocations,
        recentActivity: [
          ...recentApps.map((a) => ({
            id: `app-${a._id}`,
            kind: 'Adoption',
            title: `${a.fullName} → ${a.pet?.name || 'Pet'}`,
            status: a.status,
            createdAt: a.createdAt,
          })),
          ...recentReports.map((r) => ({
            id: `lf-${r._id}`,
            kind: r.reportType,
            title: `${r.petName} (${r.location})`,
            status: r.status,
            createdAt: r.createdAt,
          })),
        ]
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 8),
      },
    });
  } catch (error) {
    return next(error);
  }
});

/**
 * GET /api/admin/moderation
 * Fetch lost-found reports and community posts for admin moderation.
 */
router.get('/moderation', async (_req, res, next) => {
  try {
    const [reports, posts] = await Promise.all([
      LostFoundReport.find().sort({ createdAt: -1 }).limit(30),
      CommunityPost.find().sort({ createdAt: -1 }).limit(30),
    ]);
    return res.json({ reports, posts });
  } catch (error) {
    return next(error);
  }
});

/**
 * PATCH /api/admin/pets/:id/status
 * Quickly moderate or update any pet listing status.
 */
router.patch('/pets/:id/status', async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid pet ID.' });
    }
    const { status } = req.body;
    if (!['Available', 'Pending', 'Adopted'].includes(status)) {
      return res.status(400).json({ message: 'Invalid pet status.' });
    }
    const pet = await Pet.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!pet) {
      return res.status(404).json({ message: 'Pet not found.' });
    }
    return res.json({ pet });
  } catch (error) {
    return next(error);
  }
});

/**
 * GET /api/admin/users
 * List all registered users without password hashes.
 */
router.get('/users', async (_req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    return res.json({ users: users.map((u) => u.toSafeJSON()) });
  } catch (error) {
    return next(error);
  }
});

/**
 * PATCH /api/admin/users/:id/role
 * Update a user's role between 'user' and 'admin'.
 */
router.patch('/users/:id/role', async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid user ID.' });
    }

    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot change your own admin role.' });
    }

    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Role must be user or admin.' });
    }

    const updated = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({ message: 'User not found.' });
    }

    return res.json({ user: updated.toSafeJSON() });
  } catch (error) {
    return next(error);
  }
});

export default router;
