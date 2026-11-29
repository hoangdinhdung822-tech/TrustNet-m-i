import fs from 'node:fs';
import path from 'node:path';

function sendJson(res: any, statusCode: number, data: any) {
  if (res && typeof res.status === 'function') {
    return res.status(statusCode).json(data);
  }
  if (res && typeof res.writeHead === 'function') {
    res.writeHead(statusCode, {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    });
    res.end(JSON.stringify(data));
    return;
  }
  if (typeof Response !== 'undefined' && typeof Response.json === 'function') {
    return Response.json(data, {
      status: statusCode,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization'
      }
    });
  }
}

// In-memory fallback if filesystem write fails (e.g. read-only serverless environment)
let memoryAccounts: any[] = [];

function getAccountsFilePath(): string {
  const primary = path.resolve(process.cwd(), 'data', 'accounts.json');
  return primary;
}

function loadAccountsFromDisk(): any[] {
  try {
    const filePath = getAccountsFilePath();
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf-8');
      const parsed = JSON.parse(content);
      if (Array.isArray(parsed) && parsed.length > 0) {
        memoryAccounts = parsed;
        return parsed;
      }
    }
  } catch (err) {
    console.warn('[ACCOUNTS_API] Cannot read from data/accounts.json:', err);
  }
  return memoryAccounts;
}

function saveAccountsToDisk(accounts: any[]): boolean {
  memoryAccounts = accounts;
  try {
    const filePath = getAccountsFilePath();
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(filePath, JSON.stringify(accounts, null, 2), 'utf-8');
    return true;
  } catch (err) {
    console.warn('[ACCOUNTS_API] Cannot write to data/accounts.json (using memory store):', err);
    return false;
  }
}

export default async function handler(req: any, res: any) {
  // CORS Preflight
  if (req.method === 'OPTIONS') {
    if (res && typeof res.writeHead === 'function') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization'
      });
      res.end();
      return;
    }
    return sendJson(res, 204, {});
  }

  const currentAccounts = loadAccountsFromDisk();

  // GET: Return all accounts
  if (req.method === 'GET') {
    return sendJson(res, 200, {
      success: true,
      total: currentAccounts.length,
      accounts: currentAccounts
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
    // If request asks to delete an account
    if (body.action === 'delete' || body._method === 'DELETE' || body.deleteId) {
      const deleteId = body.deleteId || body.id;
      const target = currentAccounts.find((a: any) => a.id === deleteId || a.username === deleteId);
      if (target && target.role === 'admin') {
        return sendJson(res, 400, { success: false, error: 'Không thể xóa tài khoản Quản trị viên!' });
      }
      const updated = currentAccounts.filter((a: any) => a.id !== deleteId && a.username !== deleteId);
      saveAccountsToDisk(updated);
      return sendJson(res, 200, { success: true, message: 'Đã xóa tài khoản', total: updated.length, accounts: updated });
    }

    // Single account or array of accounts to save/merge
    const toMerge = Array.isArray(body) ? body : (body.accounts ? body.accounts : [body]);
    let updatedList = [...currentAccounts];

    for (const item of toMerge) {
      if (!item || (!item.username && !item.id)) continue;
      const cleanUsername = item.username ? String(item.username).trim().toLowerCase().replace('@', '') : '';
      const existingIdx = updatedList.findIndex(
        (a: any) => (cleanUsername && a.username.toLowerCase() === cleanUsername) || (item.id && a.id === item.id)
      );

      if (existingIdx >= 0) {
        // Update existing (protect admin role if not modifying admin)
        const prev = updatedList[existingIdx];
        updatedList[existingIdx] = {
          ...prev,
          ...item,
          role: prev.role === 'admin' ? 'admin' : (item.role || prev.role || 'user'),
          username: prev.role === 'admin' ? prev.username : (item.username || prev.username)
        };
      } else {
        // Insert new user at the top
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

    saveAccountsToDisk(updatedList);
    return sendJson(res, 200, {
      success: true,
      message: 'Đồng bộ tài khoản thành công',
      total: updatedList.length,
      accounts: updatedList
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
    saveAccountsToDisk(updated);
    return sendJson(res, 200, { success: true, message: 'Đã xóa tài khoản', total: updated.length, accounts: updated });
  }

  return sendJson(res, 405, { error: 'Method not allowed' });
}
