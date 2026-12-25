import { Router } from 'express';
import multer from 'multer';
import { requireAuth, requireRole, type AuthedRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/validate';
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
import { checkFamilyDuplicates } from '../services/duplicate.service';
import { buildFamiliesExcelBuffer, parseFamiliesExcelBuffer } from '../services/export.service';
import { sendPushNotification } from '../services/push.service';
import type {
  AuditLog,
  BloodDonor,
  BusinessListing,
  CommunityEvent,
  ContactMessage,
  EducationCareer,
  Family,
  GalleryItem,
  MatrimonialProfile,
  Member,
  NewsArticle,
  NotificationRecord,
  User,
  Village,
} from '../types';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

router.use(requireAuth, requireRole('super_admin', 'village_admin'));

// Analytics Dashboard
router.get(
  '/analytics',
  asyncHandler(async (_req, res) => {
    const [villages, families, members, users, donors, businesses, matrimonial, events, messages] = await Promise.all([
      listAll<Village>('villages'),
      listAll<Family>('families'),
      listAll<Member>('members'),
      listAll<User>('users'),
      listAll<BloodDonor>('bloodDonors'),
      listAll<BusinessListing>('businesses'),
      listAll<MatrimonialProfile>('matrimonialProfiles'),
      listAll<CommunityEvent>('events'),
      listAll<ContactMessage>('messages'),
    ]);

    const byVillage = villages
      .map((v) => ({
        name: v.nameEn,
        families: families.filter((f) => f.villageId === v.id).length,
        members: members.filter((m) => m.villageId === v.id).length,
      }))
      .sort((a, b) => b.families - a.families);

    const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
    const byBloodGroup = bloodGroups.map((bg) => ({
      group: bg,
      count: members.filter((m) => m.bloodGroup === bg).length,
      donors: donors.filter((d) => d.bloodGroup === bg && d.isAvailable).length,
    }));

    const growthTrend = [
      { month: 'Jul', families: 2, members: 8 },
      { month: 'Aug', families: 3, members: 12 },
      { month: 'Sep', families: 4, members: 15 },
      { month: 'Oct', families: 5, members: 19 },
      { month: 'Nov', families: 5, members: 22 },
      { month: 'Dec', families: families.length, members: members.length },
    ];

    res.json({
      success: true,
      data: {
        kpis: {
          totalFamilies: families.length,
          verifiedFamilies: families.filter((f) => f.verificationStatus === 'verified').length,
          pendingApprovals: users.filter((u) => u.status === 'pending_approval').length,
          totalMembers: members.length,
          totalVillages: villages.length,
          totalDonors: donors.length,
          totalBusinesses: businesses.length,
          totalMatrimonial: matrimonial.length,
          upcomingEvents: events.filter((e) => e.status === 'upcoming').length,
          unreadMessages: messages.filter((m) => m.status === 'new').length,
        },
        byVillage,
        byBloodGroup,
        growthTrend,
        genderBreakdown: [
          { name: 'Male', value: members.filter((m) => m.gender === 'male').length },
          { name: 'Female', value: members.filter((m) => m.gender === 'female').length },
        ],
      },
    });
  })
);

// Pending Approvals + duplicate warnings
router.get(
  '/approvals',
  asyncHandler(async (_req, res) => {
    const [users, families] = await Promise.all([listAll<User>('users'), listAll<Family>('families')]);
    const pendingUsers = users.filter((u) => u.status === 'pending_approval');

    const enriched = await Promise.all(
      pendingUsers.map(async (u) => {
        const family = families.find((f) => f.familyId === u.familyId) || null;
        const duplicates = family
          ? await checkFamilyDuplicates({
              primaryPhone: family.primaryPhone,
              headNameEn: family.headNameEn,
              villageId: family.villageId,
              excludeFamilyId: family.familyId,
            })
          : [];
        const { passwordHash: _p, ...safeUser } = u;
        return { user: safeUser, family, duplicates };
      })
    );

    res.json({ success: true, data: enriched });
  })
);

router.post(
  '/approvals/:userId/decision',
  asyncHandler(async (req: AuthedRequest, res) => {
    const { decision, reason } = req.body as { decision: 'approve' | 'reject'; reason?: string };
    const user = await findById<User>('users', req.params.userId);
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }
    const approved = decision === 'approve';
    await updateById<User>('users', user.id, {
      status: approved ? 'approved' : 'rejected',
      rejectionReason: approved ? undefined : reason || 'Verification unsuccessful',
    });

    if (user.familyId) {
      const fam = await findOne<Family>('families', (f) => f.familyId === user.familyId);
      if (fam) {
        await updateById<Family>('families', fam.id, {
          verificationStatus: approved ? 'verified' : 'rejected',
          verifiedBy: req.user!.fullNameEn,
          verifiedAt: new Date().toISOString(),
          rejectionReason: approved ? undefined : reason,
        });
      }
    }

    if (user.memberId) {
      const mem = await findOne<Member>('members', (m) => m.memberId === user.memberId);
      if (mem) {
        await updateById<Member>('members', mem.id, { verificationStatus: approved ? 'verified' : 'rejected' });
      }
    }

    await writeAuditLog({
      actorId: req.user!.id,
      actorName: req.user!.fullNameEn,
      actorRole: req.user!.role,
      action: approved ? 'REGISTRATION_APPROVED' : 'REGISTRATION_REJECTED',
      entityType: 'User',
      entityId: user.id,
      details: `${approved ? 'Approved' : 'Rejected'} ${user.fullNameEn} (${user.familyId || user.phone}).`,
    });

    res.json({ success: true, message: approved ? 'Account & Family approved!' : 'Registration rejected.' });
  })
);

// Verify/update/delete Family
router.patch(
  '/families/:id',
  asyncHandler(async (req: AuthedRequest, res) => {
    const fam = await findOne<Family>('families', (f) => f.id === req.params.id || f.familyId === req.params.id);
    if (!fam) {
      res.status(404).json({ success: false, message: 'Family not found' });
      return;
    }
    const updated = await updateById<Family>('families', fam.id, req.body);
    await writeAuditLog({
      actorId: req.user!.id,
      actorName: req.user!.fullNameEn,
      actorRole: req.user!.role,
      action: 'FAMILY_UPDATED',
      entityType: 'Family',
      entityId: fam.familyId,
      details: `Updated family record (${req.body.verificationStatus || 'details'}).`,
    });
    res.json({ success: true, data: updated });
  })
);

router.delete(
  '/families/:id',
  asyncHandler(async (req: AuthedRequest, res) => {
    const fam = await findOne<Family>('families', (f) => f.id === req.params.id || f.familyId === req.params.id);
    if (!fam) {
      res.status(404).json({ success: false, message: 'Family not found' });
      return;
    }
    await deleteById('families', fam.id);
    await writeAuditLog({
      actorId: req.user!.id,
      actorName: req.user!.fullNameEn,
      actorRole: req.user!.role,
      action: 'FAMILY_DELETED',
      entityType: 'Family',
      entityId: fam.familyId,
      details: `Removed family ${fam.familyNameEn}.`,
    });
    res.json({ success: true, message: 'Family deleted' });
  })
);

// Villages CRUD
router.post(
  '/villages',
  asyncHandler(async (req: AuthedRequest, res) => {
    const created = await insertOne<Village>('villages', {
      ...req.body,
      stateEn: req.body.stateEn || 'Gujarat',
      stateGu: req.body.stateGu || 'ગુજરાત',
      isActive: true,
    });
    await writeAuditLog({
      actorId: req.user!.id,
      actorName: req.user!.fullNameEn,
      actorRole: req.user!.role,
      action: 'VILLAGE_CREATED',
      entityType: 'Village',
      entityId: created.id,
      details: `Added village ${created.nameEn}.`,
    });
    res.status(201).json({ success: true, data: created });
  })
);

router.delete(
  '/villages/:id',
  asyncHandler(async (req, res) => {
    await deleteById('villages', req.params.id);
    res.json({ success: true });
  })
);

// Verify Matrimonial / Business
router.patch(
  '/matrimonial/:id',
  asyncHandler(async (req, res) => {
    const updated = await updateById<MatrimonialProfile>('matrimonialProfiles', req.params.id, req.body);
    res.json({ success: true, data: updated });
  })
);

router.patch(
  '/businesses/:id',
  asyncHandler(async (req, res) => {
    const updated = await updateById<BusinessListing>('businesses', req.params.id, req.body);
    res.json({ success: true, data: updated });
  })
);

// News, Events, Gallery, Education Management
router.post(
  '/news',
  asyncHandler(async (req: AuthedRequest, res) => {
    const slug = `${String(req.body.titleEn || 'news').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`;
    const created = await insertOne<NewsArticle>('news', {
      ...req.body,
      slug,
      authorName: req.user!.fullNameEn,
      publishedAt: new Date().toISOString(),
      views: 0,
    });
    res.status(201).json({ success: true, data: created });
  })
);

router.delete('/news/:id', asyncHandler(async (req, res) => {
  await deleteById('news', req.params.id);
  res.json({ success: true });
}));

router.post(
  '/events',
  asyncHandler(async (req, res) => {
    const created = await insertOne<CommunityEvent>('events', {
      ...req.body,
      registeredCount: 0,
      status: req.body.status || 'upcoming',
    });
    res.status(201).json({ success: true, data: created });
  })
);

router.delete('/events/:id', asyncHandler(async (req, res) => {
  await deleteById('events', req.params.id);
  res.json({ success: true });
}));

router.post(
  '/gallery',
  asyncHandler(async (req, res) => {
    const created = await insertOne<GalleryItem>('gallery', req.body);
    res.status(201).json({ success: true, data: created });
  })
);

router.post(
  '/education',
  asyncHandler(async (req, res) => {
    const created = await insertOne<EducationCareer>('educationItems', {
      ...req.body,
      status: 'verified',
    });
    res.status(201).json({ success: true, data: created });
  })
);

// Messages
router.get('/messages', asyncHandler(async (_req, res) => {
  const items = await listAll<ContactMessage>('messages');
  res.json({ success: true, data: items });
}));

router.patch('/messages/:id', asyncHandler(async (req, res) => {
  const updated = await updateById<ContactMessage>('messages', req.params.id, req.body);
  res.json({ success: true, data: updated });
}));

// Push Notifications Broadcast
router.get('/notifications', asyncHandler(async (_req, res) => {
  const items = await listAll<NotificationRecord>('notifications');
  res.json({ success: true, data: items });
}));

router.post(
  '/notifications/broadcast',
  asyncHandler(async (req: AuthedRequest, res) => {
    const { titleEn, titleGu, bodyEn, bodyGu, channel, audience, targetFilter } = req.body;
    const families = await listAll<Family>('families');
    const donors = await listAll<BloodDonor>('bloodDonors');

    let recipientCount = families.length;
    if (audience === 'blood_group' && targetFilter) {
      recipientCount = donors.filter((d) => d.bloodGroup === targetFilter).length;
    } else if (audience === 'village' && targetFilter) {
      recipientCount = families.filter((f) => f.villageId === targetFilter).length;
    }

    const pushResult = await sendPushNotification({ titleEn, titleGu, bodyEn, bodyGu, audience, targetFilter });
    const record = await insertOne<NotificationRecord>('notifications', {
      titleEn,
      titleGu: titleGu || titleEn,
      bodyEn,
      bodyGu: bodyGu || bodyEn,
      channel: channel || 'push',
      audience: audience || 'all',
      targetFilter,
      sentBy: req.user!.fullNameEn,
      recipientCount,
      deliveryStatus: pushResult.deliveryStatus,
    });

    await writeAuditLog({
      actorId: req.user!.id,
      actorName: req.user!.fullNameEn,
      actorRole: req.user!.role,
      action: 'NOTIFICATION_BROADCAST',
      entityType: 'Notification',
      entityId: record.id,
      details: `Sent "${titleEn}" to ${recipientCount} recipients via ${record.channel}.`,
    });

    res.status(201).json({ success: true, data: record });
  })
);

// Audit Logs
router.get('/audit-logs', asyncHandler(async (_req, res) => {
  const items = await listAll<AuditLog>('auditLogs');
  items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.json({ success: true, data: items });
}));

// Excel Export & Import
router.get(
  '/exports/families-excel',
  asyncHandler(async (_req, res) => {
    const [families, members] = await Promise.all([listAll<Family>('families'), listAll<Member>('members')]);
    const buffer = buildFamiliesExcelBuffer(families, members);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="Satapara-Parivar-Directory.xlsx"');
    res.send(buffer);
  })
);

router.post(
  '/imports/families-excel',
  upload.single('file'),
  asyncHandler(async (req: AuthedRequest, res) => {
    if (!req.file) {
      res.status(400).json({ success: false, message: 'Excel file is required' });
      return;
    }
    const rows = parseFamiliesExcelBuffer(req.file.buffer);
    const villages = await listAll<Village>('villages');
    let imported = 0;
    let skipped = 0;

    for (const row of rows) {
      const headNameEn = String(row['Head Name (EN)'] || row.headNameEn || '').trim();
      const phone = String(row['Phone'] || row.primaryPhone || '').replace(/\D/g, '').slice(-10);
      if (!headNameEn || !phone) {
        skipped++;
        continue;
      }
      const dupes = await checkFamilyDuplicates({ primaryPhone: phone, headNameEn });
      if (dupes.some((d) => d.type === 'exact_phone')) {
        skipped++;
        continue;
      }
      const villageName = String(row['Village'] || row.villageNameEn || 'Unjha').toLowerCase();
      const village = villages.find((v) => v.nameEn.toLowerCase() === villageName) || villages[0];
      const familyId = await generateNextCode('families', 'familyId', 'SP-FAM');
      await insertOne<Family>('families', {
        familyId,
        familyNameEn: String(row['Family Name (EN)'] || `${headNameEn} Family`),
        familyNameGu: String(row['Family Name (GU)'] || `${headNameEn} પરિવાર`),
        surnameEn: String(row['Surname'] || 'Satapara'),
        surnameGu: 'સાતાપરા',
        headNameEn,
        headNameGu: headNameEn,
        villageId: village.id,
        villageNameEn: village.nameEn,
        villageNameGu: village.nameGu,
        currentCityEn: String(row['Current City'] || village.nameEn),
        currentCityGu: village.nameGu,
        addressEn: String(row['Address'] || village.nameEn),
        addressGu: String(row['Address'] || village.nameGu),
        primaryPhone: phone,
        memberCount: Number(row['Members'] || 1),
        registrationDate: new Date().toISOString().slice(0, 10),
        verificationStatus: 'verified',
        verifiedBy: req.user!.fullNameEn,
      });
      imported++;
    }

    res.json({ success: true, data: { imported, skipped, totalRows: rows.length } });
  })
);

export default router;
