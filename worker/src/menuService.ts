import { DIWAN_CATEGORIES, DIWAN_DISHES, DIWAN_RESTAURANT_DEFAULT } from '../../src/data/diwanMenu';
import type {
  CategoryMeta,
  Dish,
  DishAddon,
  MealPeriod,
  MenuCatalogPayload,
  MenuDeltaPayload,
  RestaurantProfile
} from '../../src/types/menu';
import { SCHEMA_STATEMENTS } from './schemaSql';

export interface SqlDb {
  execStatement(sql: string): Promise<void>;
  queryAll<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T[]>;
  queryOne<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T | null>;
  run(sql: string, params?: unknown[]): Promise<void>;
}

export interface MediaObject {
  body: ArrayBuffer | Uint8Array;
  contentType: string;
  etag: string;
}

export interface MediaStore {
  put(key: string, body: Uint8Array, contentType: string): Promise<{ etag: string }>;
  get(key: string): Promise<MediaObject | null>;
  delete(key: string): Promise<void>;
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const VALID_MEAL_PERIODS = new Set<Exclude<MealPeriod, 'all'>>([
  'breakfast',
  'main',
  'sweets_drinks'
]);

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

let initPromise: Promise<void> | null = null;

function nowIso(): string {
  return new Date().toISOString();
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.trim();
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function randomHex(byteCount = 16): string {
  const buf = new Uint8Array(byteCount);
  crypto.getRandomValues(buf);
  return bytesToHex(buf);
}

async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return bytesToHex(new Uint8Array(digest));
}

function constantTimeEqual(a: string, b: string): boolean {
  const len = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < len; i++) {
    const ca = i < a.length ? a.charCodeAt(i) : 0;
    const cb = i < b.length ? b.charCodeAt(i) : 0;
    diff |= ca ^ cb;
  }
  return diff === 0;
}

async function hashPasswordPBKDF2(
  password: string,
  saltHex?: string
): Promise<{ hashHex: string; saltHex: string }> {
  const activeSaltHex = saltHex || randomHex(16);
  const saltBytes = hexToBytes(activeSaltHex);
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes as BufferSource,
      iterations: 100_000,
      hash: 'SHA-256'
    },
    keyMaterial,
    256
  );
  return {
    hashHex: bytesToHex(new Uint8Array(derivedBits)),
    saltHex: activeSaltHex
  };
}

function safeJsonArray(raw: unknown): string[] {
  if (typeof raw !== 'string') return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map((x) => String(x)).filter(Boolean) : [];
  } catch {
    return [];
  }
}

function sanitizeText(val: unknown, maxLen = 500): string {
  return String(val ?? '').trim().slice(0, maxLen);
}

function sanitizeImageUrl(val: unknown): string {
  const raw = String(val ?? '').trim().slice(0, 600);
  if (!raw) return '';
  if (raw.startsWith('/')) return raw;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // invalid url
  }
  throw new ApiError(400, 'رابط الصورة غير صالح');
}

function sanitizeExternalUrl(val: unknown, fallback = ''): string {
  const raw = String(val ?? '').trim().slice(0, 600);
  if (!raw) return fallback;
  if (raw.startsWith('/')) return raw;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // invalid
  }
  return fallback;
}

function sanitizeSlugId(raw: unknown, prefix: string): string {
  const cleaned = String(raw ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
  return cleaned || `${prefix}-${randomHex(5)}`;
}

function detectImageMime(bytes: Uint8Array): { mime: string; ext: string } | null {
  if (bytes.length < 12) return null;
  // WebP: "RIFF" .... "WEBP"
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { mime: 'image/webp', ext: 'webp' };
  }
  // PNG
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return { mime: 'image/png', ext: 'png' };
  }
  // JPEG
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mime: 'image/jpeg', ext: 'jpg' };
  }
  // AVIF: .... "ftypavif" / "ftypavis"
  if (bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70) {
    const brand = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
    if (brand === 'avif' || brand === 'avis' || brand === 'mif1') {
      return { mime: 'image/avif', ext: 'avif' };
    }
  }
  return null;
}

export function extractMediaKeyFromUrl(url: string | undefined | null): string | null {
  if (!url) return null;
  const prefix = '/api/media/';
  if (!url.startsWith(prefix)) return null;
  const key = decodeURIComponent(url.slice(prefix.length)).replace(/^\/+/, '');
  if (!key || key.includes('..') || !/^[a-zA-Z0-9/_\-.]+$/.test(key)) return null;
  return key;
}

export async function ensureInitialized(db: SqlDb): Promise<void> {
  if (!initPromise) {
    initPromise = (async () => {
      for (const stmt of SCHEMA_STATEMENTS) {
        await db.execStatement(stmt);
      }
      const existingDish = await db.queryOne<{ cnt: number }>(
        'SELECT COUNT(*) AS cnt FROM dishes'
      );
      if ((existingDish?.cnt ?? 0) === 0) {
        await seedInitialCatalog(db);
      }
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

export function resetInitCacheForTests(): void {
  initPromise = null;
}

async function seedInitialCatalog(db: SqlDb): Promise<void> {
  const ts = nowIso();
  const r = DIWAN_RESTAURANT_DEFAULT;

  await db.run(
    `INSERT OR IGNORE INTO restaurant_profile (
      id, name_ar, name_en, tagline, about_text, phone, whatsapp, delivery_fee,
      instagram, address, map_url, working_hours, hospitality_note, hero_image, version, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      1,
      r.nameAr,
      r.nameEn,
      r.tagline,
      r.aboutText,
      r.phone,
      r.whatsapp,
      r.deliveryFee,
      r.instagram,
      r.address,
      r.mapUrl,
      r.workingHours,
      r.hospitalityNote,
      r.heroImage,
      1,
      ts
    ]
  );

  for (let i = 0; i < DIWAN_CATEGORIES.length; i++) {
    const c = DIWAN_CATEGORIES[i];
    await db.run(
      `INSERT OR IGNORE INTO categories (
        id, name_ar, name_en, subtitle, meal_period, image, image_etag, sort_order, deleted, version, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 1, ?)`,
      [
        c.id,
        c.nameAr,
        c.nameEn,
        c.subtitle,
        c.mealPeriod,
        c.image || '',
        `seed-cat-${c.id}`,
        c.sortOrder ?? i + 1,
        ts
      ]
    );
  }

  for (const d of DIWAN_DISHES) {
    await db.run(
      `INSERT OR IGNORE INTO dishes (
        id, category_id, name_ar, name_en, description, ingredients_json, preparation,
        portion, calories, prep_time, price, allergens_json, image, image_etag,
        featured, signature_tag, meal_period, visible, deleted, version, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 1, ?)`,
      [
        d.id,
        d.categoryId,
        d.nameAr,
        d.nameEn,
        d.description,
        JSON.stringify(d.ingredients || []),
        d.preparation || '',
        d.portion || '',
        d.calories || 0,
        d.prepTime || '',
        d.price || 0,
        JSON.stringify(d.allergens || []),
        d.image || '',
        `seed-dish-${d.id}`,
        d.featured ? 1 : 0,
        d.signatureTag ?? null,
        d.mealPeriod,
        d.visible === false ? 0 : 1,
        ts
      ]
    );
    const addons = d.addons || [];
    for (let idx = 0; idx < addons.length; idx++) {
      const a = addons[idx];
      await db.run(
        `INSERT OR IGNORE INTO dish_addons (id, dish_id, name_ar, name_en, price, swatch_color, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [a.id, d.id, a.nameAr, a.nameEn, a.price || 0, a.swatchColor || '#E5E7EB', idx]
      );
    }
  }

  await db.run(
    `INSERT OR IGNORE INTO sync_meta (id, catalog_version, catalog_etag, updated_at)
     VALUES (1, 1, ?, ?)`,
    [`"diwan-v1-seed"`, ts]
  );
}

interface RestaurantRow {
  name_ar: string;
  name_en: string;
  tagline: string;
  about_text: string;
  phone: string;
  whatsapp: string;
  delivery_fee: number;
  instagram: string;
  address: string;
  map_url: string;
  working_hours: string;
  hospitality_note: string;
  hero_image: string;
  version: number;
  updated_at: string;
}

interface CategoryRow {
  id: string;
  name_ar: string;
  name_en: string;
  subtitle: string;
  meal_period: Exclude<MealPeriod, 'all'>;
  image: string;
  image_etag: string;
  sort_order: number;
  deleted: number;
  version: number;
  updated_at: string;
}

interface DishRow {
  id: string;
  category_id: string;
  name_ar: string;
  name_en: string;
  description: string;
  ingredients_json: string;
  preparation: string;
  portion: string;
  calories: number;
  prep_time: string;
  price: number;
  allergens_json: string;
  image: string;
  image_etag: string;
  featured: number;
  signature_tag: string | null;
  meal_period: Exclude<MealPeriod, 'all'>;
  visible: number;
  deleted: number;
  version: number;
  updated_at: string;
}

interface AddonRow {
  id: string;
  dish_id: string;
  name_ar: string;
  name_en: string;
  price: number;
  swatch_color: string;
  sort_order: number;
}

interface SyncMetaRow {
  catalog_version: number;
  catalog_etag: string;
  updated_at: string;
}

function mapRestaurantRow(row: RestaurantRow): RestaurantProfile {
  return {
    nameAr: row.name_ar,
    nameEn: row.name_en,
    tagline: row.tagline,
    aboutText: row.about_text,
    phone: row.phone,
    whatsapp: row.whatsapp,
    deliveryFee: Number(row.delivery_fee) || 0,
    instagram: row.instagram,
    address: row.address,
    mapUrl: row.map_url,
    workingHours: row.working_hours,
    hospitalityNote: row.hospitality_note,
    heroImage: row.hero_image,
    version: Number(row.version) || 1,
    updatedAt: row.updated_at
  };
}

function mapCategoryRow(row: CategoryRow): CategoryMeta {
  return {
    id: row.id,
    nameAr: row.name_ar,
    nameEn: row.name_en,
    subtitle: row.subtitle,
    mealPeriod: row.meal_period,
    image: row.image || undefined,
    imageEtag: row.image_etag || undefined,
    sortOrder: Number(row.sort_order) || 0,
    version: Number(row.version) || 1,
    updatedAt: row.updated_at
  };
}

function mapDishRows(dishes: DishRow[], addons: AddonRow[]): Dish[] {
  const addonMap = new Map<string, DishAddon[]>();
  for (const a of addons) {
    const list = addonMap.get(a.dish_id) || [];
    list.push({
      id: a.id,
      nameAr: a.name_ar,
      nameEn: a.name_en,
      price: Number(a.price) || 0,
      swatchColor: a.swatch_color
    });
    addonMap.set(a.dish_id, list);
  }

  return dishes.map((row) => {
    const dishAddons = addonMap.get(row.id);
    return {
      id: row.id,
      categoryId: row.category_id,
      nameAr: row.name_ar,
      nameEn: row.name_en,
      description: row.description,
      ingredients: safeJsonArray(row.ingredients_json),
      preparation: row.preparation,
      portion: row.portion,
      calories: Number(row.calories) || 0,
      prepTime: row.prep_time,
      price: Number(row.price) || 0,
      allergens: safeJsonArray(row.allergens_json),
      image: row.image,
      imageEtag: row.image_etag || undefined,
      featured: Boolean(row.featured),
      signatureTag: row.signature_tag || undefined,
      mealPeriod: row.meal_period,
      addons: dishAddons && dishAddons.length > 0 ? dishAddons : undefined,
      visible: row.visible !== 0,
      version: Number(row.version) || 1,
      updatedAt: row.updated_at
    };
  });
}

async function getSyncMeta(db: SqlDb): Promise<SyncMetaRow> {
  const meta = await db.queryOne<SyncMetaRow>(
    'SELECT catalog_version, catalog_etag, updated_at FROM sync_meta WHERE id = 1'
  );
  if (meta) return meta;
  const ts = nowIso();
  const fallback: SyncMetaRow = {
    catalog_version: 1,
    catalog_etag: '"diwan-v1-init"',
    updated_at: ts
  };
  await db.run(
    'INSERT OR IGNORE INTO sync_meta (id, catalog_version, catalog_etag, updated_at) VALUES (1, ?, ?, ?)',
    [1, fallback.catalog_etag, ts]
  );
  return fallback;
}

async function bumpCatalogVersion(db: SqlDb): Promise<{ version: number; etag: string; updatedAt: string }> {
  const current = await getSyncMeta(db);
  const nextVersion = Number(current.catalog_version) + 1;
  const ts = nowIso();
  const etag = `"diwan-v${nextVersion}-${randomHex(4)}"`;
  await db.run(
    'UPDATE sync_meta SET catalog_version = ?, catalog_etag = ?, updated_at = ? WHERE id = 1',
    [nextVersion, etag, ts]
  );
  return { version: nextVersion, etag, updatedAt: ts };
}

export async function getCatalogEtag(db: SqlDb): Promise<{ version: number; etag: string; updatedAt: string }> {
  await ensureInitialized(db);
  const meta = await getSyncMeta(db);
  return {
    version: Number(meta.catalog_version),
    etag: meta.catalog_etag,
    updatedAt: meta.updated_at
  };
}

export async function getFullMenuCatalog(db: SqlDb): Promise<MenuCatalogPayload> {
  await ensureInitialized(db);
  const meta = await getSyncMeta(db);
  const restRow = await db.queryOne<RestaurantRow>(
    'SELECT * FROM restaurant_profile WHERE id = 1'
  );
  const categoryRows = await db.queryAll<CategoryRow>(
    'SELECT * FROM categories WHERE deleted = 0 ORDER BY sort_order ASC, id ASC'
  );
  const dishRows = await db.queryAll<DishRow>(
    'SELECT * FROM dishes WHERE deleted = 0 ORDER BY rowid ASC'
  );
  const addonRows = await db.queryAll<AddonRow>(
    'SELECT * FROM dish_addons ORDER BY dish_id ASC, sort_order ASC'
  );

  return {
    version: Number(meta.catalog_version),
    etag: meta.catalog_etag,
    updatedAt: meta.updated_at,
    restaurant: restRow ? mapRestaurantRow(restRow) : DIWAN_RESTAURANT_DEFAULT,
    categories: categoryRows.map(mapCategoryRow),
    dishes: mapDishRows(dishRows, addonRows)
  };
}

export async function getMenuDelta(db: SqlDb, sinceVersion: number): Promise<MenuDeltaPayload> {
  await ensureInitialized(db);
  const meta = await getSyncMeta(db);
  const latestVersion = Number(meta.catalog_version);
  const cleanSince = Number.isFinite(sinceVersion) && sinceVersion >= 0 ? Math.floor(sinceVersion) : 0;

  if (cleanSince >= latestVersion) {
    return {
      fromVersion: cleanSince,
      version: latestVersion,
      etag: meta.catalog_etag,
      updatedAt: meta.updated_at,
      unchanged: true,
      updatedDishes: [],
      deletedDishIds: []
    };
  }

  const restRow = await db.queryOne<RestaurantRow>(
    'SELECT * FROM restaurant_profile WHERE id = 1 AND version > ?',
    [cleanSince]
  );

  const changedCategories = await db.queryAll<CategoryRow>(
    'SELECT * FROM categories WHERE version > ? ORDER BY sort_order ASC',
    [cleanSince]
  );
  const activeCategories = changedCategories.filter((c) => c.deleted === 0).map(mapCategoryRow);
  const deletedCategoryIds = changedCategories.filter((c) => c.deleted === 1).map((c) => c.id);

  const changedDishes = await db.queryAll<DishRow>(
    'SELECT * FROM dishes WHERE version > ? ORDER BY rowid ASC',
    [cleanSince]
  );
  const activeDishRows = changedDishes.filter((d) => d.deleted === 0);
  const deletedDishIds = changedDishes.filter((d) => d.deleted === 1).map((d) => d.id);

  let updatedDishes: Dish[] = [];
  if (activeDishRows.length > 0) {
    const placeholders = activeDishRows.map(() => '?').join(', ');
    const addonRows = await db.queryAll<AddonRow>(
      `SELECT * FROM dish_addons WHERE dish_id IN (${placeholders}) ORDER BY sort_order ASC`,
      activeDishRows.map((d) => d.id)
    );
    updatedDishes = mapDishRows(activeDishRows, addonRows);
  }

  return {
    fromVersion: cleanSince,
    version: latestVersion,
    etag: meta.catalog_etag,
    updatedAt: meta.updated_at,
    unchanged: false,
    restaurant: restRow ? mapRestaurantRow(restRow) : undefined,
    categories: activeCategories.length > 0 ? activeCategories : undefined,
    deletedCategoryIds: deletedCategoryIds.length > 0 ? deletedCategoryIds : undefined,
    updatedDishes,
    deletedDishIds
  };
}

export async function getAdminStatus(
  db: SqlDb,
  envPasscode?: string
): Promise<{ initialized: boolean; requiresClaim: boolean; envConfigured: boolean }> {
  await ensureInitialized(db);
  const authRow = await db.queryOne<{ id: number }>('SELECT id FROM admin_auth WHERE id = 1');
  const envConfigured = Boolean(envPasscode && envPasscode.trim().length > 0);
  const initialized = envConfigured || Boolean(authRow);
  return {
    initialized,
    requiresClaim: !initialized,
    envConfigured
  };
}

async function createSession(db: SqlDb): Promise<{ token: string; expiresAt: string }> {
  const token = randomHex(32);
  const tokenHash = await sha256Hex(token);
  const now = nowIso();
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
  await db.run('DELETE FROM admin_sessions WHERE expires_at <= ?', [now]);
  await db.run(
    'INSERT INTO admin_sessions (token_hash, expires_at, created_at) VALUES (?, ?, ?)',
    [tokenHash, expiresAt, now]
  );
  return { token, expiresAt };
}

export async function claimAdminPassword(
  db: SqlDb,
  envPasscode: string | undefined,
  password: string
): Promise<{ token: string; expiresAt: string }> {
  await ensureInitialized(db);
  if (envPasscode && envPasscode.trim().length > 0) {
    throw new ApiError(409, 'تم ضبط رمز الإدارة عبر إعدادات السيرفر مسبقاً');
  }
  const existing = await db.queryOne<{ id: number }>('SELECT id FROM admin_auth WHERE id = 1');
  if (existing) {
    throw new ApiError(409, 'تم إعداد كلمة مرور الإدارة مسبقاً');
  }
  const trimmed = password.trim();
  if (trimmed.length < 8) {
    throw new ApiError(400, 'يجب أن تتكون كلمة المرور من 8 أحرف على الأقل');
  }

  const { hashHex, saltHex } = await hashPasswordPBKDF2(trimmed);
  await db.run(
    'INSERT INTO admin_auth (id, password_hash, password_salt, updated_at) VALUES (1, ?, ?, ?)',
    [hashHex, saltHex, nowIso()]
  );
  return createSession(db);
}

export async function loginAdmin(
  db: SqlDb,
  envPasscode: string | undefined,
  password: string
): Promise<{ token: string; expiresAt: string }> {
  await ensureInitialized(db);
  const candidate = password.trim();
  if (!candidate) {
    throw new ApiError(400, 'يرجى إدخال كلمة مرور الإدارة');
  }

  let verified = false;

  if (envPasscode && envPasscode.trim().length > 0) {
    const [a, b] = await Promise.all([
      sha256Hex(candidate),
      sha256Hex(envPasscode.trim())
    ]);
    if (constantTimeEqual(a, b)) {
      verified = true;
    }
  }

  if (!verified) {
    const row = await db.queryOne<{ password_hash: string; password_salt: string }>(
      'SELECT password_hash, password_salt FROM admin_auth WHERE id = 1'
    );
    if (row) {
      const { hashHex } = await hashPasswordPBKDF2(candidate, row.password_salt);
      if (constantTimeEqual(hashHex, row.password_hash)) {
        verified = true;
      }
    }
  }

  if (!verified) {
    throw new ApiError(401, 'كلمة مرور الإدارة غير صحيحة');
  }

  return createSession(db);
}

export async function verifyAdminBearer(db: SqlDb, authHeader: string | null | undefined): Promise<void> {
  await ensureInitialized(db);
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new ApiError(401, 'انتهت الجلسة أو يلزم تسجيل الدخول للإدارة');
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token || token.length < 16) {
    throw new ApiError(401, 'رمز الجلسة غير صالح');
  }
  const tokenHash = await sha256Hex(token);
  const now = nowIso();
  const row = await db.queryOne<{ token_hash: string }>(
    'SELECT token_hash FROM admin_sessions WHERE token_hash = ? AND expires_at > ?',
    [tokenHash, now]
  );
  if (!row) {
    throw new ApiError(401, 'انتهت جلسة الإدارة، يرجى تسجيل الدخول مجدداً');
  }
}

export async function logoutAdmin(db: SqlDb, authHeader: string | null | undefined): Promise<void> {
  await ensureInitialized(db);
  if (!authHeader || !authHeader.startsWith('Bearer ')) return;
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) return;
  const tokenHash = await sha256Hex(token);
  await db.run('DELETE FROM admin_sessions WHERE token_hash = ?', [tokenHash]);
}

export async function updateRestaurant(
  db: SqlDb,
  payload: Partial<RestaurantProfile>
): Promise<{ restaurant: RestaurantProfile; version: number; etag: string }> {
  await ensureInitialized(db);
  const existingRow = await db.queryOne<RestaurantRow>(
    'SELECT * FROM restaurant_profile WHERE id = 1'
  );
  const base = existingRow ? mapRestaurantRow(existingRow) : DIWAN_RESTAURANT_DEFAULT;

  const next: RestaurantProfile = {
    nameAr: sanitizeText(payload.nameAr ?? base.nameAr, 120) || base.nameAr,
    nameEn: sanitizeText(payload.nameEn ?? base.nameEn, 120) || base.nameEn,
    tagline: sanitizeText(payload.tagline ?? base.tagline, 300),
    aboutText: sanitizeText(payload.aboutText ?? base.aboutText, 1200),
    phone: sanitizeText(payload.phone ?? base.phone, 40),
    whatsapp: sanitizeText(payload.whatsapp ?? base.whatsapp, 40),
    deliveryFee: Math.max(0, Math.round(Number(payload.deliveryFee ?? base.deliveryFee) || 0)),
    instagram: sanitizeText(payload.instagram ?? base.instagram, 120),
    address: sanitizeText(payload.address ?? base.address, 250),
    mapUrl: sanitizeExternalUrl(payload.mapUrl ?? base.mapUrl, base.mapUrl),
    workingHours: sanitizeText(payload.workingHours ?? base.workingHours, 200),
    hospitalityNote: sanitizeText(payload.hospitalityNote ?? base.hospitalityNote, 300),
    heroImage: sanitizeImageUrl(payload.heroImage ?? base.heroImage) || base.heroImage
  };

  const sync = await bumpCatalogVersion(db);
  await db.run(
    `UPDATE restaurant_profile SET
      name_ar = ?, name_en = ?, tagline = ?, about_text = ?, phone = ?, whatsapp = ?,
      delivery_fee = ?, instagram = ?, address = ?, map_url = ?, working_hours = ?,
      hospitality_note = ?, hero_image = ?, version = ?, updated_at = ?
     WHERE id = 1`,
    [
      next.nameAr,
      next.nameEn,
      next.tagline,
      next.aboutText,
      next.phone,
      next.whatsapp,
      next.deliveryFee,
      next.instagram,
      next.address,
      next.mapUrl,
      next.workingHours,
      next.hospitalityNote,
      next.heroImage,
      sync.version,
      sync.updatedAt
    ]
  );

  next.version = sync.version;
  next.updatedAt = sync.updatedAt;
  return { restaurant: next, version: sync.version, etag: sync.etag };
}

export async function upsertCategory(
  db: SqlDb,
  media: MediaStore,
  categoryId: string | null,
  payload: Partial<CategoryMeta>
): Promise<{ category: CategoryMeta; version: number; etag: string }> {
  await ensureInitialized(db);
  const nameAr = sanitizeText(payload.nameAr, 100);
  const nameEn = sanitizeText(payload.nameEn, 100);
  if (!nameAr || !nameEn) {
    throw new ApiError(400, 'اسم القسم بالعربية والإنجليزية مطلوب');
  }
  const mealPeriod = payload.mealPeriod && VALID_MEAL_PERIODS.has(payload.mealPeriod)
    ? payload.mealPeriod
    : 'main';

  const id = categoryId ? sanitizeSlugId(categoryId, 'cat') : sanitizeSlugId(`cat-${nameEn}`, 'cat');
  const existing = await db.queryOne<CategoryRow>('SELECT * FROM categories WHERE id = ?', [id]);
  const nextImage = payload.image !== undefined ? sanitizeImageUrl(payload.image) : existing?.image || '';
  const imageChanged = existing && existing.image !== nextImage;
  const imageEtag = imageChanged
    ? `cat-${id}-${randomHex(4)}`
    : existing?.image_etag || `cat-${id}-${randomHex(4)}`;

  if (imageChanged && existing?.image) {
    const oldKey = extractMediaKeyFromUrl(existing.image);
    if (oldKey) await media.delete(oldKey);
  }

  const maxOrderRow = await db.queryOne<{ max_order: number }>(
    'SELECT COALESCE(MAX(sort_order), 0) AS max_order FROM categories WHERE deleted = 0'
  );
  const sortOrder =
    payload.sortOrder !== undefined
      ? Math.max(0, Math.round(Number(payload.sortOrder) || 0))
      : existing?.sort_order ?? Number(maxOrderRow?.max_order || 0) + 1;

  const sync = await bumpCatalogVersion(db);

  if (existing) {
    await db.run(
      `UPDATE categories SET
        name_ar = ?, name_en = ?, subtitle = ?, meal_period = ?, image = ?, image_etag = ?,
        sort_order = ?, deleted = 0, version = ?, updated_at = ?
       WHERE id = ?`,
      [
        nameAr,
        nameEn,
        sanitizeText(payload.subtitle ?? existing.subtitle, 200),
        mealPeriod,
        nextImage,
        imageEtag,
        sortOrder,
        sync.version,
        sync.updatedAt,
        id
      ]
    );
  } else {
    await db.run(
      `INSERT INTO categories (
        id, name_ar, name_en, subtitle, meal_period, image, image_etag, sort_order, deleted, version, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`,
      [
        id,
        nameAr,
        nameEn,
        sanitizeText(payload.subtitle, 200),
        mealPeriod,
        nextImage,
        imageEtag,
        sortOrder,
        sync.version,
        sync.updatedAt
      ]
    );
  }

  const saved = await db.queryOne<CategoryRow>('SELECT * FROM categories WHERE id = ?', [id]);
  return {
    category: saved ? mapCategoryRow(saved) : {
      id,
      nameAr,
      nameEn,
      subtitle: sanitizeText(payload.subtitle, 200),
      mealPeriod,
      image: nextImage || undefined,
      imageEtag,
      sortOrder,
      version: sync.version,
      updatedAt: sync.updatedAt
    },
    version: sync.version,
    etag: sync.etag
  };
}

export async function deleteCategory(
  db: SqlDb,
  media: MediaStore,
  categoryId: string
): Promise<{ deletedId: string; version: number; etag: string }> {
  await ensureInitialized(db);
  const existing = await db.queryOne<CategoryRow>(
    'SELECT * FROM categories WHERE id = ? AND deleted = 0',
    [categoryId]
  );
  if (!existing) {
    throw new ApiError(404, 'التصنيف غير موجود');
  }

  const activeDishCount = await db.queryOne<{ cnt: number }>(
    'SELECT COUNT(*) AS cnt FROM dishes WHERE category_id = ? AND deleted = 0',
    [categoryId]
  );
  if ((activeDishCount?.cnt ?? 0) > 0) {
    throw new ApiError(400, 'لا يمكن حذف تصنيف يحتوي على أطباق نشطة؛ انقل الأطباق أو احذفها أولاً');
  }

  if (existing.image) {
    const oldKey = extractMediaKeyFromUrl(existing.image);
    if (oldKey) await media.delete(oldKey);
  }

  const sync = await bumpCatalogVersion(db);
  await db.run(
    'UPDATE categories SET deleted = 1, version = ?, updated_at = ? WHERE id = ?',
    [sync.version, sync.updatedAt, categoryId]
  );

  return { deletedId: categoryId, version: sync.version, etag: sync.etag };
}

export async function upsertDish(
  db: SqlDb,
  media: MediaStore,
  dishId: string | null,
  payload: Partial<Dish>
): Promise<{ dish: Dish; version: number; etag: string }> {
  await ensureInitialized(db);
  const existing = dishId
    ? await db.queryOne<DishRow>('SELECT * FROM dishes WHERE id = ? AND deleted = 0', [dishId])
    : null;

  if (dishId && !existing) {
    throw new ApiError(404, 'الطبق غير موجود');
  }

  const nameAr = sanitizeText(payload.nameAr ?? existing?.name_ar, 140);
  const nameEn = sanitizeText(payload.nameEn ?? existing?.name_en, 140);
  if (!nameAr || !nameEn) {
    throw new ApiError(400, 'اسم الطبق بالعربية والإنجليزية مطلوب');
  }

  const categoryId = sanitizeText(payload.categoryId ?? existing?.category_id, 64);
  const catExists = await db.queryOne<{ id: string; meal_period: Exclude<MealPeriod, 'all'> }>(
    'SELECT id, meal_period FROM categories WHERE id = ? AND deleted = 0',
    [categoryId]
  );
  if (!catExists) {
    throw new ApiError(400, 'التصنيف المحدد غير موجود');
  }

  const mealPeriod =
    payload.mealPeriod && VALID_MEAL_PERIODS.has(payload.mealPeriod)
      ? payload.mealPeriod
      : existing?.meal_period || catExists.meal_period;

  const id = existing?.id || sanitizeSlugId(payload.id || `dish-${nameEn}`, 'dish');
  const nextImage = payload.image !== undefined ? sanitizeImageUrl(payload.image) : existing?.image || '';
  const imageChanged = existing ? existing.image !== nextImage : true;
  const imageEtag = imageChanged
    ? `dish-${id}-${randomHex(4)}`
    : existing?.image_etag || `dish-${id}-${randomHex(4)}`;

  if (existing && imageChanged && existing.image) {
    const oldKey = extractMediaKeyFromUrl(existing.image);
    if (oldKey) await media.delete(oldKey);
  }

  const ingredients = Array.isArray(payload.ingredients)
    ? payload.ingredients.map((x) => sanitizeText(x, 120)).filter(Boolean)
    : safeJsonArray(existing?.ingredients_json);

  const allergens = Array.isArray(payload.allergens)
    ? payload.allergens.map((x) => sanitizeText(x, 60)).filter(Boolean)
    : safeJsonArray(existing?.allergens_json);

  const price = Math.max(0, Math.round(Number(payload.price ?? existing?.price ?? 0) || 0));
  const calories = Math.max(0, Math.round(Number(payload.calories ?? existing?.calories ?? 0) || 0));
  const featured = payload.featured !== undefined ? (payload.featured ? 1 : 0) : existing?.featured ?? 0;
  const visible = payload.visible !== undefined ? (payload.visible ? 1 : 0) : existing?.visible ?? 1;
  const signatureTag =
    payload.signatureTag !== undefined
      ? sanitizeText(payload.signatureTag, 40) || null
      : existing?.signature_tag ?? null;

  const sync = await bumpCatalogVersion(db);

  if (existing) {
    await db.run(
      `UPDATE dishes SET
        category_id = ?, name_ar = ?, name_en = ?, description = ?, ingredients_json = ?,
        preparation = ?, portion = ?, calories = ?, prep_time = ?, price = ?, allergens_json = ?,
        image = ?, image_etag = ?, featured = ?, signature_tag = ?, meal_period = ?, visible = ?,
        deleted = 0, version = ?, updated_at = ?
       WHERE id = ?`,
      [
        categoryId,
        nameAr,
        nameEn,
        sanitizeText(payload.description ?? existing.description, 800),
        JSON.stringify(ingredients),
        sanitizeText(payload.preparation ?? existing.preparation, 600),
        sanitizeText(payload.portion ?? existing.portion, 80),
        calories,
        sanitizeText(payload.prepTime ?? existing.prep_time, 60),
        price,
        JSON.stringify(allergens),
        nextImage,
        imageEtag,
        featured,
        signatureTag,
        mealPeriod,
        visible,
        sync.version,
        sync.updatedAt,
        id
      ]
    );
  } else {
    await db.run(
      `INSERT INTO dishes (
        id, category_id, name_ar, name_en, description, ingredients_json, preparation,
        portion, calories, prep_time, price, allergens_json, image, image_etag,
        featured, signature_tag, meal_period, visible, deleted, version, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`,
      [
        id,
        categoryId,
        nameAr,
        nameEn,
        sanitizeText(payload.description, 800),
        JSON.stringify(ingredients),
        sanitizeText(payload.preparation, 600),
        sanitizeText(payload.portion, 80),
        calories,
        sanitizeText(payload.prepTime, 60),
        price,
        JSON.stringify(allergens),
        nextImage,
        imageEtag,
        featured,
        signatureTag,
        mealPeriod,
        visible,
        sync.version,
        sync.updatedAt
      ]
    );
  }

  if (Array.isArray(payload.addons)) {
    await db.run('DELETE FROM dish_addons WHERE dish_id = ?', [id]);
    for (let idx = 0; idx < payload.addons.length; idx++) {
      const addon = payload.addons[idx];
      const addonNameAr = sanitizeText(addon.nameAr, 80);
      if (!addonNameAr) continue;
      await db.run(
        `INSERT INTO dish_addons (id, dish_id, name_ar, name_en, price, swatch_color, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          sanitizeSlugId(addon.id || `ad-${idx}`, 'ad'),
          id,
          addonNameAr,
          sanitizeText(addon.nameEn || addonNameAr, 80),
          Math.max(0, Math.round(Number(addon.price) || 0)),
          /^#[0-9a-fA-F]{6}$/.test(String(addon.swatchColor || '')) ? addon.swatchColor : '#E5E7EB',
          idx
        ]
      );
    }
  }

  const savedRow = await db.queryOne<DishRow>('SELECT * FROM dishes WHERE id = ?', [id]);
  const savedAddons = await db.queryAll<AddonRow>(
    'SELECT * FROM dish_addons WHERE dish_id = ? ORDER BY sort_order ASC',
    [id]
  );
  const dish = savedRow ? mapDishRows([savedRow], savedAddons)[0] : ({} as Dish);

  return { dish, version: sync.version, etag: sync.etag };
}

export async function deleteDish(
  db: SqlDb,
  media: MediaStore,
  dishId: string
): Promise<{ deletedId: string; version: number; etag: string }> {
  await ensureInitialized(db);
  const existing = await db.queryOne<DishRow>(
    'SELECT * FROM dishes WHERE id = ? AND deleted = 0',
    [dishId]
  );
  if (!existing) {
    throw new ApiError(404, 'الطبق غير موجود');
  }

  if (existing.image) {
    const oldKey = extractMediaKeyFromUrl(existing.image);
    if (oldKey) await media.delete(oldKey);
  }

  await db.run('DELETE FROM dish_addons WHERE dish_id = ?', [dishId]);
  const sync = await bumpCatalogVersion(db);
  await db.run(
    'UPDATE dishes SET deleted = 1, version = ?, updated_at = ? WHERE id = ?',
    [sync.version, sync.updatedAt, dishId]
  );

  return { deletedId: dishId, version: sync.version, etag: sync.etag };
}

export async function storeUploadedImage(
  media: MediaStore,
  bytes: Uint8Array,
  scope: string,
  previousUrl?: string | null
): Promise<{ url: string; etag: string; contentType: string; size: number }> {
  if (!bytes || bytes.length === 0) {
    throw new ApiError(400, 'الملف المرفوع فارغ');
  }
  if (bytes.length > MAX_UPLOAD_BYTES) {
    throw new ApiError(413, 'حجم الصورة يتجاوز الحد المسموح (5 ميغابايت)');
  }
  const detected = detectImageMime(bytes);
  if (!detected) {
    throw new ApiError(400, 'يرجى رفع صورة بصيغة WebP أو AVIF أو PNG أو JPEG صالحة');
  }

  const safeScope = scope === 'category' || scope === 'hero' ? scope : 'dish';
  const key = `uploads/${safeScope}-${Date.now()}-${randomHex(6)}.${detected.ext}`;
  const { etag } = await media.put(key, bytes, detected.mime);

  const oldKey = extractMediaKeyFromUrl(previousUrl);
  if (oldKey && oldKey !== key) {
    await media.delete(oldKey);
  }

  return {
    url: `/api/media/${key}`,
    etag,
    contentType: detected.mime,
    size: bytes.length
  };
}
