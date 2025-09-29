// src/features/auth/authApi.js
import http, { setTokenProvider } from '../../api/http';
import { EP } from '../../api/endpoints';

/* =========================
   Session-based Storage (ไม่บันทึกใน localStorage)
   ========================= */
let sessionToken = '';
let sessionUser = null;
let tokenExpiry = null;

export function setToken(token) {
  sessionToken = token || '';
  
  // Parse JWT to get expiry time
  if (token) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      tokenExpiry = payload.exp ? new Date(payload.exp * 1000) : null;
    } catch (e) {
      console.warn('Failed to parse JWT token', e);
      tokenExpiry = null;
    }
  } else {
    tokenExpiry = null;
  }
}

export function getToken() {
  // Check if token is expired
  if (sessionToken && tokenExpiry && new Date() >= tokenExpiry) {
    console.log('Token expired, clearing session');
    clearAuthAll();
    return '';
  }
  return sessionToken;
}

export function setUser(user) {
  sessionUser = user;
}

export function getUser() {
  return sessionUser;
}

export function clearAuthAll() {
  sessionToken = '';
  sessionUser = null;
  tokenExpiry = null;
}

export function isTokenExpired() {
  return tokenExpiry && new Date() >= tokenExpiry;
}

export function getTokenExpiryTime() {
  return tokenExpiry;
}

// Initialize token provider for http client
setTokenProvider(() => getToken());

/* =========================
   API calls (เผื่อใช้ตอนต่อหลังบ้านจริง)
   ========================= */

// เข้าสู่ระบบ — รองรับทั้ง username หรือ email
export async function login(identity, password, role) {
  const isEmail = typeof identity === 'string' && identity.includes('@');
  const body = isEmail ? { email: identity, password } : { username: identity, password };
  if (role) body.role = role; // ถ้าหลังบ้านต้องการ role

  // เรียก API และแปลงผลลัพธ์ให้เป็น format ที่ frontend คาดหวัง
  const response = await http.post(EP.AUTH_LOGIN, body);
  
  // API ส่งกลับมา: { access_token, token_type, user }
  // แปลงเป็น: { token, user }
  return {
    token: response.access_token,
    user: response.user
  };
}

// ดึงข้อมูลผู้ใช้ปัจจุบัน
export async function getMe() {
  return http.get(EP.AUTH_ME);
}

// รีเฟรชโทเคน (มีเมื่อหลังบ้านรองรับเท่านั้น)
export async function refreshToken(refresh_token) {
  if (!EP.AUTH_REFRESH) {
    const e = new Error('NOT_CONFIGURED');
    e.payload = { error: 'AUTH_REFRESH endpoint is not configured' };
    throw e;
  }
  return http.post(EP.AUTH_REFRESH, { refresh_token });
}