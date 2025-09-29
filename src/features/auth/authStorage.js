// src/features/auth/authStorage.js
// จัดการเก็บ token / user ใน localStorage ให้เป็นที่เดียว

const TOKEN_KEY       = 'auth_token';
const REFRESH_KEY     = 'auth_refresh_token';
const EXPIRES_AT_KEY  = 'auth_token_expires_at'; // epoch millis
const USER_KEY        = 'auth_user';

// ===== Token / Refresh / Expiry =====
export function getToken() {
  try { return localStorage.getItem(TOKEN_KEY) || ''; } catch { return ''; }
}
export function setToken(token) {
  try { localStorage.setItem(TOKEN_KEY, token || ''); } catch { /* no-op */ }
}
export function clearToken() {
  try { localStorage.removeItem(TOKEN_KEY); } catch { /* no-op */ }
}

export function getRefreshToken() {
  try { return localStorage.getItem(REFRESH_KEY) || ''; } catch { return ''; }
}
export function setRefreshToken(rt) {
  try { localStorage.setItem(REFRESH_KEY, rt || ''); } catch { /* no-op */ }
}
export function clearRefreshToken() {
  try { localStorage.removeItem(REFRESH_KEY); } catch { /* no-op */ }
}

export function getTokenExpiresAt() {
  try {
    const v = localStorage.getItem(EXPIRES_AT_KEY);
    return v ? Number(v) : 0;
  } catch { return 0; }
}
export function setTokenExpiresAt(epochMillis) {
  try { localStorage.setItem(EXPIRES_AT_KEY, String(epochMillis || 0)); } catch { /* no-op */ }
}
export function clearTokenExpiresAt() {
  try { localStorage.removeItem(EXPIRES_AT_KEY); } catch { /* no-op */ }
}

// ===== User =====
export function getUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}
export function setUser(user) {
  try { localStorage.setItem(USER_KEY, JSON.stringify(user || null)); } catch { /* no-op */ }
}
export function clearUser() {
  try { localStorage.removeItem(USER_KEY); } catch { /* no-op */ }
}

// ===== helper: ตัด "Bearer " ออกให้เหลือเฉพาะ JWT =====
function normalizeToken(v) {
  return typeof v === 'string' ? v.replace(/^Bearer\s+/i, '').trim() : '';
}

// ===== ตั้ง session จากผลลัพธ์ login/refresh =====
/**
 * รองรับโครงหลายแบบ: {token, refresh_token, user, expires_in}
 * หรือ {access_token} / {data:{...}} ฯลฯ
 */
export function setSession(loginResponse) {
  const r = loginResponse || {};

  const tokenRaw =
    r.token ||
    r.access_token ||
    r.accessToken ||
    r.jwt ||
    (r.data && (r.data.token || r.data.access_token || r.data.accessToken)) ||
    '';

  const refresh =
    r.refresh_token ||
    (r.data && r.data.refresh_token) ||
    '';

  const user =
    r.user ||
    (r.data && r.data.user) ||
    null;

  const expiresSec =
    r.expires_in ||
    (r.data && r.data.expires_in) ||
    0;

  const token = normalizeToken(tokenRaw);
  const expiresAt = expiresSec ? Date.now() + Number(expiresSec) * 1000 : 0;

  if (token)      setToken(token);
  if (refresh)    setRefreshToken(refresh);
  if (expiresAt)  setTokenExpiresAt(expiresAt);
  if (user)       setUser(user);
}

// ===== PDPA flags =====
function pdpaKey(idOrEmail) { return `pdpa_accepted_${idOrEmail || 'anon'}`; }
export function getPdpaAccepted(idOrEmail) {
  try { return localStorage.getItem(pdpaKey(idOrEmail)) === '1'; } catch { return false; }
}
export function setPdpaAccepted(idOrEmail, accepted) {
  try { localStorage.setItem(pdpaKey(idOrEmail), accepted ? '1' : '0'); } catch { /* no-op */ }
}

// ===== Clear all (ใช้เวลา token เสียหรือ logout) =====
export function clearAuthAll() {
  clearToken();
  clearRefreshToken();
  clearTokenExpiresAt();
  clearUser();
  // ไม่ลบ PDPA
}

// ===== Clear everything including app data cache =====
export function clearAllData() {
  console.log('[Auth] Starting clearAllData...');

  // ล้าง auth data
  clearToken();
  clearRefreshToken();
  clearTokenExpiresAt();
  clearUser();

  console.log('[Auth] Auth data cleared');

  // ล้าง cache ข้อมูลแอปพลิเคชัน (synchronous fallback)
  const keysToRemove = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && (
      key.startsWith('student_') ||
      key.startsWith('teacher_') ||
      key.startsWith('homeroom_') ||
      key.startsWith('dashboard_') ||
      key.startsWith('api_cache_') ||
      key.includes('_cache') ||
      key.includes('att_overrides_')
    )) {
      keysToRemove.push(key);
    }
  }

  keysToRemove.forEach(key => {
    try {
      localStorage.removeItem(key);
    } catch (e) {
      console.warn('Failed to remove cache key:', key);
    }
  });

  console.log(`[Auth] Cleared ${keysToRemove.length} cached items:`, keysToRemove);

  // ส่ง event เพื่อให้ components reload
  try {
    window.dispatchEvent(new CustomEvent('userChanged', {
      detail: { timestamp: Date.now(), action: 'logout' }
    }));
    console.log('[Auth] User change event dispatched');
  } catch (e) {
    console.warn('[Auth] Failed to dispatch user change event:', e);
  }

  // ลองโหลด cache manager แบบ async (เป็น bonus)
  try {
    import('../../utils/cacheManager.js').then(({ clearComponentCache, forceComponentReload }) => {
      clearComponentCache();
      forceComponentReload();
      console.log('[Auth] Async cache manager executed');
    }).catch(e => {
      console.warn('[Auth] Failed to load cacheManager:', e);
    });
  } catch (e) {
    console.warn('[Auth] Failed to import cache manager:', e);
  }

  console.log('[Auth] clearAllData completed');
}

// ===== Helpers: ดึง payload/role จาก JWT =====
function b64urlDecode(str) {
  try {
    const s = String(str || '').replace(/-/g, '+').replace(/_/g, '/');
    const pad = s.length % 4 === 0 ? '' : '='.repeat(4 - (s.length % 4));
    return atob(s + pad);
  } catch {
    return '';
  }
}
export function getJwtPayload() {
  try {
    const t = getToken();
    if (!t) return null;
    const parts = t.split('.');
    if (parts.length < 2) return null;
    const json = b64urlDecode(parts[1]);
    return JSON.parse(json || '{}');
  } catch {
    return null;
  }
}
export function getRole() {
  const u = getUser();
  if (u?.role) return String(u.role);
  const p = getJwtPayload();
  return p?.role ? String(p.role) : '';
}
export function isAdmin() {
  return getRole() === 'admin';
}