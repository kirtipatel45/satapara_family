import crypto from 'crypto';
import { env } from '../config/env';
import type { OtpCode } from '../types';
import { insertOne, listAll, updateById } from './dataStore';

export function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  return digits.slice(-10);
}

export async function issueOtp(phoneInput: string, purpose: 'login' | 'register' | 'reset') {
  const phone = normalizePhone(phoneInput);
  const code = env.otpMode === 'dev' ? String(100000 + crypto.randomInt(900000)) : String(100000 + crypto.randomInt(900000));
  const expiresAt = new Date(Date.now() + env.otpExpiryMinutes * 60 * 1000).toISOString();

  await insertOne<OtpCode>('otpCodes', {
    phone,
    code,
    purpose,
    expiresAt,
    consumed: false,
  });

  // Production SMS adapter hook (MSG91 / Twilio / Fast2SMS)
  if (env.otpMode === 'dev') {
    console.log(`📲 [DEV OTP] Phone: ${phone} | Purpose: ${purpose} | OTP: ${code}`);
  }

  return {
    phone,
    expiresAt,
    ...(env.otpMode === 'dev' ? { devOtp: code } : {}),
  };
}

export async function verifyOtp(phoneInput: string, code: string, purpose: 'login' | 'register' | 'reset'): Promise<boolean> {
  const phone = normalizePhone(phoneInput);
  const all = await listAll<OtpCode>('otpCodes');
  const candidate = all.find(
    (o) => o.phone === phone && o.purpose === purpose && !o.consumed && o.code === code
  );
  if (!candidate) return false;
  if (new Date(candidate.expiresAt).getTime() < Date.now()) return false;

  await updateById<OtpCode>('otpCodes', candidate.id, { consumed: true });
  return true;
}
