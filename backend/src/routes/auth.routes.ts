import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { requireAuth, signToken, type AuthedRequest } from '../middleware/auth';
import { asyncHandler, validateBody } from '../middleware/validate';
import {
  findOne,
  generateNextCode,
  insertOne,
  updateById,
  writeAuditLog,
} from '../services/dataStore';
import { issueOtp, normalizePhone, verifyOtp } from '../services/otp.service';
import { checkFamilyDuplicates } from '../services/duplicate.service';
import type { Family, Member, User, Village } from '../types';

const router = Router();

const sendOtpSchema = z.object({
  phone: z.string().min(8).max(16),
  purpose: z.enum(['login', 'register', 'reset']).default('login'),
});

const verifyOtpLoginSchema = z.object({
  phone: z.string().min(8).max(16),
  otp: z.string().length(6),
});

const loginSchema = z.object({
  phone: z.string().min(8).max(32),
  password: z.string().min(4),
});

const registerSchema = z.object({
  phone: z.string().min(10).max(16),
  password: z.string().min(6),
  fullNameEn: z.string().min(2),
  fullNameGu: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
  otp: z.string().length(6).optional().or(z.literal('')),
  villageId: z.string().optional(),
  currentCityEn: z.string().optional(),
  currentCityGu: z.string().optional(),
  addressEn: z.string().optional(),
  addressGu: z.string().optional(),
  surnameEn: z.string().default('Satapara'),
  surnameGu: z.string().optional(),
  gotra: z.string().optional(),
  bloodGroup: z.enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown']).default('Unknown'),
  dob: z.string().default('1990-01-01'),
  gender: z.enum(['male', 'female', 'other']).default('male'),
});

function sanitizeUser(u: User) {
  const { passwordHash: _ph, ...safe } = u;
  return safe;
}

router.post(
  '/send-otp',
  validateBody(sendOtpSchema),
  asyncHandler(async (req, res) => {
    const { phone, purpose } = req.body as z.infer<typeof sendOtpSchema>;
    const normalized = normalizePhone(phone);
    if (purpose === 'register') {
      const existing = await findOne<User>('users', (u) => normalizePhone(u.phone) === normalized);
      if (existing) {
        res.status(409).json({
          success: false,
          message: 'This mobile number is already registered. Please sign in instead.',
        });
        return;
      }
    }
    const result = await issueOtp(phone, purpose);
    res.json({
      success: true,
      message: 'OTP sent successfully',
      data: result,
    });
  })
);

router.post(
  '/verify-otp-login',
  validateBody(verifyOtpLoginSchema),
  asyncHandler(async (req, res) => {
    const { phone, otp } = req.body as z.infer<typeof verifyOtpLoginSchema>;
    const ok = await verifyOtp(phone, otp, 'login');
    if (!ok) {
      res.status(400).json({ success: false, message: 'Invalid or expired OTP code' });
      return;
    }
    const normalized = normalizePhone(phone);
    const user = await findOne<User>('users', (u) => normalizePhone(u.phone) === normalized);
    if (!user) {
      res.status(404).json({ success: false, message: 'No account found for this mobile number' });
      return;
    }
    if (user.status === 'pending_approval') {
      res.status(403).json({
        success: false,
        code: 'PENDING_APPROVAL',
        message: 'Your registration is verified and awaiting Super Admin approval.',
      });
      return;
    }
    if (user.status !== 'approved') {
      res.status(403).json({
        success: false,
        message: `Your account status is ${user.status}. Please contact Parivar Admin.`,
      });
      return;
    }
    await updateById<User>('users', user.id, { lastLoginAt: new Date().toISOString() });
    const token = signToken(user);
    res.json({ success: true, data: { token, user: sanitizeUser(user) } });
  })
);

router.post(
  '/login',
  validateBody(loginSchema),
  asyncHandler(async (req, res) => {
    const { phone, password } = req.body as z.infer<typeof loginSchema>;
    const normalized = normalizePhone(phone);
    const emailQuery = phone.toLowerCase().trim();
    const user = await findOne<User>(
      'users',
      (u) => normalizePhone(u.phone) === normalized || (Boolean(u.email) && u.email!.toLowerCase() === emailQuery)
    );
    if (!user) {
      res.status(401).json({ success: false, message: 'Invalid mobile/email or password' });
      return;
    }
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ success: false, message: 'Invalid mobile/email or password' });
      return;
    }
    if (user.status === 'pending_approval') {
      res.status(403).json({
        success: false,
        code: 'PENDING_APPROVAL',
        message: 'Your account is pending admin approval. You will be notified once activated.',
      });
      return;
    }
    if (user.status !== 'approved') {
      res.status(403).json({ success: false, message: `Account is ${user.status}.` });
      return;
    }
    await updateById<User>('users', user.id, { lastLoginAt: new Date().toISOString() });
    const token = signToken(user);
    res.json({ success: true, data: { token, user: sanitizeUser(user) } });
  })
);

router.post(
  '/register',
  validateBody(registerSchema),
  asyncHandler(async (req, res) => {
    const body = req.body as z.infer<typeof registerSchema>;
    const phone = normalizePhone(body.phone);
    let phoneVerified = false;

    if (body.otp) {
      const otpValid = await verifyOtp(phone, body.otp, 'register');
      if (!otpValid) {
        res.status(400).json({ success: false, message: 'Invalid or expired OTP.' });
        return;
      }
      phoneVerified = true;
    }

    const existing = await findOne<User>('users', (u) => normalizePhone(u.phone) === phone);
    if (existing) {
      res.status(409).json({ success: false, message: 'This mobile number is already registered. Please sign in.' });
      return;
    }

    const fullNameGu = body.fullNameGu?.trim() || body.fullNameEn;
    let familyId: string | undefined;
    let memberId: string | undefined;
    let villageId: string | undefined;
    let duplicates: Awaited<ReturnType<typeof checkFamilyDuplicates>> = [];

    // Optionally create the family record if village & address are provided during registration
    if (body.villageId && body.addressEn && body.addressEn.trim().length >= 4) {
      const village = await findOne<Village>('villages', (v) => v.id === body.villageId);
      if (village) {
        villageId = village.id;
        duplicates = await checkFamilyDuplicates({
          primaryPhone: phone,
          headNameEn: body.fullNameEn,
          surnameEn: body.surnameEn,
          villageId: village.id,
        });

        familyId = await generateNextCode('families', 'familyId', 'SP-FAM');
        memberId = await generateNextCode('members', 'memberId', 'SP-MEM');
        const surnameGu = body.surnameGu?.trim() || (body.surnameEn.toLowerCase() === 'satapara' ? 'સાતાપરા' : body.surnameEn);
        const cityEn = body.currentCityEn?.trim() || village.nameEn;

        await insertOne<Family>('families', {
          familyId,
          familyNameEn: `${body.fullNameEn} Family`,
          familyNameGu: `${fullNameGu} પરિવાર`,
          surnameEn: body.surnameEn,
          surnameGu,
          headNameEn: body.fullNameEn,
          headNameGu: fullNameGu,
          headMemberId: memberId,
          villageId: village.id,
          villageNameEn: village.nameEn,
          villageNameGu: village.nameGu,
          currentCityEn: cityEn,
          currentCityGu: body.currentCityGu || cityEn,
          addressEn: body.addressEn.trim(),
          addressGu: body.addressGu || body.addressEn.trim(),
          primaryPhone: phone,
          whatsappNumber: `91${phone}`,
          email: body.email || undefined,
          gotra: body.gotra || 'Kashyap',
          kuldevi: 'Maa Umiya (Unjha)',
          memberCount: 1,
          registrationDate: new Date().toISOString().slice(0, 10),
          verificationStatus: 'pending',
        });

        await insertOne<Member>('members', {
          memberId,
          familyId,
          villageId: village.id,
          villageNameEn: village.nameEn,
          villageNameGu: village.nameGu,
          fullNameEn: body.fullNameEn,
          fullNameGu,
          relationToHeadEn: 'Family Head',
          relationToHeadGu: 'કુટુંબના મોભી',
          isFamilyHead: true,
          gender: body.gender,
          dob: body.dob,
          maritalStatus: 'married',
          bloodGroup: body.bloodGroup,
          isBloodDonor: false,
          phone,
          whatsappNumber: `91${phone}`,
          email: body.email || undefined,
          currentCityEn: cityEn,
          currentCityGu: body.currentCityGu || cityEn,
          isAlive: true,
          generation: 1,
          verificationStatus: 'pending',
        });
      }
    }

    const passwordHash = await bcrypt.hash(body.password, 10);
    const user = await insertOne<User>('users', {
      phone,
      email: body.email || undefined,
      passwordHash,
      fullNameEn: body.fullNameEn,
      fullNameGu,
      role: 'member',
      status: 'approved', // Immediate login so member can add & manage their own family only
      phoneVerified,
      familyId,
      memberId,
      villageId,
    });

    const token = signToken(user);

    await writeAuditLog({
      actorId: user.id,
      actorName: user.fullNameEn,
      actorRole: 'member',
      action: 'MEMBER_REGISTERED',
      entityType: 'User',
      entityId: user.id,
      details: `Member registered (role: member). Family created: ${familyId || 'none yet'}.`,
    });

    res.status(201).json({
      success: true,
      message: 'Account created successfully! You can now add and manage your own family.',
      data: {
        token,
        user: sanitizeUser(user),
        familyId,
        memberId,
        duplicateWarnings: duplicates,
      },
    });
  })
);

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const user = req.user!;
    const family = user.familyId
      ? await findOne<Family>('families', (f) => f.familyId === user.familyId)
      : null;
    res.json({ success: true, data: { user: sanitizeUser(user), family } });
  })
);

export default router;
