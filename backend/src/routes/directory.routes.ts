import { Router } from 'express';
import { z } from 'zod';
import { optionalAuth, requireAuth, type AuthedRequest } from '../middleware/auth';
import { asyncHandler, validateBody } from '../middleware/validate';
import {
  deleteById,
  findById,
  findOne,
  generateNextCode,
  insertOne,
  listAll,
  updateById,
  writeAuditLog,
} from '../services/dataStore';
import { checkFamilyDuplicates, checkMemberDuplicates } from '../services/duplicate.service';
import { buildFamilyPdfBuffer } from '../services/export.service';
import { normalizePhone } from '../services/otp.service';
import type {
  BloodDonor,
  BusinessListing,
  CommunityEvent,
  Family,
  MatrimonialProfile,
  Member,
  NewsArticle,
  User,
  Village,
} from '../types';

const router = Router();

// Public Dashboard Overview
router.get(
  '/dashboard/overview',
  asyncHandler(async (_req, res) => {
    const [villages, families, members, news, events, matrimonial, businesses, donors] = await Promise.all([
      listAll<Village>('villages'),
      listAll<Family>('families'),
      listAll<Member>('members'),
      listAll<NewsArticle>('news'),
      listAll<CommunityEvent>('events'),
      listAll<MatrimonialProfile>('matrimonialProfiles'),
      listAll<BusinessListing>('businesses'),
      listAll<BloodDonor>('bloodDonors'),
    ]);

    const verifiedFamilies = families.filter((f) => f.verificationStatus === 'verified');
    const villageStats = villages.map((v) => ({
      ...v,
      familyCount: verifiedFamilies.filter((f) => f.villageId === v.id).length,
      memberCount: members.filter((m) => m.villageId === v.id).length,
    }));

    res.json({
      success: true,
      data: {
        stats: {
          totalFamilies: verifiedFamilies.length,
          totalMembers: members.length,
          totalVillages: villages.length,
          totalBloodDonors: donors.filter((d) => d.isAvailable).length,
          totalBusinesses: businesses.filter((b) => b.status === 'verified').length,
          totalMatrimonial: matrimonial.filter((m) => m.status === 'verified' && m.isActive).length,
        },
        featuredFamilies: verifiedFamilies.slice(0, 4),
        villagesPreview: villageStats.slice(0, 6),
        latestNews: news.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).slice(0, 3),
        upcomingEvents: events.filter((e) => e.status === 'upcoming').slice(0, 3),
        matrimonialPreview: matrimonial.filter((m) => m.status === 'verified' && m.isActive).slice(0, 4),
        businessesPreview: businesses.filter((b) => b.status === 'verified').slice(0, 4),
      },
    });
  })
);

// Villages
router.get(
  '/villages',
  asyncHandler(async (req, res) => {
    const q = String(req.query.search || '').toLowerCase().trim();
    const [villages, families, members] = await Promise.all([
      listAll<Village>('villages'),
      listAll<Family>('families'),
      listAll<Member>('members'),
    ]);

    let items = villages.map((v) => ({
      ...v,
      familyCount: families.filter((f) => f.villageId === v.id && f.verificationStatus === 'verified').length,
      memberCount: members.filter((m) => m.villageId === v.id).length,
    }));

    if (q) {
      items = items.filter(
        (v) =>
          v.nameEn.toLowerCase().includes(q) ||
          v.nameGu.includes(q) ||
          v.districtEn.toLowerCase().includes(q) ||
          v.talukaEn.toLowerCase().includes(q)
      );
    }

    res.json({ success: true, data: items });
  })
);

// Duplicate detection endpoints
router.post(
  '/families/check-duplicate',
  asyncHandler(async (req, res) => {
    const matches = await checkFamilyDuplicates(req.body || {});
    res.json({ success: true, data: { hasDuplicates: matches.length > 0, matches } });
  })
);

router.post(
  '/members/check-duplicate',
  asyncHandler(async (req, res) => {
    const matches = await checkMemberDuplicates(req.body || {});
    res.json({ success: true, data: { hasDuplicates: matches.length > 0, matches } });
  })
);

// Families list (search, filter by village & family size, sort, paginate)
router.get(
  '/families',
  optionalAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const search = String(req.query.search || '').toLowerCase().trim();
    const villageId = String(req.query.villageId || '').trim();
    const size = String(req.query.size || '').trim(); // small(1-3), medium(4-6), large(7+)
    const status = String(req.query.status || '').trim();
    const sort = String(req.query.sort || 'newest').trim();
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(100, Math.max(1, Number(req.query.limit || 9)));

    const isAdmin = req.user && ['super_admin', 'village_admin'].includes(req.user.role);
    let rows = await listAll<Family>('families');

    if (!isAdmin) {
      rows = rows.filter((f) => f.verificationStatus === 'verified');
    } else if (status) {
      rows = rows.filter((f) => f.verificationStatus === status);
    }

    if (villageId) rows = rows.filter((f) => f.villageId === villageId);
    if (size === 'small') rows = rows.filter((f) => f.memberCount <= 3);
    if (size === 'medium') rows = rows.filter((f) => f.memberCount >= 4 && f.memberCount <= 6);
    if (size === 'large') rows = rows.filter((f) => f.memberCount >= 7);

    if (search) {
      rows = rows.filter(
        (f) =>
          f.familyId.toLowerCase().includes(search) ||
          f.familyNameEn.toLowerCase().includes(search) ||
          f.familyNameGu.includes(search) ||
          f.headNameEn.toLowerCase().includes(search) ||
          f.headNameGu.includes(search) ||
          f.surnameEn.toLowerCase().includes(search) ||
          f.villageNameEn.toLowerCase().includes(search) ||
          f.villageNameGu.includes(search) ||
          f.currentCityEn.toLowerCase().includes(search)
      );
    }

    if (sort === 'name') rows.sort((a, b) => a.headNameEn.localeCompare(b.headNameEn));
    else if (sort === 'size_desc') rows.sort((a, b) => b.memberCount - a.memberCount);
    else if (sort === 'size_asc') rows.sort((a, b) => a.memberCount - b.memberCount);
    else if (sort === 'village') rows.sort((a, b) => a.villageNameEn.localeCompare(b.villageNameEn));
    else rows.sort((a, b) => b.registrationDate.localeCompare(a.registrationDate));

    const total = rows.length;
    const items = rows.slice((page - 1) * limit, page * limit);
    res.json({
      success: true,
      data: {
        items,
        pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
      },
    });
  })
);

// Single Family Details + members
router.get(
  '/families/:familyId',
  asyncHandler(async (req, res) => {
    const key = req.params.familyId;
    const family = await findOne<Family>('families', (f) => f.familyId === key || f.id === key);
    if (!family) {
      res.status(404).json({ success: false, message: 'Family not found' });
      return;
    }
    const members = (await listAll<Member>('members'))
      .filter((m) => m.familyId === family.familyId)
      .sort((a, b) => a.generation - b.generation || Number(b.isFamilyHead) - Number(a.isFamilyHead));
    res.json({ success: true, data: { family, members } });
  })
);

// Digital Family Tree JSON
router.get(
  '/families/:familyId/tree',
  asyncHandler(async (req, res) => {
    const key = req.params.familyId;
    const family = await findOne<Family>('families', (f) => f.familyId === key || f.id === key);
    if (!family) {
      res.status(404).json({ success: false, message: 'Family not found' });
      return;
    }
    const members = (await listAll<Member>('members'))
      .filter((m) => m.familyId === family.familyId)
      .sort((a, b) => a.generation - b.generation || Number(b.isFamilyHead) - Number(a.isFamilyHead));

    const generationsMap = new Map<number, Member[]>();
    for (const m of members) {
      const gen = m.generation || 1;
      if (!generationsMap.has(gen)) generationsMap.set(gen, []);
      generationsMap.get(gen)!.push(m);
    }

    const generations = Array.from(generationsMap.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([level, nodes]) => ({ level, labelEn: `Generation ${level}`, labelGu: `પેઢી ${level}`, members: nodes }));

    res.json({ success: true, data: { family, generations, totalMembers: members.length } });
  })
);

// Family PDF Export
router.get(
  '/families/:familyId/export-pdf',
  asyncHandler(async (req, res) => {
    const key = req.params.familyId;
    const family = await findOne<Family>('families', (f) => f.familyId === key || f.id === key);
    if (!family) {
      res.status(404).json({ success: false, message: 'Family not found' });
      return;
    }
    const members = (await listAll<Member>('members')).filter((m) => m.familyId === family.familyId);
    const pdfBuffer = await buildFamilyPdfBuffer(family, members);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${family.familyId}-Satapara-Parivar.pdf"`);
    res.send(pdfBuffer);
  })
);

// Create Family (Authenticated Admin or approved member)
const createFamilySchema = z.object({
  headNameEn: z.string().min(2),
  headNameGu: z.string().optional(),
  surnameEn: z.string().default('Satapara'),
  surnameGu: z.string().optional(),
  villageId: z.string().min(1),
  currentCityEn: z.string().min(2),
  currentCityGu: z.string().optional(),
  addressEn: z.string().min(4),
  addressGu: z.string().optional(),
  primaryPhone: z.string().min(8),
  email: z.string().email().optional().or(z.literal('')),
  gotra: z.string().optional(),
  kuldevi: z.string().optional(),
  photoUrl: z.string().optional(),
});

router.post(
  '/families',
  requireAuth,
  validateBody(createFamilySchema),
  asyncHandler(async (req: AuthedRequest, res) => {
    const body = req.body as z.infer<typeof createFamilySchema>;
    const isAdmin = ['super_admin', 'village_admin'].includes(req.user!.role);

    if (!isAdmin && req.user!.familyId) {
      res.status(403).json({
        success: false,
        message: 'You already have your own family registered. You can only edit your own family.',
      });
      return;
    }

    const village = await findById<Village>('villages', body.villageId);
    if (!village) {
      res.status(400).json({ success: false, message: 'Village not found' });
      return;
    }
    const phone = normalizePhone(body.primaryPhone);
    const duplicates = await checkFamilyDuplicates({
      primaryPhone: phone,
      headNameEn: body.headNameEn,
      surnameEn: body.surnameEn,
      villageId: village.id,
    });
    if (duplicates.some((d) => d.type === 'exact_phone')) {
      res.status(409).json({
        success: false,
        message: 'A family with this primary phone already exists.',
        duplicates,
      });
      return;
    }

    const familyId = await generateNextCode('families', 'familyId', 'SP-FAM');
    const headMemberId = await generateNextCode('members', 'memberId', 'SP-MEM');
    const headNameGu = body.headNameGu?.trim() || body.headNameEn;

    const created = await insertOne<Family>('families', {
      familyId,
      familyNameEn: `${body.headNameEn} Family`,
      familyNameGu: `${headNameGu} પરિવાર`,
      surnameEn: body.surnameEn,
      surnameGu: body.surnameGu || 'સાતાપરા',
      headNameEn: body.headNameEn,
      headNameGu,
      headMemberId,
      villageId: village.id,
      villageNameEn: village.nameEn,
      villageNameGu: village.nameGu,
      currentCityEn: body.currentCityEn,
      currentCityGu: body.currentCityGu || body.currentCityEn,
      addressEn: body.addressEn,
      addressGu: body.addressGu || body.addressEn,
      primaryPhone: phone,
      whatsappNumber: `91${phone}`,
      email: body.email || undefined,
      photoUrl: body.photoUrl,
      gotra: body.gotra || 'Kashyap',
      kuldevi: body.kuldevi || 'Maa Umiya (Unjha)',
      memberCount: 1,
      registrationDate: new Date().toISOString().slice(0, 10),
      verificationStatus: isAdmin ? 'verified' : 'pending',
      verifiedBy: isAdmin ? req.user!.fullNameEn : undefined,
      verifiedAt: isAdmin ? new Date().toISOString() : undefined,
    });

    await insertOne<Member>('members', {
      memberId: headMemberId,
      familyId,
      villageId: village.id,
      villageNameEn: village.nameEn,
      villageNameGu: village.nameGu,
      fullNameEn: body.headNameEn,
      fullNameGu: headNameGu,
      relationToHeadEn: 'Family Head',
      relationToHeadGu: 'કુટુંબના મોભી',
      isFamilyHead: true,
      gender: 'male',
      dob: '1985-01-01',
      maritalStatus: 'married',
      bloodGroup: 'Unknown',
      isBloodDonor: false,
      phone,
      whatsappNumber: `91${phone}`,
      email: body.email || undefined,
      currentCityEn: body.currentCityEn,
      currentCityGu: body.currentCityGu || body.currentCityEn,
      isAlive: true,
      generation: 1,
      verificationStatus: isAdmin ? 'verified' : 'pending',
    });

    // Bind newly created family to this member account so they can manage ONLY their own family
    let updatedUser = req.user!;
    if (!isAdmin) {
      const u = await updateById<User>('users', req.user!.id, {
        familyId,
        memberId: headMemberId,
        villageId: village.id,
      });
      if (u) updatedUser = u;
    }

    await writeAuditLog({
      actorId: req.user!.id,
      actorName: req.user!.fullNameEn,
      actorRole: req.user!.role,
      action: 'FAMILY_CREATED',
      entityType: 'Family',
      entityId: familyId,
      details: `Created family ${created.familyNameEn} (${village.nameEn}).`,
    });

    const { passwordHash: _ph, ...safeUser } = updatedUser;
    res.status(201).json({ success: true, data: created, user: safeUser, duplicateWarnings: duplicates });
  })
);

// Update own family (RBAC: member can ONLY edit their own family; admins can edit any)
const updateFamilySchema = z.object({
  headNameEn: z.string().min(2).optional(),
  headNameGu: z.string().optional(),
  villageId: z.string().optional(),
  currentCityEn: z.string().min(2).optional(),
  currentCityGu: z.string().optional(),
  addressEn: z.string().min(4).optional(),
  addressGu: z.string().optional(),
  primaryPhone: z.string().min(8).optional(),
  email: z.string().email().optional().or(z.literal('')),
  gotra: z.string().optional(),
  kuldevi: z.string().optional(),
  photoUrl: z.string().optional(),
});

router.patch(
  '/families/:familyId',
  requireAuth,
  validateBody(updateFamilySchema),
  asyncHandler(async (req: AuthedRequest, res) => {
    const key = req.params.familyId;
    const family = await findOne<Family>('families', (f) => f.familyId === key || f.id === key);
    if (!family) {
      res.status(404).json({ success: false, message: 'Family not found' });
      return;
    }
    const isAdmin = ['super_admin', 'village_admin'].includes(req.user!.role);
    if (!isAdmin && req.user!.familyId !== family.familyId) {
      res.status(403).json({
        success: false,
        message: 'Access denied: You can only edit your own family.',
      });
      return;
    }

    const body = req.body as z.infer<typeof updateFamilySchema>;
    const patch: Partial<Family> = {};

    if (body.headNameEn) {
      patch.headNameEn = body.headNameEn;
      patch.familyNameEn = `${body.headNameEn} Family`;
    }
    if (body.headNameGu !== undefined) {
      patch.headNameGu = body.headNameGu || family.headNameEn;
      patch.familyNameGu = `${body.headNameGu || family.headNameEn} પરિવાર`;
    }
    if (body.villageId) {
      const village = await findById<Village>('villages', body.villageId);
      if (village) {
        patch.villageId = village.id;
        patch.villageNameEn = village.nameEn;
        patch.villageNameGu = village.nameGu;
      }
    }
    if (body.currentCityEn) patch.currentCityEn = body.currentCityEn;
    if (body.currentCityGu !== undefined) patch.currentCityGu = body.currentCityGu;
    if (body.addressEn) patch.addressEn = body.addressEn;
    if (body.addressGu !== undefined) patch.addressGu = body.addressGu;
    if (body.primaryPhone) {
      const phone = normalizePhone(body.primaryPhone);
      patch.primaryPhone = phone;
      patch.whatsappNumber = `91${phone}`;
    }
    if (body.email !== undefined) patch.email = body.email || undefined;
    if (body.gotra !== undefined) patch.gotra = body.gotra;
    if (body.kuldevi !== undefined) patch.kuldevi = body.kuldevi;
    if (body.photoUrl !== undefined) patch.photoUrl = body.photoUrl;

    const updated = await updateById<Family>('families', family.id, patch);
    await writeAuditLog({
      actorId: req.user!.id,
      actorName: req.user!.fullNameEn,
      actorRole: req.user!.role,
      action: 'FAMILY_UPDATED',
      entityType: 'Family',
      entityId: family.familyId,
      details: `Updated own family details.`,
    });
    res.json({ success: true, data: updated });
  })
);

// Members list & single member profile
router.get(
  '/members',
  asyncHandler(async (req, res) => {
    const search = String(req.query.search || '').toLowerCase().trim();
    const familyId = String(req.query.familyId || '').trim();
    const villageId = String(req.query.villageId || '').trim();
    const bloodGroup = String(req.query.bloodGroup || '').trim();

    let rows = await listAll<Member>('members');
    if (familyId) rows = rows.filter((m) => m.familyId === familyId);
    if (villageId) rows = rows.filter((m) => m.villageId === villageId);
    if (bloodGroup) rows = rows.filter((m) => m.bloodGroup === bloodGroup);
    if (search) {
      rows = rows.filter(
        (m) =>
          m.memberId.toLowerCase().includes(search) ||
          m.fullNameEn.toLowerCase().includes(search) ||
          m.fullNameGu.includes(search) ||
          (m.occupationEn || '').toLowerCase().includes(search) ||
          (m.educationEn || '').toLowerCase().includes(search) ||
          m.villageNameEn.toLowerCase().includes(search)
      );
    }
    res.json({ success: true, data: rows });
  })
);

router.get(
  '/members/:memberId',
  asyncHandler(async (req, res) => {
    const key = req.params.memberId;
    const member = await findOne<Member>('members', (m) => m.memberId === key || m.id === key);
    if (!member) {
      res.status(404).json({ success: false, message: 'Member not found' });
      return;
    }
    const family = await findOne<Family>('families', (f) => f.familyId === member.familyId);
    const siblings = (await listAll<Member>('members')).filter(
      (m) => m.familyId === member.familyId && m.memberId !== member.memberId
    );
    res.json({ success: true, data: { member, family, familyMembers: siblings } });
  })
);

const createMemberSchema = z.object({
  familyId: z.string().min(1),
  fullNameEn: z.string().min(2),
  fullNameGu: z.string().optional(),
  relationToHeadEn: z.string().min(2),
  relationToHeadGu: z.string().optional(),
  gender: z.enum(['male', 'female', 'other']),
  dob: z.string().min(4),
  fatherNameEn: z.string().optional(),
  motherNameEn: z.string().optional(),
  maritalStatus: z.enum(['single', 'married', 'widowed', 'divorced']).default('single'),
  educationEn: z.string().optional(),
  occupationEn: z.string().optional(),
  businessName: z.string().optional(),
  bloodGroup: z.enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown']).default('Unknown'),
  isBloodDonor: z.boolean().default(false),
  phone: z.string().optional(),
  generation: z.number().min(1).max(6).default(2),
  parentMemberId: z.string().optional(),
});

router.post(
  '/members',
  requireAuth,
  validateBody(createMemberSchema),
  asyncHandler(async (req: AuthedRequest, res) => {
    const body = req.body as z.infer<typeof createMemberSchema>;
    const family = await findOne<Family>('families', (f) => f.familyId === body.familyId || f.id === body.familyId);
    if (!family) {
      res.status(404).json({ success: false, message: 'Family not found' });
      return;
    }

    const isAdmin = ['super_admin', 'village_admin'].includes(req.user!.role);
    if (!isAdmin && req.user!.familyId !== family.familyId) {
      res.status(403).json({ success: false, message: 'You can only add members to your own family.' });
      return;
    }

    const duplicates = await checkMemberDuplicates({
      phone: body.phone,
      fullNameEn: body.fullNameEn,
      dob: body.dob,
      familyId: family.familyId,
    });
    if (duplicates.some((d) => d.confidence === 'high')) {
      res.status(409).json({ success: false, message: 'Possible duplicate member detected.', duplicates });
      return;
    }

    const memberId = await generateNextCode('members', 'memberId', 'SP-MEM');
    const created = await insertOne<Member>('members', {
      memberId,
      familyId: family.familyId,
      villageId: family.villageId,
      villageNameEn: family.villageNameEn,
      villageNameGu: family.villageNameGu,
      fullNameEn: body.fullNameEn,
      fullNameGu: body.fullNameGu || body.fullNameEn,
      relationToHeadEn: body.relationToHeadEn,
      relationToHeadGu: body.relationToHeadGu || body.relationToHeadEn,
      isFamilyHead: false,
      gender: body.gender,
      dob: body.dob,
      fatherNameEn: body.fatherNameEn,
      motherNameEn: body.motherNameEn,
      maritalStatus: body.maritalStatus,
      educationEn: body.educationEn,
      occupationEn: body.occupationEn,
      businessName: body.businessName,
      bloodGroup: body.bloodGroup,
      isBloodDonor: body.isBloodDonor,
      phone: body.phone ? normalizePhone(body.phone) : undefined,
      whatsappNumber: body.phone ? `91${normalizePhone(body.phone)}` : undefined,
      currentCityEn: family.currentCityEn,
      currentCityGu: family.currentCityGu,
      isAlive: true,
      generation: body.generation,
      parentMemberId: body.parentMemberId || family.headMemberId,
      verificationStatus: isAdmin ? 'verified' : 'pending',
    });

    const familyMembers = (await listAll<Member>('members')).filter((m) => m.familyId === family.familyId);
    await updateById<Family>('families', family.id, { memberCount: familyMembers.length });

    if (body.isBloodDonor && body.bloodGroup !== 'Unknown' && body.phone) {
      const donorId = await generateNextCode('bloodDonors', 'donorId', 'SP-BLD', 3);
      const age = Math.max(18, new Date().getFullYear() - Number(body.dob.slice(0, 4)));
      await insertOne<BloodDonor>('bloodDonors', {
        donorId,
        memberId,
        fullNameEn: body.fullNameEn,
        fullNameGu: body.fullNameGu || body.fullNameEn,
        bloodGroup: body.bloodGroup,
        gender: body.gender,
        age,
        villageId: family.villageId,
        villageNameEn: family.villageNameEn,
        villageNameGu: family.villageNameGu,
        cityEn: family.currentCityEn,
        cityGu: family.currentCityGu,
        phone: normalizePhone(body.phone),
        whatsappNumber: `91${normalizePhone(body.phone)}`,
        isAvailable: true,
        totalDonations: 0,
      });
    }

    res.status(201).json({ success: true, data: created });
  })
);

// Update own family member (RBAC: member can ONLY edit members of their own family)
const updateMemberSchema = z.object({
  fullNameEn: z.string().min(2).optional(),
  fullNameGu: z.string().optional(),
  relationToHeadEn: z.string().min(2).optional(),
  relationToHeadGu: z.string().optional(),
  gender: z.enum(['male', 'female', 'other']).optional(),
  dob: z.string().optional(),
  maritalStatus: z.enum(['single', 'married', 'widowed', 'divorced']).optional(),
  educationEn: z.string().optional(),
  occupationEn: z.string().optional(),
  businessName: z.string().optional(),
  bloodGroup: z.enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown']).optional(),
  isBloodDonor: z.boolean().optional(),
  phone: z.string().optional(),
  generation: z.number().min(1).max(6).optional(),
});

router.patch(
  '/members/:memberId',
  requireAuth,
  validateBody(updateMemberSchema),
  asyncHandler(async (req: AuthedRequest, res) => {
    const key = req.params.memberId;
    const member = await findOne<Member>('members', (m) => m.memberId === key || m.id === key);
    if (!member) {
      res.status(404).json({ success: false, message: 'Member not found' });
      return;
    }
    const isAdmin = ['super_admin', 'village_admin'].includes(req.user!.role);
    if (!isAdmin && req.user!.familyId !== member.familyId) {
      res.status(403).json({
        success: false,
        message: 'Access denied: You can only edit members of your own family.',
      });
      return;
    }
    const body = req.body as z.infer<typeof updateMemberSchema>;
    const patch: Partial<Member> = { ...body };
    if (body.phone !== undefined) {
      patch.phone = body.phone ? normalizePhone(body.phone) : undefined;
      patch.whatsappNumber = body.phone ? `91${normalizePhone(body.phone)}` : undefined;
    }
    const updated = await updateById<Member>('members', member.id, patch);
    res.json({ success: true, data: updated });
  })
);

// Delete own family member (RBAC: member can ONLY delete non-head members of their own family)
router.delete(
  '/members/:memberId',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const key = req.params.memberId;
    const member = await findOne<Member>('members', (m) => m.memberId === key || m.id === key);
    if (!member) {
      res.status(404).json({ success: false, message: 'Member not found' });
      return;
    }
    const isAdmin = ['super_admin', 'village_admin'].includes(req.user!.role);
    if (!isAdmin && req.user!.familyId !== member.familyId) {
      res.status(403).json({
        success: false,
        message: 'Access denied: You can only remove members from your own family.',
      });
      return;
    }
    if (!isAdmin && member.isFamilyHead) {
      res.status(403).json({
        success: false,
        message: 'Cannot remove the Family Head. You can edit their details instead.',
      });
      return;
    }
    await deleteById('members', member.id);
    const family = await findOne<Family>('families', (f) => f.familyId === member.familyId);
    if (family) {
      const remaining = (await listAll<Member>('members')).filter((m) => m.familyId === family.familyId);
      await updateById<Family>('families', family.id, { memberCount: remaining.length });
    }
    res.json({ success: true, message: 'Member removed from your family.' });
  })
);

export default router;
