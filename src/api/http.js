// src/api/http.js
import {
  getToken, setToken,
  getRefreshToken, setRefreshToken,
  clearAllData, setUser, setTokenExpiresAt
} from '../features/auth/authStorage';

const BASE_RAW = import.meta.env.VITE_API_BASE_URL || '';
const BASE = BASE_RAW.replace(/\/+$/, '');
const DEBUG = String(import.meta.env.VITE_API_DEBUG || '0') === '1';

// endpoints จาก .env
const AUTH_LOGIN_PATH   = import.meta.env.VITE_API_AUTH_LOGIN_PATH   || '/auth/login';
const AUTH_ME_PATH      = import.meta.env.VITE_API_AUTH_ME_PATH      || '/auth/me';
const AUTH_REFRESH_PATH = import.meta.env.VITE_API_AUTH_REFRESH_PATH || '/auth/refresh';

let refreshPromise = null;

function url(path) {
  if (/^https?:\/\//i.test(path)) return path;
  const p = path.startsWith('/') ? path : `/${path}`;
  const fullUrl = `${BASE}${p}`;

  // เพิ่ม ngrok bypass parameter สำหรับ browser
  if (typeof window !== 'undefined' && BASE.includes('ngrok')) {
    const separator = fullUrl.includes('?') ? '&' : '?';
    return `${fullUrl}${separator}ngrok-skip-browser-warning=true`;
  }

  return fullUrl;
}
function stripBearer(v) {
  return typeof v === 'string' ? v.replace(/^Bearer\s+/i, '').trim() : '';
}

async function doFetch(target, method, headers, body) {
  // เพิ่ม timeout 10 วินาที
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(target, {
      method,
      headers,
      cache: 'no-store',
      mode: 'cors',
      body: body != null ? JSON.stringify(body) : undefined,
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      throw new Error('Request timeout - API ไม่ตอบสนอง');
    }
    throw error;
  }
}

// ===== refresh token เมื่อ 401 (ยกเว้น auth endpoints) =====
async function refreshAuthToken() {
  if (refreshPromise) return refreshPromise;
  const rt = getRefreshToken();
  if (!rt) return false;

  const target = url(AUTH_REFRESH_PATH);
  const headers = {
    'Accept': 'application/json',                // 👈 ขอ JSON ชัดเจน
    'Content-Type': 'application/json',
  };

  refreshPromise = (async () => {
    if (DEBUG) console.debug('[HTTP ↻ Refresh] POST', target);
    try {
      const res = await fetch(target, {
        method: 'POST',
        headers,
        body: JSON.stringify({ refresh_token: rt }),
      });

      const ct = res.headers.get('content-type') || '';
      const isJson = ct.includes('application/json');
      const data = isJson ? await res.json() : await res.text();

      if (!res.ok) {
        if (DEBUG) console.debug('[HTTP ↻ Refresh ✖]', res.status, isJson ? data : String(data).slice(0, 120));
        clearAllData();
        return false;
      }

      const newTokenRaw = data?.token || data?.access_token || data?.data?.token || data?.data?.access_token;
      const newRefresh  = data?.refresh_token || data?.data?.refresh_token;
      const user        = data?.user || data?.data?.user || null;
      const expiresSec  = data?.expires_in || data?.data?.expires_in || 0;

      const newToken = stripBearer(newTokenRaw);
      if (newToken)   setToken(newToken);
      if (newRefresh) setRefreshToken(newRefresh);
      if (expiresSec) setTokenExpiresAt(Date.now() + Number(expiresSec) * 1000);
      if (user)       setUser(user);

      if (DEBUG) console.debug('[HTTP ↻ Refresh ✓]');
      return Boolean(newToken);
    } catch (err) {
      if (DEBUG) console.debug('[HTTP ↻ Refresh NETWORK ✖]', err);
      clearAllData();
      return false;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

async function request(method, path, body) {
  const target = url(path);

  // ช่วยตัดสินใจพฤติกรรมพิเศษ
  const isAuthLogin   = path === AUTH_LOGIN_PATH   || target.endsWith(AUTH_LOGIN_PATH);
  const isAuthRefresh = path === AUTH_REFRESH_PATH || target.endsWith(AUTH_REFRESH_PATH);
  const isAuthMe      = path === AUTH_ME_PATH      || target.endsWith(AUTH_ME_PATH);

  const headers = {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  };

  // แนบ token ทุกครั้งยกเว้น /auth/login
  const rawToken = getToken();
  const token = stripBearer(rawToken);
  if (!isAuthLogin && token) headers.Authorization = `Bearer ${token}`;

  if (DEBUG) {
    const showTok = token ? `${token.slice(0, 10)}…` : '(none)';
    console.debug('[HTTP →]', method, target, body ?? '', '| token:', isAuthLogin ? '(skipped on /auth/login)' : showTok);
    console.debug('[HTTP Headers]', headers);
  }

  let res;
  try {
    res = await doFetch(target, method, headers, body);
  } catch (err) {
    if (DEBUG) console.debug('[HTTP ✖ NETWORK]', err);
    const e = new Error('NETWORK_ERROR');
    e.status = 0;
    e.payload = { error: 'NETWORK_ERROR', detail: err?.message };
    throw e;
  }

  // 401 → refresh แล้ว retry 1 รอบ (ยกเว้น /auth/login, /auth/refresh)
  if (res.status === 401 && !isAuthLogin && !isAuthRefresh) {
    const refreshed = await refreshAuthToken();
    if (refreshed) {
      const retryTok = stripBearer(getToken());
      const h2 = { ...headers };
      if (retryTok) h2.Authorization = `Bearer ${retryTok}`;
      if (DEBUG) console.debug('[HTTP ↻ Retry]', method, target);
      res = await doFetch(target, method, h2, body);
    }
  }

  // 204 → ไม่มีบอดี
  if (res.status === 204) {
    if (DEBUG) console.debug('[HTTP ✓ 204]', target);
    return { ok: true };
  }

  const ct = res.headers.get('content-type') || '';
  const isJson = ct.includes('application/json');

  if (!res.ok) {
    // GET 404 → คืน null (ใช้งานสะดวก)
    if (res.status === 404 && method === 'GET') {
      if (DEBUG) console.debug('[HTTP ○ 404→null]', target);
      return null;
    }

    // อ่าน payload ก่อน
    const payload = isJson ? await res.json().catch(()=>null) : await res.text().catch(()=>null);
    
    // เคลียร์ session เฉพาะ 401 จาก auth endpoints (ไม่ใช่ /auth/me และไม่ใช่ permission denied)
    if (res.status === 401 && !isAuthMe) {
      const errorMsg = payload?.error || '';
      
      // ถ้าเป็น MISSING_AUTH_HEADER หมายความว่า token หมดอายุจริงๆ
      // ถ้าเป็น error อื่นๆ อาจเป็นแค่ permission denied
      if (errorMsg === 'MISSING_AUTH_HEADER' || isAuthLogin || isAuthRefresh) {
        clearAllData();
      }
    }
    // ไม่ log 404 errors สำหรับ endpoints ที่คาดหวังว่าอาจไม่พบข้อมูล
    const is404Expected = res.status === 404 && (
      target.includes('/moves/') ||
      target.includes('/students/') ||
      target.includes('/teachers/')
    );
    if (DEBUG && !is404Expected) {
      console.debug('[HTTP ✖]', res.status, target, isJson ? payload : String(payload).slice(0,120));
    }
    const e = new Error('HTTP_ERROR');
    e.status = res.status;
    e.payload = isJson ? (payload || {}) : { error: 'NON_JSON_ERROR', snippet: String(payload).slice(0,120) };
    throw e;
  }

  // ได้ 200/201 แต่ไม่ใช่ JSON → ถือว่า response ผิดชนิด (เช่น HTML จาก proxy)
  if (!isJson) {
    const text = await res.text().catch(()=> '');
    console.error('[HTTP !] NON_JSON_RESPONSE:', target);
    console.error('[HTTP !] Content-Type:', ct);
    console.error('[HTTP !] Response snippet:', text.slice(0,200));
    console.error('[HTTP !] Full URL:', target);
    console.error('[HTTP !] Response Headers:', Object.fromEntries(res.headers.entries()));

    // ถ้าเป็น ngrok browser warning หรือ HTML page ให้แสดงข้อความที่เข้าใจง่าย
    if (text.includes('ngrok') || text.includes('<html>') || text.includes('<body>')) {
      const e = new Error('NGROK_BROWSER_WARNING');
      e.status = res.status;
      e.payload = {
        error: 'NGROK_BROWSER_WARNING',
        message: 'กรุณาเปิด ngrok URL ในเบราว์เซอร์ก่อนเพื่อยอมรับ warning',
        url: target.replace('?ngrok-skip-browser-warning=true', ''),
        contentType: ct
      };
      throw e;
    }

    const e = new Error('NON_JSON_RESPONSE');
    e.status = res.status;
    e.payload = { error: 'NON_JSON_RESPONSE', snippet: text.slice(0,200), contentType: ct };
    throw e;
  }

  const data = await res.json().catch(()=> null);
  if (DEBUG) console.debug('[HTTP ✓]', res.status, target, data);
  return data;
}

const http = {
  get:   (p)    => request('GET',    p),
  post:  (p, b) => request('POST',   p, b),
  put:   (p, b) => request('PUT',    p, b),
  patch: (p, b) => request('PATCH',  p, b),
  del:   (p)    => request('DELETE', p),
};

export default http;