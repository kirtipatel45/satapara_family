export type UserRole = 'super_admin' | 'village_admin' | 'member';
export type AccountStatus = 'pending_otp' | 'pending_approval' | 'approved' | 'rejected' | 'suspended';
export type VerificationStatus = 'pending' | 'verified' | 'rejected';
export type Gender = 'male' | 'female' | 'other';
export type MaritalStatus = 'single' | 'married' | 'widowed' | 'divorced';
export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-' | 'Unknown';

export interface BilingualText {
  en: string;
  gu: string;
}

export interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface User extends BaseEntity {
  phone: string;
  email?: string;
  passwordHash: string;
  fullNameEn: string;
  fullNameGu: string;
  role: UserRole;
  status: AccountStatus;
  phoneVerified: boolean;
  familyId?: string;
  memberId?: string;
  villageId?: string;
  rejectionReason?: string;
  lastLoginAt?: string;
}

export interface OtpCode extends BaseEntity {
  phone: string;
  code: string;
  purpose: 'login' | 'register' | 'reset';
  expiresAt: string;
  consumed: boolean;
}

export interface Village extends BaseEntity {
  code: string;
  nameEn: string;
  nameGu: string;
  talukaEn: string;
  talukaGu: string;
  districtEn: string;
  districtGu: string;
  stateEn: string;
  stateGu: string;
  pincode: string;
  descriptionEn: string;
  descriptionGu: string;
  landmarkEn?: string;
  landmarkGu?: string;
  coordinatorName?: string;
  coordinatorPhone?: string;
  imageUrl?: string;
  isActive: boolean;
}

export interface Family extends BaseEntity {
  familyId: string; // SP-FAM-0001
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
  secondaryPhone?: string;
  whatsappNumber?: string;
  email?: string;
  photoUrl?: string;
  gotra?: string;
  kuldevi?: string;
  nativeOrigin?: string;
  memberCount: number;
  registrationDate: string;
  verificationStatus: VerificationStatus;
  verifiedBy?: string;
  verifiedAt?: string;
  rejectionReason?: string;
  notes?: string;
}

export interface Member extends BaseEntity {
  memberId: string; // SP-MEM-0001
  familyId: string; // references Family.familyId
  villageId: string;
  villageNameEn: string;
  villageNameGu: string;
  fullNameEn: string;
  fullNameGu: string;
  relationToHeadEn: string;
  relationToHeadGu: string;
  isFamilyHead: boolean;
  photoUrl?: string;
  gender: Gender;
  dob: string;
  fatherNameEn?: string;
  fatherNameGu?: string;
  motherNameEn?: string;
  motherNameGu?: string;
  spouseNameEn?: string;
  spouseNameGu?: string;
  parentMemberId?: string; // for digital family tree
  maritalStatus: MaritalStatus;
  educationEn?: string;
  educationGu?: string;
  occupationEn?: string;
  occupationGu?: string;
  businessName?: string;
  businessCategory?: string;
  annualIncomeRange?: string;
  bloodGroup: BloodGroup;
  isBloodDonor: boolean;
  lastDonationDate?: string;
  phone?: string;
  whatsappNumber?: string;
  email?: string;
  currentCityEn?: string;
  currentCityGu?: string;
  isAlive: boolean;
  generation: number; // 1 = patriarch/elder, 2 = middle, 3 = youth, 4 = child
  verificationStatus: VerificationStatus;
}

export interface MatrimonialProfile extends BaseEntity {
  profileId: string;
  memberId?: string;
  familyId?: string;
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
  status: VerificationStatus;
  isActive: boolean;
}

export interface EducationCareer extends BaseEntity {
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
  externalUrl?: string;
  locationEn?: string;
  locationGu?: string;
  isFeatured: boolean;
  status: VerificationStatus;
}

export interface BusinessListing extends BaseEntity {
  businessId: string;
  ownerMemberId?: string;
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
  villageId: string;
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
  logoUrl?: string;
  establishedYear?: number;
  isFeatured: boolean;
  status: VerificationStatus;
}

export interface BloodDonor extends BaseEntity {
  donorId: string;
  memberId?: string;
  fullNameEn: string;
  fullNameGu: string;
  bloodGroup: BloodGroup;
  gender: Gender;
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

export interface NewsArticle extends BaseEntity {
  slug: string;
  titleEn: string;
  titleGu: string;
  summaryEn: string;
  summaryGu: string;
  contentEn: string;
  contentGu: string;
  category: 'announcement' | 'achievement' | 'obituary' | 'cultural' | 'education' | 'general';
  authorName: string;
  imageUrl?: string;
  publishedAt: string;
  isFeatured: boolean;
  views: number;
}

export interface CommunityEvent extends BaseEntity {
  titleEn: string;
  titleGu: string;
  descriptionEn: string;
  descriptionGu: string;
  category: 'sneh_milan' | 'religious' | 'education' | 'health' | 'youth' | 'sports' | 'business';
  eventDate: string;
  endDate?: string;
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
  status: 'upcoming' | 'ongoing' | 'completed';
}

export interface GalleryItem extends BaseEntity {
  titleEn: string;
  titleGu: string;
  captionEn?: string;
  captionGu?: string;
  category: 'sneh_milan' | 'temple' | 'youth' | 'education' | 'village' | 'cultural';
  imageUrl: string;
  year: number;
  villageNameEn?: string;
  villageNameGu?: string;
}

export interface ContactMessage extends BaseEntity {
  name: string;
  phone: string;
  email?: string;
  village?: string;
  subject: string;
  message: string;
  status: 'new' | 'in_review' | 'resolved';
  adminNote?: string;
}

export interface NotificationRecord extends BaseEntity {
  titleEn: string;
  titleGu: string;
  bodyEn: string;
  bodyGu: string;
  channel: 'push' | 'whatsapp' | 'sms' | 'in_app';
  audience: 'all' | 'village' | 'blood_group' | 'admins';
  targetFilter?: string;
  sentBy: string;
  recipientCount: number;
  deliveryStatus: 'queued' | 'sent' | 'simulated';
}

export interface AuditLog extends BaseEntity {
  actorId: string;
  actorName: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId?: string;
  details: string;
}

export interface DuplicateMatch {
  type: 'exact_phone' | 'exact_identity' | 'similar_name_village';
  entityType: 'family' | 'member';
  entityId: string;
  displayName: string;
  village: string;
  phone?: string;
  confidence: 'high' | 'medium';
  reason: string;
}
