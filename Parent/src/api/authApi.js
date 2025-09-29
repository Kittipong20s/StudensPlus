// src/api/authApi.js
// Mock auth บน frontend: เก็บ users + session ใน localStorage

const LS_USERS = "mock_users";
const LS_SESSION = "mock_session";

function readUsers() {
  const raw = localStorage.getItem(LS_USERS);
  try { return raw ? JSON.parse(raw) : []; } catch { return []; }
}

function writeUsers(list) {
  localStorage.setItem(LS_USERS, JSON.stringify(list));
}

function getSession() {
  const raw = localStorage.getItem(LS_SESSION);
  try { return raw ? JSON.parse(raw) : null; } catch { return null; }
}

function setSession(session) {
  if (!session) localStorage.removeItem(LS_SESSION);
  else localStorage.setItem(LS_SESSION, JSON.stringify(session));
}

function isSessionValid(session) {
  if (!session) return false;
  const now = Date.now();
  const sessionAge = now - session.ts;
  const maxAge = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
  return sessionAge < maxAge;
}

// 🟢 seed ผู้ใช้ทดสอบครั้งแรก
(function seed() {
  const users = readUsers();
  const exists = users.some(u => u.identifier === "test@test.com");
  if (!exists) {
    users.push({
      id: "u_1",
      identifier: "test@test.com", // ใช้เป็นอีเมล/เบอร์โทรในช่องเดียว
      password: "1234",
      firstName: "กิต",
      lastName: "ทดสอบ",
      phone: "0812345678",
      role: "parent",
    });
    writeUsers(users);
  }
})();

function delay(ms = 400) {
  return new Promise(res => setTimeout(res, ms));
}

export const authApi = {
  async login({ identifier, password }) {
    await delay();
    const users = readUsers();
    const user = users.find(u => u.identifier === String(identifier).trim());
    if (!user || user.password !== password) {
      const err = new Error("อีเมล/เบอร์โทร หรือรหัสผ่านไม่ถูกต้อง");
      err.status = 401;
      throw err;
    }
    // set session (mock token)
    setSession({ userId: user.id, ts: Date.now() });
    return { id: user.id, firstName: user.firstName, lastName: user.lastName, role: user.role };
  },

  async register({ contact, password, firstName, lastName, phone }) {
    await delay();
    const users = readUsers();
    const exists = users.some(u => u.identifier === String(contact).trim());
    if (exists) {
      const err = new Error("บัญชีนี้ถูกใช้แล้ว");
      err.status = 409;
      throw err;
    }
    const id = `u_${Date.now()}`;
    users.push({
      id,
      identifier: String(contact).trim(),
      password,
      firstName: firstName || "",
      lastName: lastName || "",
      phone: phone || "",
      role: "parent",
    });
    writeUsers(users);
    return { id };
  },

  async verifyOtp() {
    await delay();
    // mock ผ่านเสมอ
    return { ok: true };
  },

  async me() {
    await delay(200);
    const s = getSession();
    if (!s || !isSessionValid(s)) {
      setSession(null); // Clear invalid session
      const err = new Error("Session expired");
      err.code = "SESSION_EXPIRED";
      throw err;
    }
    const users = readUsers();
    const user = users.find(u => u.id === s.userId);
    if (!user) {
      setSession(null); // Clear session for non-existent user
      throw new Error("Unauthenticated");
    }
    return { id: user.id, firstName: user.firstName, lastName: user.lastName, role: user.role };
  },

  async logout() {
    await delay(100);
    setSession(null);
    return { ok: true };
  },
};