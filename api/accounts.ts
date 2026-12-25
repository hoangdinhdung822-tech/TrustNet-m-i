import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const BASELINE_WEB_USERS = 124;
const KV_KEY = 'trustnet:accounts:v1';

const COMMON_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
  'Pragma': 'no-cache',
  'Expires': '0'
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
    return Response.json(data, {
      status: statusCode,
      headers: COMMON_HEADERS
    });
  }
}

// In-memory store persisting across warm serverless invocations
let memoryAccounts: any[] = [];

function getProjectAccountsPath(): string {
  return path.resolve(process.cwd(), 'data', 'accounts.json');
}

function getTmpAccountsPath(): string {
  return path.join(os.tmpdir(), 'trustnet_accounts_runtime.json');
}

function mergeAccountLists(...lists: any[][]): any[] {
  const map = new Map<string, any>();
  for (const list of lists) {
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      if (!item || (!item.username && !item.id)) continue;
      const key = item.username
        ? String(item.username).trim().toLowerCase().replace('@', '')
        : String(item.id);
      const prev = map.get(key);
      if (!prev) {
        map.set(key, item);
      } else {
        const maxPoints = Math.max(Number(prev.points || 0), Number(item.points || 0));
        const maxFactChecks = Math.max(Number(prev.factChecksCount || 0), Number(item.factChecksCount || 0));
        const maxScenarios = Math.max(Number(prev.scenariosCompletedCount || 0), Number(item.scenariosCompletedCount || 0));
        map.set(key, {
          ...prev,
          ...item,
          points: maxPoints,
          factChecksCount: maxFactChecks,
          scenariosCompletedCount: maxScenarios,
          rankTitle:
            maxPoints >= 1000
              ? 'Hiệp sĩ an toàn số (Digital Knight)'
              : maxPoints >= 500
              ? 'Người kiểm chứng (Fact Checker)'
              : (item.rankTitle || prev.rankTitle || 'Tân binh khởi đầu'),
          role: prev.role === 'admin' ? 'admin' : (item.role || prev.role || 'user'),
          username: prev.role === 'admin' ? prev.username : (item.username || prev.username)
        });
      }
    }
  }
  return Array.from(map.values());
}

function readJsonArraySafe(filePath: string): any[] {
  try {
    if (fs.existsSync(filePath)) {
      const parsed = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore read error
  }
  return [];
}

// Optional Cloud KV / Upstash Redis persistence (works across all Vercel regions & cold starts)
function getKvCredentials(): { url: string; token: string } | null {
  const url = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').trim();
  const token = (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();
  if (url && token) return { url: url.replace(/\/+$/, ''), token };
  return null;
}

async function readAccountsFromKv(): Promise<any[]> {
  const kv = getKvCredentials();
  if (!kv) return [];
  try {
    const res = await fetch(`${kv.url}/get/${encodeURIComponent(KV_KEY)}`, {
      headers: { Authorization: `Bearer ${kv.token}` },
      cache: 'no-store'
    });
    if (!res.ok) return [];
    const data: any = await res.json();
    if (data && typeof data.result === 'string') {
      const parsed = JSON.parse(data.result);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {
    console.warn('[ACCOUNTS_API] KV read skipped:', err);
  }
  return [];
}

async function writeAccountsToKv(accounts: any[]): Promise<void> {
  const kv = getKvCredentials();
  if (!kv) return;
  try {
    await fetch(`${kv.url}/set/${encodeURIComponent(KV_KEY)}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${kv.token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(JSON.stringify(accounts))
    });
  } catch (err) {
    console.warn('[ACCOUNTS_API] KV write skipped:', err);
  }
}

async function loadAllAccounts(): Promise<any[]> {
  const seedDisk = readJsonArraySafe(getProjectAccountsPath());
  const tmpDisk = readJsonArraySafe(getTmpAccountsPath());
  const kvAccounts = await readAccountsFromKv();

  // Merge theo thứ tự: seed -> tmp -> memory -> cloud KV (mới nhất ghi đè)
  const merged = mergeAccountLists(seedDisk, tmpDisk, memoryAccounts, kvAccounts);
  memoryAccounts = merged;
  return merged;
}

async function saveAllAccounts(accounts: any[]): Promise<void> {
  memoryAccounts = accounts;
  const serialized = JSON.stringify(accounts, null, 2);

  // 1. Lưu vào data/accounts.json (hoạt động trên local server)
  try {
    const projectPath = getProjectAccountsPath();
    const dir = path.dirname(projectPath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(projectPath, serialized, 'utf-8');
  } catch {
    // Trên Vercel thư mục project là read-only -> chuyển sang /tmp
  }

  // 2. Lưu vào /tmp/trustnet_accounts_runtime.json (ghi được trên Vercel Serverless)
  try {
    fs.writeFileSync(getTmpAccountsPath(), serialized, 'utf-8');
  } catch {
    // ignore
  }

  // 3. Lưu lên Cloud KV / Upstash Redis nếu có cấu hình
  await writeAccountsToKv(accounts);
}

export default async function handler(req: any, res: any) {
  // CORS Preflight
  if (req.method === 'OPTIONS') {
    if (res && typeof res.writeHead === 'function') {
      res.writeHead(204, COMMON_HEADERS);
      res.end();
      return;
    }
    return sendJson(res, 204, {});
  }

  const currentAccounts = await loadAllAccounts();

  // GET: Return all accounts (always fresh, no-store)
  if (req.method === 'GET') {
    return sendJson(res, 200, {
      success: true,
      baselineUsers: BASELINE_WEB_USERS,
      total: currentAccounts.length,
      accounts: currentAccounts,
      syncedAt: new Date().toISOString()
    });
  }

  // Parse Body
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

  // POST: Add or update account(s)
  if (req.method === 'POST') {
    if (body.action === 'delete' || body._method === 'DELETE' || body.deleteId) {
      const deleteId = body.deleteId || body.id;
      const target = currentAccounts.find((a: any) => a.id === deleteId || a.username === deleteId);
      if (target && target.role === 'admin') {
        return sendJson(res, 400, { success: false, error: 'Không thể xóa tài khoản Quản trị viên!' });
      }
      const updated = currentAccounts.filter((a: any) => a.id !== deleteId && a.username !== deleteId);
      await saveAllAccounts(updated);
      return sendJson(res, 200, { success: true, message: 'Đã xóa tài khoản', total: updated.length, accounts: updated });
    }

    const toMerge = Array.isArray(body) ? body : (body.accounts ? body.accounts : [body]);
    let updatedList = [...currentAccounts];

    for (const item of toMerge) {
      if (!item || (!item.username && !item.id)) continue;
      const cleanUsername = item.username ? String(item.username).trim().toLowerCase().replace('@', '') : '';
      const existingIdx = updatedList.findIndex(
        (a: any) => (cleanUsername && a.username.toLowerCase() === cleanUsername) || (item.id && a.id === item.id)
      );

      if (existingIdx >= 0) {
        const prev = updatedList[existingIdx];
        const maxPoints = Math.max(Number(prev.points || 0), Number(item.points || 0));
        const maxFactChecks = Math.max(Number(prev.factChecksCount || 0), Number(item.factChecksCount || 0));
        const maxScenarios = Math.max(Number(prev.scenariosCompletedCount || 0), Number(item.scenariosCompletedCount || 0));
        updatedList[existingIdx] = {
          ...prev,
          ...item,
          points: maxPoints,
          factChecksCount: maxFactChecks,
          scenariosCompletedCount: maxScenarios,
          rankTitle:
            maxPoints >= 1000
              ? 'Hiệp sĩ an toàn số (Digital Knight)'
              : maxPoints >= 500
              ? 'Người kiểm chứng (Fact Checker)'
              : (item.rankTitle || prev.rankTitle || 'Tân binh khởi đầu'),
          role: prev.role === 'admin' ? 'admin' : (item.role || prev.role || 'user'),
          username: prev.role === 'admin' ? prev.username : (item.username || prev.username)
        };
      } else {
        const newUser = {
          id: item.id || 'u-' + Date.now(),
          username: cleanUsername || 'user_' + Date.now().toString().slice(-4),
          name: item.name || 'Người dùng mới',
          email: item.email || `${cleanUsername}@trustnet.vn`,
          password: item.password || '123456',
          avatar: item.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=250&q=80',
          school: item.school || 'Trường THPT Số 1 Phan Đình Phùng',
          className: item.className || 'Học sinh',
          bio: item.bio || 'Thành viên mới tham gia mạng xã hội kiểm chứng TrustNet.',
          points: item.points || 150,
          role: item.role || 'user',
          rankTitle: item.rankTitle || 'Tân binh khởi đầu',
          badges: item.badges || [],
          factChecksCount: item.factChecksCount || 0,
          scenariosCompletedCount: item.scenariosCompletedCount || 0,
          quizAccuracy: item.quizAccuracy || 100,
          createdAt: item.createdAt || new Date().toISOString().split('T')[0]
        };
        updatedList.unshift(newUser);
      }
    }

    await saveAllAccounts(updatedList);
    return sendJson(res, 200, {
      success: true,
      message: 'Đồng bộ tài khoản thành công',
      baselineUsers: BASELINE_WEB_USERS,
      total: updatedList.length,
      accounts: updatedList,
      syncedAt: new Date().toISOString()
    });
  }

  // DELETE: Delete account
  if (req.method === 'DELETE') {
    const deleteId = req.query?.id || body?.id;
    if (!deleteId) {
      return sendJson(res, 400, { success: false, error: 'Thiếu ID tài khoản cần xóa.' });
    }
    const target = currentAccounts.find((a: any) => a.id === deleteId || a.username === deleteId);
    if (target && target.role === 'admin') {
      return sendJson(res, 400, { success: false, error: 'Không thể xóa tài khoản Quản trị viên!' });
    }
    const updated = currentAccounts.filter((a: any) => a.id !== deleteId && a.username !== deleteId);
    await saveAllAccounts(updated);
    return sendJson(res, 200, { success: true, message: 'Đã xóa tài khoản', total: updated.length, accounts: updated });
  }

  return sendJson(res, 405, { error: 'Method not allowed' });
}
