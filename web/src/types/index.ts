export type Lang = 'gu' | 'en';

export interface User {
  id: string;
  phone: string;
  email?: string;
  fullNameEn: string;
  fullNameGu: string;
  role: 'super_admin' | 'village_admin' | 'member';
  status: 'pending_otp' | 'pending_approval' | 'approved' | 'rejected' | 'suspended';
  phoneVerified: boolean;
  familyId?: string;
  memberId?: string;
  villageId?: string;
}

export interface Village {
  id: string;
  code: string;
  nameEn: string;
  nameGu: string;
  talukaEn: string;
  talukaGu: string;
  districtEn: string;
  districtGu: string;
  pincode: string;
  descriptionEn: string;
  descriptionGu: string;
  landmarkEn?: string;
  landmarkGu?: string;
  coordinatorName?: string;
  coordinatorPhone?: string;
  imageUrl?: string;
  familyCount?: number;
  memberCount?: number;
}

export interface Family {
  id: string;
  familyId: string;
  familyNameEn: string;
  familyNameGu: string;
  surnameEn: string;
  surnameGu: string;
  headNameEn: string;
  headNameGu: string;
  headMemberId?: string;
  villageId: string;
  villageNameEn: string;
  villageNameGu: string;
  currentCityEn: string;
  currentCityGu: string;
  addressEn: string;
  addressGu: string;
  primaryPhone: string;
  whatsappNumber?: string;
  email?: string;
  photoUrl?: string;
  gotra?: string;
  kuldevi?: string;
  nativeOrigin?: string;
  memberCount: number;
  registrationDate: string;
  verificationStatus: 'pending' | 'verified' | 'rejected';
}

export interface Member {
  id: string;
  memberId: string;
  familyId: string;
  villageId: string;
  villageNameEn: string;
  villageNameGu: string;
  fullNameEn: string;
  fullNameGu: string;
  relationToHeadEn: string;
  relationToHeadGu: string;
  isFamilyHead: boolean;
  photoUrl?: string;
  gender: 'male' | 'female' | 'other';
  dob: string;
  fatherNameEn?: string;
  fatherNameGu?: string;
  motherNameEn?: string;
  motherNameGu?: string;
  spouseNameEn?: string;
  spouseNameGu?: string;
  parentMemberId?: string;
  maritalStatus: string;
  educationEn?: string;
  educationGu?: string;
  occupationEn?: string;
  occupationGu?: string;
  businessName?: string;
  bloodGroup: string;
  isBloodDonor: boolean;
  phone?: string;
  whatsappNumber?: string;
  email?: string;
  currentCityEn?: string;
  currentCityGu?: string;
  generation: number;
  verificationStatus: string;
}

export interface MatrimonialProfile {
  id: string;
  profileId: string;
  fullNameEn: string;
  fullNameGu: string;
  gender: 'male' | 'female';
  dob: string;
  height: string;
  educationEn: string;
  educationGu: string;
  occupationEn: string;
  occupationGu: string;
  incomeRange: string;
  villageId: string;
  villageNameEn: string;
  villageNameGu: string;
  currentCityEn: string;
  currentCityGu: string;
  gotra: string;
  manglik: boolean;
  fatherNameEn: string;
  motherNameEn: string;
  familyType: 'joint' | 'nuclear';
  aboutEn: string;
  aboutGu: string;
  partnerPreferenceEn: string;
  partnerPreferenceGu: string;
  contactPerson: string;
  contactPhone: string;
  whatsappNumber?: string;
  photoUrl?: string;
}

export interface EducationCareer {
  id: string;
  titleEn: string;
  titleGu: string;
  category: 'scholarship' | 'mentorship' | 'job' | 'achievement' | 'seminar';
  organizationEn: string;
  organizationGu: string;
  descriptionEn: string;
  descriptionGu: string;
  eligibilityEn?: string;
  eligibilityGu?: string;
  deadline?: string;
  contactName: string;
  contactPhone?: string;
  contactEmail?: string;
  locationEn?: string;
  locationGu?: string;
  isFeatured: boolean;
}

export interface BusinessListing {
  id: string;
  businessId: string;
  ownerNameEn: string;
  ownerNameGu: string;
  businessNameEn: string;
  businessNameGu: string;
  categoryEn: string;
  categoryGu: string;
  taglineEn: string;
  taglineGu: string;
  descriptionEn: string;
  descriptionGu: string;
  villageNameEn: string;
  villageNameGu: string;
  cityEn: string;
  cityGu: string;
  addressEn: string;
  addressGu: string;
  phone: string;
  whatsappNumber?: string;
  email?: string;
  website?: string;
  establishedYear?: number;
  isFeatured: boolean;
}

export interface BloodDonor {
  id: string;
  donorId: string;
  fullNameEn: string;
  fullNameGu: string;
  bloodGroup: string;
  gender: string;
  age: number;
  villageId: string;
  villageNameEn: string;
  villageNameGu: string;
  cityEn: string;
  cityGu: string;
  phone: string;
  whatsappNumber?: string;
  lastDonationDate?: string;
  isAvailable: boolean;
  totalDonations: number;
}

export interface NewsArticle {
  id: string;
  slug: string;
  titleEn: string;
  titleGu: string;
  summaryEn: string;
  summaryGu: string;
  contentEn: string;
  contentGu: string;
  category: string;
  authorName: string;
  imageUrl?: string;
  publishedAt: string;
  isFeatured: boolean;
  views: number;
}

export interface CommunityEvent {
  id: string;
  titleEn: string;
  titleGu: string;
  descriptionEn: string;
  descriptionGu: string;
  category: string;
  eventDate: string;
  timeText: string;
  venueEn: string;
  venueGu: string;
  villageNameEn: string;
  villageNameGu: string;
  organizerName: string;
  contactPhone?: string;
  imageUrl?: string;
  expectedAttendees: number;
  registeredCount: number;
  status: string;
}

export interface GalleryItem {
  id: string;
  titleEn: string;
  titleGu: string;
  captionEn?: string;
  captionGu?: string;
  category: string;
  imageUrl: string;
  year: number;
  villageNameEn?: string;
  villageNameGu?: string;
}

export function pick(lang: Lang, en?: string, gu?: string): string {
  if (lang === 'gu') return gu || en || '';
  return en || gu || '';
}

export function calcAge(dob: string): number {
  const birth = new Date(dob);
  const diff = Date.now() - birth.getTime();
  return Math.max(0, Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000)));
}
