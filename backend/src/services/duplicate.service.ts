import type { DuplicateMatch, Family, Member } from '../types';
import { listAll } from './dataStore';
import { normalizePhone } from './otp.service';

const norm = (s?: string) => (s || '').toLowerCase().replace(/\s+/g, ' ').trim();

export async function checkFamilyDuplicates(input: {
  primaryPhone?: string;
  headNameEn?: string;
  surnameEn?: string;
  villageId?: string;
  excludeFamilyId?: string;
}): Promise<DuplicateMatch[]> {
  const families = await listAll<Family>('families');
  const matches: DuplicateMatch[] = [];
  const phone = input.primaryPhone ? normalizePhone(input.primaryPhone) : '';
  const head = norm(input.headNameEn);
  const surname = norm(input.surnameEn);

  for (const fam of families) {
    if (input.excludeFamilyId && fam.familyId === input.excludeFamilyId) continue;
    if (phone && normalizePhone(fam.primaryPhone) === phone) {
      matches.push({
        type: 'exact_phone',
        entityType: 'family',
        entityId: fam.familyId,
        displayName: fam.familyNameEn,
        village: fam.villageNameEn,
        phone: fam.primaryPhone,
        confidence: 'high',
        reason: `Primary phone ${fam.primaryPhone} is already registered to ${fam.familyId}.`,
      });
      continue;
    }

    if (head && input.villageId && fam.villageId === input.villageId) {
      const existingHead = norm(fam.headNameEn);
      if (existingHead === head || (head.length >= 6 && existingHead.includes(head)) || (existingHead.length >= 6 && head.includes(existingHead))) {
        matches.push({
          type: 'similar_name_village',
          entityType: 'family',
          entityId: fam.familyId,
          displayName: fam.familyNameEn,
          village: fam.villageNameEn,
          phone: fam.primaryPhone,
          confidence: existingHead === head && (!surname || norm(fam.surnameEn) === surname) ? 'high' : 'medium',
          reason: `Similar family head "${fam.headNameEn}" already exists in ${fam.villageNameEn}.`,
        });
      }
    }
  }

  return matches;
}

export async function checkMemberDuplicates(input: {
  phone?: string;
  fullNameEn?: string;
  dob?: string;
  familyId?: string;
  villageId?: string;
  excludeMemberId?: string;
}): Promise<DuplicateMatch[]> {
  const members = await listAll<Member>('members');
  const matches: DuplicateMatch[] = [];
  const phone = input.phone ? normalizePhone(input.phone) : '';
  const fullName = norm(input.fullNameEn);

  for (const mem of members) {
    if (input.excludeMemberId && mem.memberId === input.excludeMemberId) continue;
    if (phone && mem.phone && normalizePhone(mem.phone) === phone) {
      matches.push({
        type: 'exact_phone',
        entityType: 'member',
        entityId: mem.memberId,
        displayName: mem.fullNameEn,
        village: mem.villageNameEn,
        phone: mem.phone,
        confidence: 'high',
        reason: `Phone number ${mem.phone} is already assigned to member ${mem.memberId}.`,
      });
      continue;
    }

    if (fullName && input.dob && norm(mem.fullNameEn) === fullName && mem.dob === input.dob) {
      matches.push({
        type: 'exact_identity',
        entityType: 'member',
        entityId: mem.memberId,
        displayName: mem.fullNameEn,
        village: mem.villageNameEn,
        phone: mem.phone,
        confidence: 'high',
        reason: `Member with identical name and date of birth (${mem.dob}) exists in family ${mem.familyId}.`,
      });
      continue;
    }

    if (fullName && input.familyId && mem.familyId === input.familyId && norm(mem.fullNameEn) === fullName) {
      matches.push({
        type: 'similar_name_village',
        entityType: 'member',
        entityId: mem.memberId,
        displayName: mem.fullNameEn,
        village: mem.villageNameEn,
        phone: mem.phone,
        confidence: 'medium',
        reason: `A member named "${mem.fullNameEn}" already exists in family ${mem.familyId}.`,
      });
    }
  }

  return matches;
}
