import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import { createRequire } from 'module';
import path from 'path';
import {
  ApiError,
  claimAdminPassword,
  deleteCategory,
  deleteDish,
  ensureInitialized,
  getAdminStatus,
  getCatalogEtag,
  getFullMenuCatalog,
  getMenuDelta,
  loginAdmin,
  logoutAdmin,
  type MediaStore,
  type SqlDb,
  storeUploadedImage,
  updateRestaurant,
  upsertCategory,
  upsertDish,
  verifyAdminBearer
} from './worker/src/menuService';

const require = createRequire(import.meta.url);
const { DatabaseSync } = require('node:sqlite') as {
  DatabaseSync: new (path: string) => {
    exec(sql: string): void;
    prepare(sql: string): {
      all(...params: unknown[]): unknown[];
      get(...params: unknown[]): unknown;
      run(...params: unknown[]): void;
    };
  };
};

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(process.cwd(), '.data');
const DB_PATH = path.join(DATA_DIR, 'diwan.sqlite');
const MEDIA_ROOT = path.join(DATA_DIR, 'r2-media');

fs.mkdirSync(MEDIA_ROOT, { recursive: true });
const sqlite = new DatabaseSync(DB_PATH);
sqlite.exec('PRAGMA journal_mode = WAL;');
sqlite.exec('PRAGMA foreign_keys = ON;');

function createSqliteAdapter(): SqlDb {
  return {
    async execStatement(sql: string) {
      sqlite.exec(sql);
    },
    async queryAll<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
      return sqlite.prepare(sql).all(...params) as T[];
    },
    async queryOne<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T | null> {
      const row = sqlite.prepare(sql).get(...params);
      return (row as T | undefined) ?? null;
    },
    async run(sql: string, params: unknown[] = []): Promise<void> {
      sqlite.prepare(sql).run(...params);
    }
  };
}

function createLocalMediaStore(): MediaStore {
  const safeResolve = (key: string) => {
    const normalized = key.replace(/^\/+/, '');
    if (!normalized || normalized.includes('..') || !/^[a-zA-Z0-9/_\-.]+$/.test(normalized)) {
      throw new ApiError(400, 'مسار الملف غير صالح');
    }
    const target = path.resolve(MEDIA_ROOT, normalized);
    if (!target.startsWith(MEDIA_ROOT + path.sep)) {
      throw new ApiError(400, 'مسار الملف غير صالح');
    }
    return target;
  };

  return {
    async put(key: string, body: Uint8Array, contentType: string) {
      const filePath = safeResolve(key);
      fs.mkdirSync(path.dirname(filePath), { recursive: true });
      fs.writeFileSync(filePath, body);
      const etag = `"local-${Date.now()}-${body.byteLength}"`;
      fs.writeFileSync(
        `${filePath}.meta.json`,
        JSON.stringify({ contentType, etag }),
        'utf8'
      );
      return { etag };
    },
    async get(key: string) {
      const filePath = safeResolve(key);
      if (!fs.existsSync(filePath)) return null;
      const body = fs.readFileSync(filePath);
      let contentType = 'application/octet-stream';
      let etag = `"local-${body.byteLength}"`;
      const metaPath = `${filePath}.meta.json`;
      if (fs.existsSync(metaPath)) {
        try {
          const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
          if (meta.contentType) contentType = meta.contentType;
          if (meta.etag) etag = meta.etag;
        } catch {
          // ignore
        }
      }
      return { body, contentType, etag };
    },
    async delete(key: string) {
      try {
        const filePath = safeResolve(key);
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        if (fs.existsSync(`${filePath}.meta.json`)) fs.unlinkSync(`${filePath}.meta.json`);
      } catch {
        // ignore missing files
      }
    }
  };
}

function etagMatches(req: Request, etag: string): boolean {
  const header = req.headers['if-none-match'];
  if (!header) return false;
  return String(header)
    .split(',')
    .map((x) => x.trim())
    .some((tag) => tag === etag || tag === `W/${etag}`);
}

function setAdminNoStore(res: Response): void {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');
}

export async function createApp() {
  const app = express();
  const db = createSqliteAdapter();
  const media = createLocalMediaStore();
  const envPasscode = process.env.ADMIN_PASSCODE;

  await ensureInitialized(db);

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    next();
  });

  app.use('/api/admin/upload-image', express.raw({ type: '*/*', limit: '6mb' }));
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', async (_req, res, next) => {
    try {
      const meta = await getCatalogEtag(db);
      res.json({ ok: true, backend: 'local-sqlite-media', version: meta.version });
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/menu', async (req, res, next) => {
    try {
      const meta = await getCatalogEtag(db);
      if (etagMatches(req, meta.etag)) {
        res.setHeader('ETag', meta.etag);
        res.setHeader('Last-Modified', new Date(meta.updatedAt).toUTCString());
        res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
        res.status(304).end();
        return;
      }
      const catalog = await getFullMenuCatalog(db);
      res.setHeader('ETag', catalog.etag);
      res.setHeader('Last-Modified', new Date(catalog.updatedAt).toUTCString());
      res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
      res.json(catalog);
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/menu/delta', async (req, res, next) => {
    try {
      const sinceVersion = Number(req.query.sinceVersion || 0);
      const meta = await getCatalogEtag(db);
      if (etagMatches(req, meta.etag)) {
        res.setHeader('ETag', meta.etag);
        res.setHeader('Last-Modified', new Date(meta.updatedAt).toUTCString());
        res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
        res.status(304).end();
        return;
      }
      const delta = await getMenuDelta(db, sinceVersion);
      res.setHeader('ETag', delta.etag);
      res.setHeader('Last-Modified', new Date(delta.updatedAt).toUTCString());
      res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
      res.json(delta);
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/media/*', async (req, res, next) => {
    try {
      const key = decodeURIComponent(req.path.slice('/api/media/'.length)).replace(/^\/+/, '');
      const obj = await media.get(key);
      if (!obj) {
        res.status(404).send('Not Found');
        return;
      }
      if (etagMatches(req, obj.etag)) {
        res.setHeader('ETag', obj.etag);
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        res.status(304).end();
        return;
      }
      res.setHeader('Content-Type', obj.contentType);
      res.setHeader('ETag', obj.etag);
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.send(Buffer.from(obj.body as Uint8Array));
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/admin/status', async (_req, res, next) => {
    try {
      setAdminNoStore(res);
      res.json(await getAdminStatus(db, envPasscode));
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/admin/claim', async (req, res, next) => {
    try {
      setAdminNoStore(res);
      const session = await claimAdminPassword(db, envPasscode, String(req.body?.password || ''));
      res.status(201).json(session);
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/admin/login', async (req, res, next) => {
    try {
      setAdminNoStore(res);
      const session = await loginAdmin(db, envPasscode, String(req.body?.password || ''));
      res.json(session);
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/admin/logout', async (req, res, next) => {
    try {
      setAdminNoStore(res);
      await logoutAdmin(db, req.headers.authorization);
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });

  const requireAdmin = async (req: Request, res: Response, next: NextFunction) => {
    try {
      setAdminNoStore(res);
      await verifyAdminBearer(db, req.headers.authorization);
      next();
    } catch (err) {
      next(err);
    }
  };

  app.put('/api/admin/restaurant', requireAdmin, async (req, res, next) => {
    try {
      res.json(await updateRestaurant(db, req.body || {}));
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/admin/categories', requireAdmin, async (req, res, next) => {
    try {
      res.status(201).json(await upsertCategory(db, media, null, req.body || {}));
    } catch (err) {
      next(err);
    }
  });

  app.put('/api/admin/categories/:id', requireAdmin, async (req, res, next) => {
    try {
      res.json(await upsertCategory(db, media, String(req.params.id), req.body || {}));
    } catch (err) {
      next(err);
    }
  });

  app.delete('/api/admin/categories/:id', requireAdmin, async (req, res, next) => {
    try {
      res.json(await deleteCategory(db, media, String(req.params.id)));
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/admin/dishes', requireAdmin, async (req, res, next) => {
    try {
      res.status(201).json(await upsertDish(db, media, null, req.body || {}));
    } catch (err) {
      next(err);
    }
  });

  app.put('/api/admin/dishes/:id', requireAdmin, async (req, res, next) => {
    try {
      res.json(await upsertDish(db, media, String(req.params.id), req.body || {}));
    } catch (err) {
      next(err);
    }
  });

  app.delete('/api/admin/dishes/:id', requireAdmin, async (req, res, next) => {
    try {
      res.json(await deleteDish(db, media, String(req.params.id)));
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/admin/upload-image', requireAdmin, async (req, res, next) => {
    try {
      const scope = String(req.query.scope || 'dish');
      const previousUrl = req.query.previousUrl ? String(req.query.previousUrl) : null;
      const body = req.body instanceof Buffer ? new Uint8Array(req.body) : new Uint8Array(0);
      res.status(201).json(await storeUploadedImage(media, body, scope, previousUrl));
    } catch (err) {
      next(err);
    }
  });

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    setAdminNoStore(res);
    if (err instanceof ApiError) {
      res.status(err.status).json({ error: err.message });
      return;
    }
    console.error('Server API error:', err);
    res.status(500).json({ error: 'حدث خطأ في الخادم' });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  return app;
}

if (process.env.DIWAN_NO_LISTEN !== '1') {
  createApp().then((app) => {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`DIWAN server listening on http://0.0.0.0:${PORT}`);
    });
  });
}
