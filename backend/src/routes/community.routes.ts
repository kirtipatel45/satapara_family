import { Router } from 'express';
import { z } from 'zod';
import { optionalAuth, requireAuth, type AuthedRequest } from '../middleware/auth';
import { asyncHandler, validateBody } from '../middleware/validate';
import { findById, generateNextCode, insertOne, listAll, updateById } from '../services/dataStore';
import type {
  BloodDonor,
  BusinessListing,
  CommunityEvent,
  ContactMessage,
  EducationCareer,
  GalleryItem,
  MatrimonialProfile,
  NewsArticle,
  Village,
} from '../types';

const router = Router();

// Matrimonial
router.get(
  '/matrimonial',
  optionalAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const gender = String(req.query.gender || '').trim();
    const villageId = String(req.query.villageId || '').trim();
    const search = String(req.query.search || '').toLowerCase().trim();
    const isAdmin = req.user && ['super_admin', 'village_admin'].includes(req.user.role);

    let items = await listAll<MatrimonialProfile>('matrimonialProfiles');
    if (!isAdmin) items = items.filter((p) => p.status === 'verified' && p.isActive);
    if (gender) items = items.filter((p) => p.gender === gender);
    if (villageId) items = items.filter((p) => p.villageId === villageId);
    if (search) {
      items = items.filter(
        (p) =>
          p.fullNameEn.toLowerCase().includes(search) ||
          p.educationEn.toLowerCase().includes(search) ||
          p.occupationEn.toLowerCase().includes(search) ||
          p.currentCityEn.toLowerCase().includes(search)
      );
    }
    res.json({ success: true, data: items });
  })
);

router.post(
  '/matrimonial',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const village = await findById<Village>('villages', String(req.body.villageId || 'vil-unjha'));
    const profileId = await generateNextCode('matrimonialProfiles', 'profileId', 'SP-MAT', 3);
    const created = await insertOne<MatrimonialProfile>('matrimonialProfiles', {
      ...req.body,
      profileId,
      fullNameGu: req.body.fullNameGu || req.body.fullNameEn,
      educationGu: req.body.educationGu || req.body.educationEn,
      occupationGu: req.body.occupationGu || req.body.occupationEn,
      currentCityGu: req.body.currentCityGu || req.body.currentCityEn,
      villageId: village?.id || 'vil-unjha',
      villageNameEn: village?.nameEn || 'Unjha',
      villageNameGu: village?.nameGu || 'ઊંઝા',
      status: req.user!.role === 'super_admin' ? 'verified' : 'pending',
      isActive: true,
    });
    res.status(201).json({ success: true, data: created });
  })
);

// Education & Career
router.get(
  '/education',
  asyncHandler(async (req, res) => {
    const category = String(req.query.category || '').trim();
    let items = await listAll<EducationCareer>('educationItems');
    if (category) items = items.filter((i) => i.category === category);
    res.json({ success: true, data: items });
  })
);

// Business Directory
router.get(
  '/businesses',
  optionalAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const search = String(req.query.search || '').toLowerCase().trim();
    const category = String(req.query.category || '').toLowerCase().trim();
    const villageId = String(req.query.villageId || '').trim();
    const isAdmin = req.user && ['super_admin', 'village_admin'].includes(req.user.role);

    let items = await listAll<BusinessListing>('businesses');
    if (!isAdmin) items = items.filter((b) => b.status === 'verified');
    if (villageId) items = items.filter((b) => b.villageId === villageId);
    if (category) items = items.filter((b) => b.categoryEn.toLowerCase().includes(category));
    if (search) {
      items = items.filter(
        (b) =>
          b.businessNameEn.toLowerCase().includes(search) ||
          b.businessNameGu.includes(search) ||
          b.ownerNameEn.toLowerCase().includes(search) ||
          b.categoryEn.toLowerCase().includes(search) ||
          b.cityEn.toLowerCase().includes(search)
      );
    }
    res.json({ success: true, data: items });
  })
);

router.post(
  '/businesses',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const village = await findById<Village>('villages', String(req.body.villageId || 'vil-unjha'));
    const businessId = await generateNextCode('businesses', 'businessId', 'SP-BIZ', 3);
    const created = await insertOne<BusinessListing>('businesses', {
      ...req.body,
      businessId,
      ownerNameGu: req.body.ownerNameGu || req.body.ownerNameEn,
      businessNameGu: req.body.businessNameGu || req.body.businessNameEn,
      categoryGu: req.body.categoryGu || req.body.categoryEn,
      taglineGu: req.body.taglineGu || req.body.taglineEn || '',
      descriptionGu: req.body.descriptionGu || req.body.descriptionEn,
      cityGu: req.body.cityGu || req.body.cityEn,
      addressGu: req.body.addressGu || req.body.addressEn,
      villageId: village?.id || 'vil-unjha',
      villageNameEn: village?.nameEn || 'Unjha',
      villageNameGu: village?.nameGu || 'ઊંઝા',
      isFeatured: false,
      status: req.user!.role === 'super_admin' ? 'verified' : 'pending',
    });
    res.status(201).json({ success: true, data: created });
  })
);

// Blood Donors
router.get(
  '/blood-donors',
  asyncHandler(async (req, res) => {
    const bloodGroup = String(req.query.bloodGroup || '').trim();
    const villageId = String(req.query.villageId || '').trim();
    const availableOnly = req.query.available === 'true';
    const search = String(req.query.search || '').toLowerCase().trim();

    let items = await listAll<BloodDonor>('bloodDonors');
    if (bloodGroup) items = items.filter((d) => d.bloodGroup === bloodGroup);
    if (villageId) items = items.filter((d) => d.villageId === villageId);
    if (availableOnly) items = items.filter((d) => d.isAvailable);
    if (search) {
      items = items.filter(
        (d) =>
          d.fullNameEn.toLowerCase().includes(search) ||
          d.cityEn.toLowerCase().includes(search) ||
          d.villageNameEn.toLowerCase().includes(search)
      );
    }
    res.json({ success: true, data: items });
  })
);

// News
router.get(
  '/news',
  asyncHandler(async (req, res) => {
    const category = String(req.query.category || '').trim();
    let items = await listAll<NewsArticle>('news');
    if (category) items = items.filter((n) => n.category === category);
    items.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
    res.json({ success: true, data: items });
  })
);

// Events
router.get(
  '/events',
  asyncHandler(async (req, res) => {
    const status = String(req.query.status || '').trim();
    let items = await listAll<CommunityEvent>('events');
    if (status) items = items.filter((e) => e.status === status);
    items.sort((a, b) => a.eventDate.localeCompare(b.eventDate));
    res.json({ success: true, data: items });
  })
);

router.post(
  '/events/:id/rsvp',
  asyncHandler(async (req, res) => {
    const ev = await findById<CommunityEvent>('events', req.params.id);
    if (!ev) {
      res.status(404).json({ success: false, message: 'Event not found' });
      return;
    }
    const updated = await updateById<CommunityEvent>('events', ev.id, {
      registeredCount: (ev.registeredCount || 0) + 1,
    });
    res.json({ success: true, data: updated, message: 'RSVP confirmed! See you at the gathering.' });
  })
);

// Gallery
router.get(
  '/gallery',
  asyncHandler(async (req, res) => {
    const category = String(req.query.category || '').trim();
    let items = await listAll<GalleryItem>('gallery');
    if (category) items = items.filter((g) => g.category === category);
    res.json({ success: true, data: items });
  })
);

// Contact Us
const contactSchema = z.object({
  name: z.string().min(2),
  phone: z.string().min(8),
  email: z.string().email().optional().or(z.literal('')),
  village: z.string().optional(),
  subject: z.string().min(3),
  message: z.string().min(8),
});

router.post(
  '/contact',
  validateBody(contactSchema),
  asyncHandler(async (req, res) => {
    const created = await insertOne<ContactMessage>('messages', {
      ...req.body,
      email: req.body.email || undefined,
      status: 'new',
    });
    res.status(201).json({
      success: true,
      message: 'Thank you! Your message has been received by Satapara Parivar Office.',
      data: created,
    });
  })
);

export default router;
