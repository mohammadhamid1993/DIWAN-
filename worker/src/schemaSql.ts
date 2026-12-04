export const SCHEMA_STATEMENTS: string[] = [
  `CREATE TABLE IF NOT EXISTS restaurant_profile (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    name_ar TEXT NOT NULL,
    name_en TEXT NOT NULL,
    tagline TEXT NOT NULL,
    about_text TEXT NOT NULL,
    phone TEXT NOT NULL,
    whatsapp TEXT NOT NULL,
    delivery_fee INTEGER NOT NULL DEFAULT 2500,
    instagram TEXT NOT NULL,
    address TEXT NOT NULL,
    map_url TEXT NOT NULL,
    working_hours TEXT NOT NULL,
    hospitality_note TEXT NOT NULL,
    hero_image TEXT NOT NULL,
    version INTEGER NOT NULL DEFAULT 1,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    name_ar TEXT NOT NULL,
    name_en TEXT NOT NULL,
    subtitle TEXT NOT NULL,
    meal_period TEXT NOT NULL CHECK (meal_period IN ('breakfast', 'main', 'sweets_drinks')),
    image TEXT NOT NULL DEFAULT '',
    image_etag TEXT NOT NULL DEFAULT '',
    sort_order INTEGER NOT NULL DEFAULT 0,
    deleted INTEGER NOT NULL DEFAULT 0,
    version INTEGER NOT NULL DEFAULT 1,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS dishes (
    id TEXT PRIMARY KEY,
    category_id TEXT NOT NULL,
    name_ar TEXT NOT NULL,
    name_en TEXT NOT NULL,
    description TEXT NOT NULL,
    ingredients_json TEXT NOT NULL DEFAULT '[]',
    preparation TEXT NOT NULL DEFAULT '',
    portion TEXT NOT NULL DEFAULT '',
    calories INTEGER NOT NULL DEFAULT 0,
    prep_time TEXT NOT NULL DEFAULT '',
    price INTEGER NOT NULL DEFAULT 0,
    allergens_json TEXT NOT NULL DEFAULT '[]',
    image TEXT NOT NULL DEFAULT '',
    image_etag TEXT NOT NULL DEFAULT '',
    featured INTEGER NOT NULL DEFAULT 0,
    signature_tag TEXT DEFAULT NULL,
    meal_period TEXT NOT NULL CHECK (meal_period IN ('breakfast', 'main', 'sweets_drinks')),
    visible INTEGER NOT NULL DEFAULT 1,
    deleted INTEGER NOT NULL DEFAULT 0,
    version INTEGER NOT NULL DEFAULT 1,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (category_id) REFERENCES categories(id)
  )`,
  `CREATE TABLE IF NOT EXISTS dish_addons (
    id TEXT NOT NULL,
    dish_id TEXT NOT NULL,
    name_ar TEXT NOT NULL,
    name_en TEXT NOT NULL,
    price INTEGER NOT NULL DEFAULT 0,
    swatch_color TEXT NOT NULL DEFAULT '#E5E7EB',
    sort_order INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (dish_id, id),
    FOREIGN KEY (dish_id) REFERENCES dishes(id) ON DELETE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS sync_meta (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    catalog_version INTEGER NOT NULL DEFAULT 1,
    catalog_etag TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS admin_auth (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    password_hash TEXT NOT NULL,
    password_salt TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS admin_sessions (
    token_hash TEXT PRIMARY KEY,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_dishes_category ON dishes(category_id)`,
  `CREATE INDEX IF NOT EXISTS idx_dishes_version ON dishes(version)`,
  `CREATE INDEX IF NOT EXISTS idx_categories_version ON categories(version)`,
  `CREATE INDEX IF NOT EXISTS idx_admin_sessions_expires ON admin_sessions(expires_at)`
];
