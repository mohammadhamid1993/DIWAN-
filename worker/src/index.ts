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
} from './menuService';

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<{ success: boolean }>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

interface R2ObjectBody {
  arrayBuffer(): Promise<ArrayBuffer>;
  httpEtag?: string;
  httpMetadata?: { contentType?: string };
}

interface R2Bucket {
  put(
    key: string,
    value: ArrayBuffer | Uint8Array | ReadableStream,
    options?: { httpMetadata?: { contentType?: string; cacheControl?: string } }
  ): Promise<{ etag?: string; httpEtag?: string } | null>;
  get(key: string): Promise<R2ObjectBody | null>;
  delete(key: string): Promise<void>;
}

interface AssetsFetcher {
  fetch(request: Request): Promise<Response>;
}

export interface Env {
  DB: D1Database;
  MEDIA_BUCKET: R2Bucket;
  ASSETS?: AssetsFetcher;
  ADMIN_PASSCODE?: string;
}

function createD1Adapter(d1: D1Database): SqlDb {
  return {
    async execStatement(sql: string) {
      await d1.prepare(sql).run();
    },
    async queryAll<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
      const stmt = params.length > 0 ? d1.prepare(sql).bind(...params) : d1.prepare(sql);
      const res = await stmt.all<T>();
      return res.results || [];
    },
    async queryOne<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T | null> {
      const stmt = params.length > 0 ? d1.prepare(sql).bind(...params) : d1.prepare(sql);
      return stmt.first<T>();
    },
    async run(sql: string, params: unknown[] = []): Promise<void> {
      const stmt = params.length > 0 ? d1.prepare(sql).bind(...params) : d1.prepare(sql);
      await stmt.run();
    }
  };
}

function createR2Adapter(bucket: R2Bucket): MediaStore {
  return {
    async put(key: string, body: Uint8Array, contentType: string) {
      const obj = await bucket.put(key, body, {
        httpMetadata: {
          contentType,
          cacheControl: 'public, max-age=31536000, immutable'
        }
      });
      return { etag: obj?.httpEtag || obj?.etag || `"${Date.now()}"` };
    },
    async get(key: string) {
      const obj = await bucket.get(key);
      if (!obj) return null;
      return {
        body: await obj.arrayBuffer(),
        contentType: obj.httpMetadata?.contentType || 'application/octet-stream',
        etag: obj.httpEtag || `"${key}"`
      };
    },
    async delete(key: string) {
      await bucket.delete(key);
    }
  };
}

function jsonResponse(
  data: unknown,
  status = 200,
  headers: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      ...headers
    }
  });
}

function adminNoStoreHeaders(): Record<string, string> {
  return {
    'Cache-Control': 'no-store, no-cache, must-revalidate, private',
    Pragma: 'no-cache'
  };
}

function etagMatches(request: Request, etag: string): boolean {
  const ifNoneMatch = request.headers.get('If-None-Match');
  if (!ifNoneMatch) return false;
  return ifNoneMatch
    .split(',')
    .map((x) => x.trim())
    .some((tag) => tag === etag || tag === `W/${etag}`);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const pathname = url.pathname;

    if (!pathname.startsWith('/api/')) {
      if (env.ASSETS) {
        return env.ASSETS.fetch(request);
      }
      return new Response('Not Found', { status: 404 });
    }

    const db = createD1Adapter(env.DB);
    const media = createR2Adapter(env.MEDIA_BUCKET);

    try {
      // Health check
      if (pathname === '/api/health' && request.method === 'GET') {
        await ensureInitialized(db);
        const meta = await getCatalogEtag(db);
        return jsonResponse({ ok: true, backend: 'cloudflare-d1-r2', version: meta.version });
      }

      // Public full catalog with ETag support
      if (pathname === '/api/menu' && request.method === 'GET') {
        const meta = await getCatalogEtag(db);
        if (etagMatches(request, meta.etag)) {
          return new Response(null, {
            status: 304,
            headers: {
              ETag: meta.etag,
              'Last-Modified': new Date(meta.updatedAt).toUTCString(),
              'Cache-Control': 'public, max-age=0, must-revalidate'
            }
          });
        }
        const catalog = await getFullMenuCatalog(db);
        return jsonResponse(catalog, 200, {
          ETag: catalog.etag,
          'Last-Modified': new Date(catalog.updatedAt).toUTCString(),
          'Cache-Control': 'public, max-age=0, must-revalidate'
        });
      }

      // Incremental delta sync endpoint
      if (pathname === '/api/menu/delta' && request.method === 'GET') {
        const sinceVersion = Number(url.searchParams.get('sinceVersion') || 0);
        const meta = await getCatalogEtag(db);
        if (etagMatches(request, meta.etag)) {
          return new Response(null, {
            status: 304,
            headers: {
              ETag: meta.etag,
              'Last-Modified': new Date(meta.updatedAt).toUTCString(),
              'Cache-Control': 'public, max-age=0, must-revalidate'
            }
          });
        }
        const delta = await getMenuDelta(db, sinceVersion);
        return jsonResponse(delta, 200, {
          ETag: delta.etag,
          'Last-Modified': new Date(delta.updatedAt).toUTCString(),
          'Cache-Control': 'public, max-age=0, must-revalidate'
        });
      }

      // Serve uploaded images from Cloudflare R2
      if (pathname.startsWith('/api/media/') && request.method === 'GET') {
        const key = decodeURIComponent(pathname.slice('/api/media/'.length)).replace(/^\/+/, '');
        if (!key || key.includes('..') || !/^[a-zA-Z0-9/_\-.]+$/.test(key)) {
          return jsonResponse({ error: 'Invalid media key' }, 400);
        }
        const obj = await media.get(key);
        if (!obj) {
          return new Response('Not Found', { status: 404 });
        }
        if (etagMatches(request, obj.etag)) {
          return new Response(null, {
            status: 304,
            headers: {
              ETag: obj.etag,
              'Cache-Control': 'public, max-age=31536000, immutable'
            }
          });
        }
        return new Response(obj.body as BodyInit, {
          status: 200,
          headers: {
            'Content-Type': obj.contentType,
            ETag: obj.etag,
            'Cache-Control': 'public, max-age=31536000, immutable',
            'X-Content-Type-Options': 'nosniff'
          }
        });
      }

      // Admin authentication routes (strict no-store)
      if (pathname === '/api/admin/status' && request.method === 'GET') {
        const status = await getAdminStatus(db, env.ADMIN_PASSCODE);
        return jsonResponse(status, 200, adminNoStoreHeaders());
      }

      if (pathname === '/api/admin/claim' && request.method === 'POST') {
        const body = (await request.json().catch(() => ({}))) as { password?: string };
        const session = await claimAdminPassword(db, env.ADMIN_PASSCODE, String(body.password || ''));
        return jsonResponse(session, 201, adminNoStoreHeaders());
      }

      if (pathname === '/api/admin/login' && request.method === 'POST') {
        const body = (await request.json().catch(() => ({}))) as { password?: string };
        const session = await loginAdmin(db, env.ADMIN_PASSCODE, String(body.password || ''));
        return jsonResponse(session, 200, adminNoStoreHeaders());
      }

      if (pathname === '/api/admin/logout' && request.method === 'POST') {
        await logoutAdmin(db, request.headers.get('Authorization'));
        return jsonResponse({ ok: true }, 200, adminNoStoreHeaders());
      }

      // All remaining /api/admin/* endpoints require valid Bearer session
      if (pathname.startsWith('/api/admin/')) {
        await verifyAdminBearer(db, request.headers.get('Authorization'));

        if (pathname === '/api/admin/restaurant' && request.method === 'PUT') {
          const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
          const res = await updateRestaurant(db, body);
          return jsonResponse(res, 200, adminNoStoreHeaders());
        }

        if (pathname === '/api/admin/categories' && request.method === 'POST') {
          const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
          const res = await upsertCategory(db, media, null, body);
          return jsonResponse(res, 201, adminNoStoreHeaders());
        }

        if (pathname.startsWith('/api/admin/categories/') && request.method === 'PUT') {
          const id = decodeURIComponent(pathname.slice('/api/admin/categories/'.length));
          const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
          const res = await upsertCategory(db, media, id, body);
          return jsonResponse(res, 200, adminNoStoreHeaders());
        }

        if (pathname.startsWith('/api/admin/categories/') && request.method === 'DELETE') {
          const id = decodeURIComponent(pathname.slice('/api/admin/categories/'.length));
          const res = await deleteCategory(db, media, id);
          return jsonResponse(res, 200, adminNoStoreHeaders());
        }

        if (pathname === '/api/admin/dishes' && request.method === 'POST') {
          const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
          const res = await upsertDish(db, media, null, body);
          return jsonResponse(res, 201, adminNoStoreHeaders());
        }

        if (pathname.startsWith('/api/admin/dishes/') && request.method === 'PUT') {
          const id = decodeURIComponent(pathname.slice('/api/admin/dishes/'.length));
          const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
          const res = await upsertDish(db, media, id, body);
          return jsonResponse(res, 200, adminNoStoreHeaders());
        }

        if (pathname.startsWith('/api/admin/dishes/') && request.method === 'DELETE') {
          const id = decodeURIComponent(pathname.slice('/api/admin/dishes/'.length));
          const res = await deleteDish(db, media, id);
          return jsonResponse(res, 200, adminNoStoreHeaders());
        }

        if (pathname === '/api/admin/upload-image' && request.method === 'POST') {
          const scope = url.searchParams.get('scope') || 'dish';
          const previousUrl = url.searchParams.get('previousUrl');
          const contentType = request.headers.get('Content-Type') || '';
          let bytes: Uint8Array;
          if (contentType.includes('multipart/form-data')) {
            const form = await request.formData();
            const file = form.get('file');
            if (!file || typeof file === 'string') {
              throw new ApiError(400, 'يرجى إرفاق ملف الصورة');
            }
            bytes = new Uint8Array(await file.arrayBuffer());
          } else {
            bytes = new Uint8Array(await request.arrayBuffer());
          }
          const uploaded = await storeUploadedImage(media, bytes, scope, previousUrl);
          return jsonResponse(uploaded, 201, adminNoStoreHeaders());
        }
      }

      return jsonResponse({ error: 'المسار غير موجود' }, 404);
    } catch (err) {
      if (err instanceof ApiError) {
        return jsonResponse({ error: err.message }, err.status, adminNoStoreHeaders());
      }
      console.error('Worker API error:', err);
      return jsonResponse({ error: 'حدث خطأ في الخادم' }, 500, adminNoStoreHeaders());
    }
  }
};
