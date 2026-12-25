import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const KV_SOCIAL_KEY = 'trustnet:social:v1';

const COMMON_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
  'Pragma': 'no-cache',
  'Expires': '0'
};

interface SocialStore {
  likesByPost: Record<string, string[]>;
  comments: any[];
  posts: any[];
  updatedAt: string;
}

const EMPTY_STORE: SocialStore = {
  likesByPost: {},
  comments: [],
  posts: [],
  updatedAt: new Date().toISOString()
};

let memoryStore: SocialStore = {
  likesByPost: {},
  comments: [],
  posts: [],
  updatedAt: new Date().toISOString()
};

function sendJson(res: any, statusCode: number, data: any) {
  if (res && typeof res.setHeader === 'function') {
    for (const [k, v] of Object.entries(COMMON_HEADERS)) {
      res.setHeader(k, v);
    }
  }
  if (res && typeof res.status === 'function') {
    return res.status(statusCode).json(data);
  }
  if (res && typeof res.writeHead === 'function') {
    res.writeHead(statusCode, COMMON_HEADERS);
    res.end(JSON.stringify(data));
    return;
  }
  if (typeof Response !== 'undefined' && typeof Response.json === 'function') {
    return Response.json(data, { status: statusCode, headers: COMMON_HEADERS });
  }
}

function getProjectPath(): string {
  return path.resolve(process.cwd(), 'data', 'social.json');
}

function getTmpPath(): string {
  return path.join(os.tmpdir(), 'trustnet_social_runtime.json');
}

function readStoreFileSafe(filePath: string): SocialStore | null {
  try {
    if (fs.existsSync(filePath)) {
      const parsed = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
      if (parsed && typeof parsed === 'object') {
        return {
          likesByPost: parsed.likesByPost && typeof parsed.likesByPost === 'object' ? parsed.likesByPost : {},
          comments: Array.isArray(parsed.comments) ? parsed.comments : [],
          posts: Array.isArray(parsed.posts) ? parsed.posts : [],
          updatedAt: parsed.updatedAt || new Date().toISOString()
        };
      }
    }
  } catch {
    // ignore
  }
  return null;
}

function getKvCredentials(): { url: string; token: string } | null {
  const url = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').trim();
  const token = (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();
  if (url && token) return { url: url.replace(/\/+$/, ''), token };
  return null;
}

async function readStoreFromKv(): Promise<SocialStore | null> {
  const kv = getKvCredentials();
  if (!kv) return null;
  try {
    const res = await fetch(`${kv.url}/get/${encodeURIComponent(KV_SOCIAL_KEY)}`, {
      headers: { Authorization: `Bearer ${kv.token}` },
      cache: 'no-store'
    });
    if (!res.ok) return null;
    const data: any = await res.json();
    if (data && typeof data.result === 'string') {
      const parsed = JSON.parse(data.result);
      if (parsed && typeof parsed === 'object') {
        return {
          likesByPost: parsed.likesByPost || {},
          comments: Array.isArray(parsed.comments) ? parsed.comments : [],
          posts: Array.isArray(parsed.posts) ? parsed.posts : [],
          updatedAt: parsed.updatedAt || new Date().toISOString()
        };
      }
    }
  } catch (err) {
    console.warn('[SOCIAL_API] KV read skipped:', err);
  }
  return null;
}

async function writeStoreToKv(store: SocialStore): Promise<void> {
  const kv = getKvCredentials();
  if (!kv) return;
  try {
    await fetch(`${kv.url}/set/${encodeURIComponent(KV_SOCIAL_KEY)}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${kv.token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(JSON.stringify(store))
    });
  } catch (err) {
    console.warn('[SOCIAL_API] KV write skipped:', err);
  }
}

function mergeSocialStores(...stores: (SocialStore | null)[]): SocialStore {
  const likesByPost: Record<string, string[]> = {};
  const commentMap = new Map<string, any>();
  const postMap = new Map<string, any>();

  for (const s of stores) {
    if (!s) continue;
    for (const [postId, users] of Object.entries(s.likesByPost || {})) {
      if (Array.isArray(users)) {
        likesByPost[postId] = Array.from(new Set(users.filter(Boolean)));
      }
    }
    for (const c of s.comments || []) {
      if (c && c.id) {
        const prev = commentMap.get(c.id);
        if (!prev) {
          commentMap.set(c.id, c);
        } else {
          const mergedLikedBy = Array.from(new Set([...(prev.likedBy || []), ...(c.likedBy || [])]));
          commentMap.set(c.id, {
            ...prev,
            ...c,
            likedBy: mergedLikedBy,
            likesCount: mergedLikedBy.length
          });
        }
      }
    }
    for (const p of s.posts || []) {
      if (p && p.id) {
        postMap.set(p.id, { ...(postMap.get(p.id) || {}), ...p });
      }
    }
  }

  return {
    likesByPost,
    comments: Array.from(commentMap.values()).sort(
      (a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime()
    ),
    posts: Array.from(postMap.values()),
    updatedAt: new Date().toISOString()
  };
}

async function loadStore(): Promise<SocialStore> {
  const diskSeed = readStoreFileSafe(getProjectPath());
  const tmpDisk = readStoreFileSafe(getTmpPath());
  const kvStore = await readStoreFromKv();
  const merged = mergeSocialStores(EMPTY_STORE, diskSeed, tmpDisk, memoryStore, kvStore);
  memoryStore = merged;
  return merged;
}

async function saveStore(store: SocialStore): Promise<void> {
  store.updatedAt = new Date().toISOString();
  memoryStore = store;
  const serialized = JSON.stringify(store, null, 2);

  try {
    const p = getProjectPath();
    const dir = path.dirname(p);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(p, serialized, 'utf-8');
  } catch {
    // Vercel read-only cwd -> /tmp handles runtime persistence
  }

  try {
    fs.writeFileSync(getTmpPath(), serialized, 'utf-8');
  } catch {
    // ignore
  }

  await writeStoreToKv(store);
}

export default async function handler(req: any, res: any) {
  if (req.method === 'OPTIONS') {
    if (res && typeof res.writeHead === 'function') {
      res.writeHead(204, COMMON_HEADERS);
      res.end();
      return;
    }
    return sendJson(res, 204, {});
  }

  const store = await loadStore();

  if (req.method === 'GET') {
    return sendJson(res, 200, {
      success: true,
      ...store
    });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  } else if (!body) {
    body = {};
  }

  if (req.method === 'POST') {
    const action = body.action;

    if (action === 'toggle_post_like' && body.postId && body.userId) {
      const postId = String(body.postId);
      const userId = String(body.userId);
      const existing = Array.isArray(store.likesByPost[postId])
        ? [...store.likesByPost[postId]]
        : (Array.isArray(body.seedLikedBy) ? [...body.seedLikedBy] : []);
      const idx = existing.indexOf(userId);
      if (idx >= 0) existing.splice(idx, 1);
      else existing.push(userId);
      store.likesByPost[postId] = Array.from(new Set(existing));
      await saveStore(store);
      return sendJson(res, 200, { success: true, ...store });
    }

    if (action === 'add_comment' && body.comment && body.comment.id) {
      const exists = store.comments.some((c: any) => c.id === body.comment.id);
      if (!exists) {
        store.comments.push(body.comment);
      }
      await saveStore(store);
      return sendJson(res, 200, { success: true, ...store });
    }

    if (action === 'toggle_comment_like' && body.commentId && body.userId) {
      const commentId = String(body.commentId);
      const userId = String(body.userId);
      let found = false;
      store.comments = store.comments.map((c: any) => {
        if (c.id === commentId) {
          found = true;
          const likedBy = Array.isArray(c.likedBy) ? [...c.likedBy] : [];
          const idx = likedBy.indexOf(userId);
          if (idx >= 0) likedBy.splice(idx, 1);
          else likedBy.push(userId);
          return { ...c, likedBy, likesCount: likedBy.length };
        }
        return c;
      });
      if (!found && body.commentSnapshot) {
        const snap = body.commentSnapshot;
        const likedBy = Array.isArray(snap.likedBy) ? [...snap.likedBy] : [];
        const idx = likedBy.indexOf(userId);
        if (idx >= 0) likedBy.splice(idx, 1);
        else likedBy.push(userId);
        store.comments.push({ ...snap, likedBy, likesCount: likedBy.length });
      }
      await saveStore(store);
      return sendJson(res, 200, { success: true, ...store });
    }

    if (action === 'upsert_post' && body.post && body.post.id) {
      const idx = store.posts.findIndex((p: any) => p.id === body.post.id);
      if (idx >= 0) store.posts[idx] = { ...store.posts[idx], ...body.post };
      else store.posts.unshift(body.post);
      await saveStore(store);
      return sendJson(res, 200, { success: true, ...store });
    }

    if (action === 'sync') {
      const incoming: SocialStore = {
        likesByPost: body.likesByPost || {},
        comments: Array.isArray(body.comments) ? body.comments : [],
        posts: Array.isArray(body.posts) ? body.posts : [],
        updatedAt: new Date().toISOString()
      };
      const merged = mergeSocialStores(store, incoming);
      await saveStore(merged);
      return sendJson(res, 200, { success: true, ...merged });
    }

    return sendJson(res, 400, { success: false, error: 'Invalid social action' });
  }

  return sendJson(res, 405, { error: 'Method not allowed' });
}
