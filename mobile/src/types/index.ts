export type Lang = 'gu' | 'en';

export interface User {
  id: string;
  phone: string;
  fullNameEn: string;
  fullNameGu: string;
  role: string;
  status: string;
  familyId?: string;
  memberId?: string;
}

export interface Family {
  id: string;
  familyId: string;
  familyNameEn: string;
  familyNameGu: string;
  headNameEn: string;
  headNameGu: string;
  villageId: string;
  villageNameEn: string;
  villageNameGu: string;
  currentCityEn: string;
  currentCityGu: string;
  addressEn: string;
  addressGu: string;
  primaryPhone: string;
  whatsappNumber?: string;
  photoUrl?: string;
  gotra?: string;
  kuldevi?: string;
  memberCount: number;
  verificationStatus: string;
}

export interface Member {
  id: string;
  memberId: string;
  familyId: string;
  fullNameEn: string;
  fullNameGu: string;
  relationToHeadEn: string;
  relationToHeadGu: string;
  photoUrl?: string;
  gender: string;
  dob: string;
  educationEn?: string;
  occupationEn?: string;
  bloodGroup: string;
  isBloodDonor: boolean;
  phone?: string;
  generation: number;
  villageNameEn: string;
  villageNameGu: string;
}

export function pick(lang: Lang, en?: string, gu?: string): string {
  return lang === 'gu' ? gu || en || '' : en || gu || '';
}
