import mongoose, { Schema, Model } from 'mongoose';

const commonOptions = {
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (_doc: unknown, ret: Record<string, unknown>) => {
      ret.id = String(ret._id);
      delete ret._id;
      delete ret.__v;
      return ret;
    },
  },
};

const userSchema = new Schema(
  {
    phone: { type: String, required: true, unique: true, index: true },
    email: { type: String, sparse: true },
    passwordHash: { type: String, required: true },
    fullNameEn: { type: String, required: true },
    fullNameGu: { type: String, required: true },
    role: { type: String, enum: ['super_admin', 'village_admin', 'member'], default: 'member' },
    status: {
      type: String,
      enum: ['pending_otp', 'pending_approval', 'approved', 'rejected', 'suspended'],
      default: 'pending_otp',
    },
    phoneVerified: { type: Boolean, default: false },
    familyId: String,
    memberId: String,
    villageId: String,
    rejectionReason: String,
    lastLoginAt: String,
  },
  commonOptions
);

const otpSchema = new Schema(
  {
    phone: { type: String, required: true, index: true },
    code: { type: String, required: true },
    purpose: { type: String, enum: ['login', 'register', 'reset'], required: true },
    expiresAt: { type: String, required: true },
    consumed: { type: Boolean, default: false },
  },
  commonOptions
);

const villageSchema = new Schema(
  {
    code: { type: String, required: true, unique: true },
    nameEn: { type: String, required: true, index: true },
    nameGu: { type: String, required: true },
    talukaEn: { type: String, required: true },
    talukaGu: { type: String, required: true },
    districtEn: { type: String, required: true },
    districtGu: { type: String, required: true },
    stateEn: { type: String, default: 'Gujarat' },
    stateGu: { type: String, default: 'ગુજરાત' },
    pincode: { type: String, required: true },
    descriptionEn: { type: String, default: '' },
    descriptionGu: { type: String, default: '' },
    landmarkEn: String,
    landmarkGu: String,
    coordinatorName: String,
    coordinatorPhone: String,
    imageUrl: String,
    isActive: { type: Boolean, default: true },
  },
  commonOptions
);

const familySchema = new Schema(
  {
    familyId: { type: String, required: true, unique: true, index: true },
    familyNameEn: { type: String, required: true },
    familyNameGu: { type: String, required: true },
    surnameEn: { type: String, required: true, index: true },
    surnameGu: { type: String, required: true },
    headNameEn: { type: String, required: true, index: true },
    headNameGu: { type: String, required: true },
    headMemberId: String,
    villageId: { type: String, required: true, index: true },
    villageNameEn: { type: String, required: true },
    villageNameGu: { type: String, required: true },
    currentCityEn: { type: String, required: true },
    currentCityGu: { type: String, required: true },
    addressEn: { type: String, required: true },
    addressGu: { type: String, required: true },
    primaryPhone: { type: String, required: true, index: true },
    secondaryPhone: String,
    whatsappNumber: String,
    email: String,
    photoUrl: String,
    gotra: String,
    kuldevi: String,
    nativeOrigin: String,
    memberCount: { type: Number, default: 1 },
    registrationDate: { type: String, required: true },
    verificationStatus: { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending', index: true },
    verifiedBy: String,
    verifiedAt: String,
    rejectionReason: String,
    notes: String,
  },
  commonOptions
);
familySchema.index({ surnameEn: 1, headNameEn: 1, villageId: 1 });

const memberSchema = new Schema(
  {
    memberId: { type: String, required: true, unique: true, index: true },
    familyId: { type: String, required: true, index: true },
    villageId: { type: String, required: true, index: true },
    villageNameEn: { type: String, required: true },
    villageNameGu: { type: String, required: true },
    fullNameEn: { type: String, required: true, index: true },
    fullNameGu: { type: String, required: true },
    relationToHeadEn: { type: String, required: true },
    relationToHeadGu: { type: String, required: true },
    isFamilyHead: { type: Boolean, default: false },
    photoUrl: String,
    gender: { type: String, enum: ['male', 'female', 'other'], required: true },
    dob: { type: String, required: true },
    fatherNameEn: String,
    fatherNameGu: String,
    motherNameEn: String,
    motherNameGu: String,
    spouseNameEn: String,
    spouseNameGu: String,
    parentMemberId: String,
    maritalStatus: { type: String, enum: ['single', 'married', 'widowed', 'divorced'], default: 'single' },
    educationEn: String,
    educationGu: String,
    occupationEn: String,
    occupationGu: String,
    businessName: String,
    businessCategory: String,
    annualIncomeRange: String,
    bloodGroup: { type: String, default: 'Unknown', index: true },
    isBloodDonor: { type: Boolean, default: false },
    lastDonationDate: String,
    phone: { type: String, sparse: true, index: true },
    whatsappNumber: String,
    email: String,
    currentCityEn: String,
    currentCityGu: String,
    isAlive: { type: Boolean, default: true },
    generation: { type: Number, default: 2 },
    verificationStatus: { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },
  },
  commonOptions
);

const matrimonialSchema = new Schema(
  {
    profileId: { type: String, required: true, unique: true },
    memberId: String,
    familyId: String,
    fullNameEn: { type: String, required: true },
    fullNameGu: { type: String, required: true },
    gender: { type: String, enum: ['male', 'female'], required: true, index: true },
    dob: { type: String, required: true },
    height: { type: String, required: true },
    educationEn: { type: String, required: true },
    educationGu: { type: String, required: true },
    occupationEn: { type: String, required: true },
    occupationGu: { type: String, required: true },
    incomeRange: { type: String, required: true },
    villageId: { type: String, required: true, index: true },
    villageNameEn: { type: String, required: true },
    villageNameGu: { type: String, required: true },
    currentCityEn: { type: String, required: true },
    currentCityGu: { type: String, required: true },
    gotra: { type: String, default: '' },
    manglik: { type: Boolean, default: false },
    fatherNameEn: { type: String, required: true },
    motherNameEn: { type: String, required: true },
    familyType: { type: String, enum: ['joint', 'nuclear'], default: 'joint' },
    aboutEn: { type: String, default: '' },
    aboutGu: { type: String, default: '' },
    partnerPreferenceEn: { type: String, default: '' },
    partnerPreferenceGu: { type: String, default: '' },
    contactPerson: { type: String, required: true },
    contactPhone: { type: String, required: true },
    whatsappNumber: String,
    photoUrl: String,
    status: { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending', index: true },
    isActive: { type: Boolean, default: true },
  },
  commonOptions
);

const educationSchema = new Schema(
  {
    titleEn: { type: String, required: true },
    titleGu: { type: String, required: true },
    category: { type: String, enum: ['scholarship', 'mentorship', 'job', 'achievement', 'seminar'], required: true },
    organizationEn: { type: String, required: true },
    organizationGu: { type: String, required: true },
    descriptionEn: { type: String, required: true },
    descriptionGu: { type: String, required: true },
    eligibilityEn: String,
    eligibilityGu: String,
    deadline: String,
    contactName: { type: String, required: true },
    contactPhone: String,
    contactEmail: String,
    externalUrl: String,
    locationEn: String,
    locationGu: String,
    isFeatured: { type: Boolean, default: false },
    status: { type: String, enum: ['pending', 'verified', 'rejected'], default: 'verified' },
  },
  commonOptions
);

const businessSchema = new Schema(
  {
    businessId: { type: String, required: true, unique: true },
    ownerMemberId: String,
    ownerNameEn: { type: String, required: true },
    ownerNameGu: { type: String, required: true },
    businessNameEn: { type: String, required: true, index: true },
    businessNameGu: { type: String, required: true },
    categoryEn: { type: String, required: true, index: true },
    categoryGu: { type: String, required: true },
    taglineEn: { type: String, default: '' },
    taglineGu: { type: String, default: '' },
    descriptionEn: { type: String, required: true },
    descriptionGu: { type: String, required: true },
    villageId: { type: String, required: true },
    villageNameEn: { type: String, required: true },
    villageNameGu: { type: String, required: true },
    cityEn: { type: String, required: true },
    cityGu: { type: String, required: true },
    addressEn: { type: String, required: true },
    addressGu: { type: String, required: true },
    phone: { type: String, required: true },
    whatsappNumber: String,
    email: String,
    website: String,
    logoUrl: String,
    establishedYear: Number,
    isFeatured: { type: Boolean, default: false },
    status: { type: String, enum: ['pending', 'verified', 'rejected'], default: 'verified' },
  },
  commonOptions
);

const bloodDonorSchema = new Schema(
  {
    donorId: { type: String, required: true, unique: true },
    memberId: String,
    fullNameEn: { type: String, required: true },
    fullNameGu: { type: String, required: true },
    bloodGroup: { type: String, required: true, index: true },
    gender: { type: String, enum: ['male', 'female', 'other'], required: true },
    age: { type: Number, required: true },
    villageId: { type: String, required: true },
    villageNameEn: { type: String, required: true },
    villageNameGu: { type: String, required: true },
    cityEn: { type: String, required: true },
    cityGu: { type: String, required: true },
    phone: { type: String, required: true },
    whatsappNumber: String,
    lastDonationDate: String,
    isAvailable: { type: Boolean, default: true },
    totalDonations: { type: Number, default: 0 },
  },
  commonOptions
);

const newsSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    titleEn: { type: String, required: true },
    titleGu: { type: String, required: true },
    summaryEn: { type: String, required: true },
    summaryGu: { type: String, required: true },
    contentEn: { type: String, required: true },
    contentGu: { type: String, required: true },
    category: { type: String, enum: ['announcement', 'achievement', 'obituary', 'cultural', 'education', 'general'], default: 'announcement' },
    authorName: { type: String, required: true },
    imageUrl: String,
    publishedAt: { type: String, required: true },
    isFeatured: { type: Boolean, default: false },
    views: { type: Number, default: 0 },
  },
  commonOptions
);

const eventSchema = new Schema(
  {
    titleEn: { type: String, required: true },
    titleGu: { type: String, required: true },
    descriptionEn: { type: String, required: true },
    descriptionGu: { type: String, required: true },
    category: { type: String, enum: ['sneh_milan', 'religious', 'education', 'health', 'youth', 'sports', 'business'], default: 'sneh_milan' },
    eventDate: { type: String, required: true },
    endDate: String,
    timeText: { type: String, required: true },
    venueEn: { type: String, required: true },
    venueGu: { type: String, required: true },
    villageNameEn: { type: String, required: true },
    villageNameGu: { type: String, required: true },
    organizerName: { type: String, required: true },
    contactPhone: String,
    imageUrl: String,
    expectedAttendees: { type: Number, default: 100 },
    registeredCount: { type: Number, default: 0 },
    status: { type: String, enum: ['upcoming', 'ongoing', 'completed'], default: 'upcoming' },
  },
  commonOptions
);

const gallerySchema = new Schema(
  {
    titleEn: { type: String, required: true },
    titleGu: { type: String, required: true },
    captionEn: String,
    captionGu: String,
    category: { type: String, enum: ['sneh_milan', 'temple', 'youth', 'education', 'village', 'cultural'], default: 'sneh_milan' },
    imageUrl: { type: String, required: true },
    year: { type: Number, required: true },
    villageNameEn: String,
    villageNameGu: String,
  },
  commonOptions
);

const contactSchema = new Schema(
  {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: String,
    village: String,
    subject: { type: String, required: true },
    message: { type: String, required: true },
    status: { type: String, enum: ['new', 'in_review', 'resolved'], default: 'new' },
    adminNote: String,
  },
  commonOptions
);

const notificationSchema = new Schema(
  {
    titleEn: { type: String, required: true },
    titleGu: { type: String, required: true },
    bodyEn: { type: String, required: true },
    bodyGu: { type: String, required: true },
    channel: { type: String, enum: ['push', 'whatsapp', 'sms', 'in_app'], default: 'push' },
    audience: { type: String, enum: ['all', 'village', 'blood_group', 'admins'], default: 'all' },
    targetFilter: String,
    sentBy: { type: String, required: true },
    recipientCount: { type: Number, default: 0 },
    deliveryStatus: { type: String, enum: ['queued', 'sent', 'simulated'], default: 'simulated' },
  },
  commonOptions
);

const auditLogSchema = new Schema(
  {
    actorId: { type: String, required: true },
    actorName: { type: String, required: true },
    actorRole: { type: String, required: true },
    action: { type: String, required: true },
    entityType: { type: String, required: true },
    entityId: String,
    details: { type: String, required: true },
  },
  commonOptions
);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const getModel = (name: string, schema: Schema): Model<any> =>
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (mongoose.models[name] as Model<any>) || mongoose.model<any>(name, schema);

export const Models = {
  User: getModel('User', userSchema),
  OtpCode: getModel('OtpCode', otpSchema),
  Village: getModel('Village', villageSchema),
  Family: getModel('Family', familySchema),
  Member: getModel('Member', memberSchema),
  MatrimonialProfile: getModel('MatrimonialProfile', matrimonialSchema),
  EducationCareer: getModel('EducationCareer', educationSchema),
  BusinessListing: getModel('BusinessListing', businessSchema),
  BloodDonor: getModel('BloodDonor', bloodDonorSchema),
  NewsArticle: getModel('NewsArticle', newsSchema),
  CommunityEvent: getModel('CommunityEvent', eventSchema),
  GalleryItem: getModel('GalleryItem', gallerySchema),
  ContactMessage: getModel('ContactMessage', contactSchema),
  NotificationRecord: getModel('NotificationRecord', notificationSchema),
  AuditLog: getModel('AuditLog', auditLogSchema),
};
