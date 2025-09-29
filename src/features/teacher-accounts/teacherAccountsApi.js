// src/features/teacher-accounts/teacherAccountsApi.js
import http from '../../api/http';

const TPATH = import.meta.env.VITE_API_TEACHER_PATH || '/teachers';
const APATH = import.meta.env.VITE_API_TEACHER_ACCOUNTS_PATH || '/teacher-accounts';
const SPATH = import.meta.env.VITE_API_SCHOOL_PATH || '/school';

// คืนอาเรย์ไม่ว่า backend จะห่อแบบไหน
function pickArray(res) {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.items)) return res.items;
  if (Array.isArray(res?.rows)) return res.rows;
  return [];
}

export async function getPasswordLengthHint() {
  try {
    const s = await http.get(SPATH); // { code_lengths: { teacher_code_digits } } (แล้วแต่ BE)
    const n = Number(s?.code_lengths?.teacher_code_digits ?? 8);
    return Number.isFinite(n) && n >= 4 ? n : 8;
  } catch {
    return 8;
  }
}

export async function listTeachers() {
  const res = await http.get(TPATH);     // GET /teachers
  return pickArray(res);
}

export async function listAccounts() {
  const res = await http.get(APATH);     // GET /teacher-accounts
  return pickArray(res);
}

export async function createAccount(payload) {
  // { teacher_id, username, password }
  return http.post(APATH, payload);
}

export async function resetPassword({ accountId, length = 8 }) {
  // POST /teacher-accounts/:id/reset → { one_time_password }
  return http.post(`${APATH}/${accountId}/reset`, { length });
}

export async function setForcePasswordChange(id, value) {
  // PATCH /teacher-accounts/:id { force_password_change }
  return http.patch(`${APATH}/${id}`, { force_password_change: !!value });
}

export async function toggleEnabled(id, nextEnabled) {
  // PATCH /teacher-accounts/:id { enabled }
  return http.patch(`${APATH}/${id}`, { enabled: !!nextEnabled });
}

export async function deleteAccount(id) {
  // DELETE /teacher-accounts/:id
  return http.del(`${APATH}/${id}`);
}

// default ไว้ให้ import แบบ TAApi ก็ได้
export default {
  getPasswordLengthHint,
  listTeachers,
  listAccounts,
  createAccount,
  resetPassword,
  setForcePasswordChange,
  toggleEnabled,
  deleteAccount,
};