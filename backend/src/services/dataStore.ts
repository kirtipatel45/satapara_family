import crypto from 'crypto';
import type { Model } from 'mongoose';
import { isMemoryMode } from '../config/db';
import { Models } from '../models';
import { buildSeedData } from '../seeds/seedData';
import type {
  AuditLog,
  BaseEntity,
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
  OtpCode,
  User,
  Village,
} from '../types';

export type CollectionName =
  | 'users'
  | 'otpCodes'
  | 'villages'
  | 'families'
  | 'members'
  | 'matrimonialProfiles'
  | 'educationItems'
  | 'businesses'
  | 'bloodDonors'
  | 'news'
  | 'events'
  | 'gallery'
  | 'messages'
  | 'notifications'
  | 'auditLogs';

type MemoryDB = {
  users: User[];
  otpCodes: OtpCode[];
  villages: Village[];
  families: Family[];
  members: Member[];
  matrimonialProfiles: MatrimonialProfile[];
  educationItems: EducationCareer[];
  businesses: BusinessListing[];
  bloodDonors: BloodDonor[];
  news: NewsArticle[];
  events: CommunityEvent[];
  gallery: GalleryItem[];
  messages: ContactMessage[];
  notifications: NotificationRecord[];
  auditLogs: AuditLog[];
};

let memoryDb: MemoryDB | null = null;

function ensureMemoryDb(): MemoryDB {
  if (!memoryDb) {
    const seed = buildSeedData();
    memoryDb = { ...seed, otpCodes: [] };
  }
  return memoryDb;
}

const modelMap: Record<CollectionName, Model<unknown>> = {
  users: Models.User as unknown as Model<unknown>,
  otpCodes: Models.OtpCode as unknown as Model<unknown>,
  villages: Models.Village as unknown as Model<unknown>,
  families: Models.Family as unknown as Model<unknown>,
  members: Models.Member as unknown as Model<unknown>,
  matrimonialProfiles: Models.MatrimonialProfile as unknown as Model<unknown>,
  educationItems: Models.EducationCareer as unknown as Model<unknown>,
  businesses: Models.BusinessListing as unknown as Model<unknown>,
  bloodDonors: Models.BloodDonor as unknown as Model<unknown>,
  news: Models.NewsArticle as unknown as Model<unknown>,
  events: Models.CommunityEvent as unknown as Model<unknown>,
  gallery: Models.GalleryItem as unknown as Model<unknown>,
  messages: Models.ContactMessage as unknown as Model<unknown>,
  notifications: Models.NotificationRecord as unknown as Model<unknown>,
  auditLogs: Models.AuditLog as unknown as Model<unknown>,
};

function makeId(prefix = 'id') {
  return `${prefix}-${crypto.randomBytes(6).toString('hex')}`;
}

export function resetMemorySeed() {
  const seed = buildSeedData();
  memoryDb = { ...seed, otpCodes: [] };
}

export async function listAll<T extends BaseEntity>(collection: CollectionName): Promise<T[]> {
  if (isMemoryMode()) {
    return [...(ensureMemoryDb()[collection] as unknown as T[])];
  }
  const docs = await modelMap[collection].find().lean();
  return docs.map((d) => {
    const rec = d as Record<string, unknown>;
    return {
      ...rec,
      id: String(rec._id || rec.id),
      createdAt: rec.createdAt instanceof Date ? rec.createdAt.toISOString() : String(rec.createdAt || new Date().toISOString()),
      updatedAt: rec.updatedAt instanceof Date ? rec.updatedAt.toISOString() : String(rec.updatedAt || new Date().toISOString()),
    } as T;
  });
}

export async function findById<T extends BaseEntity>(collection: CollectionName, id: string): Promise<T | null> {
  if (isMemoryMode()) {
    const rows = ensureMemoryDb()[collection] as unknown as T[];
    return rows.find((r) => r.id === id) || null;
  }
  const all = await listAll<T>(collection);
  return all.find((r) => r.id === id) || null;
}

export async function findOne<T extends BaseEntity>(
  collection: CollectionName,
  predicate: (item: T) => boolean
): Promise<T | null> {
  const all = await listAll<T>(collection);
  return all.find(predicate) || null;
}

export async function insertOne<T extends BaseEntity>(
  collection: CollectionName,
  data: Omit<T, 'id' | 'createdAt' | 'updatedAt'> & Partial<Pick<T, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<T> {
  const now = new Date().toISOString();
  if (isMemoryMode()) {
    const item = {
      ...data,
      id: data.id || makeId(collection.slice(0, 3)),
      createdAt: data.createdAt || now,
      updatedAt: data.updatedAt || now,
    } as T;
    (ensureMemoryDb()[collection] as unknown as T[]).unshift(item);
    return item;
  }
  const created = await modelMap[collection].create(data);
  const json = (created as { toJSON: () => Record<string, unknown> }).toJSON();
  return json as unknown as T;
}

export async function updateById<T extends BaseEntity>(
  collection: CollectionName,
  id: string,
  patch: Partial<T>
): Promise<T | null> {
  const now = new Date().toISOString();
  if (isMemoryMode()) {
    const rows = ensureMemoryDb()[collection] as unknown as T[];
    const idx = rows.findIndex((r) => r.id === id);
    if (idx === -1) return null;
    rows[idx] = { ...rows[idx], ...patch, id, updatedAt: now };
    return rows[idx];
  }
  const updated = await modelMap[collection].findByIdAndUpdate(id, { ...patch }, { new: true });
  if (!updated) return null;
  return (updated as { toJSON: () => Record<string, unknown> }).toJSON() as unknown as T;
}

export async function deleteById(collection: CollectionName, id: string): Promise<boolean> {
  if (isMemoryMode()) {
    const rows = ensureMemoryDb()[collection] as unknown as BaseEntity[];
    const idx = rows.findIndex((r) => r.id === id);
    if (idx === -1) return false;
    rows.splice(idx, 1);
    return true;
  }
  const res = await modelMap[collection].findByIdAndDelete(id);
  return Boolean(res);
}

export async function generateNextCode(
  collection: CollectionName,
  field: string,
  prefix: string,
  pad = 4
): Promise<string> {
  const rows = await listAll<BaseEntity>(collection);
  let maxNum = 0;
  for (const row of rows) {
    const val = String((row as unknown as Record<string, unknown>)[field] || '');
    const m = val.match(/(\d+)$/);
    if (m) {
      const n = Number(m[1]);
      if (n > maxNum) maxNum = n;
    }
  }
  return `${prefix}-${String(maxNum + 1).padStart(pad, '0')}`;
}

export async function seedMongoIfEmpty() {
  if (isMemoryMode()) return;

  // Drop stale non-sparse unique email_1 index on users if present in existing DBs (e.g. Atlas test DB)
  try {
    const indexes = await Models.User.collection.indexes();
    const emailIdx = indexes.find((idx) => idx.name === 'email_1' && idx.unique);
    if (emailIdx) {
      await Models.User.collection.dropIndex('email_1');
      console.log('ℹ️  Dropped stale unique email_1 index on users collection.');
    }
  } catch {
    // Collection may not exist yet or index already removed
  }

  const seed = buildSeedData();
  let seededAny = false;

  const seedIfEmpty = async (label: string, model: Model<unknown>, rows: Array<Record<string, unknown>>) => {
    const count = await model.countDocuments();
    if (count === 0 && rows.length > 0) {
      await model.insertMany(rows, { ordered: false });
      seededAny = true;
      console.log(`   • Seeded ${rows.length} ${label}`);
    }
  };

  await seedIfEmpty('villages', Models.Village, seed.villages.map(({ id: _i, ...rest }) => rest));
  await seedIfEmpty('families', Models.Family, seed.families.map(({ id: _i, ...rest }) => rest));
  await seedIfEmpty('members', Models.Member, seed.members.map(({ id: _i, ...rest }) => rest));

  // Ensure all seed users exist without failing on partial previous seeds
  const userCount = await Models.User.countDocuments();
  if (userCount < seed.users.length) {
    for (const u of seed.users) {
      const { id: _i, createdAt: _c, updatedAt: _u, ...rest } = u;
      await Models.User.updateOne({ phone: rest.phone }, { $setOnInsert: rest }, { upsert: true });
    }
    seededAny = true;
    console.log(`   • Ensured ${seed.users.length} users`);
  }

  await seedIfEmpty('matrimonialProfiles', Models.MatrimonialProfile, seed.matrimonialProfiles.map(({ id: _i, ...rest }) => rest));
  await seedIfEmpty('educationItems', Models.EducationCareer, seed.educationItems.map(({ id: _i, ...rest }) => rest));
  await seedIfEmpty('businesses', Models.BusinessListing, seed.businesses.map(({ id: _i, ...rest }) => rest));
  await seedIfEmpty('bloodDonors', Models.BloodDonor, seed.bloodDonors.map(({ id: _i, ...rest }) => rest));
  await seedIfEmpty('news', Models.NewsArticle, seed.news.map(({ id: _i, ...rest }) => rest));
  await seedIfEmpty('events', Models.CommunityEvent, seed.events.map(({ id: _i, ...rest }) => rest));
  await seedIfEmpty('gallery', Models.GalleryItem, seed.gallery.map(({ id: _i, ...rest }) => rest));
  await seedIfEmpty('messages', Models.ContactMessage, seed.messages.map(({ id: _i, ...rest }) => rest));
  await seedIfEmpty('notifications', Models.NotificationRecord, seed.notifications.map(({ id: _i, ...rest }) => rest));
  await seedIfEmpty('auditLogs', Models.AuditLog, seed.auditLogs.map(({ id: _i, ...rest }) => rest));

  if (seededAny) {
    console.log('✅ Seeded MongoDB Atlas with bilingual Satapara Parivar sample data.');
  }
}

export async function writeAuditLog(entry: Omit<AuditLog, 'id' | 'createdAt' | 'updatedAt'>) {
  return insertOne<AuditLog>('auditLogs', entry);
}
