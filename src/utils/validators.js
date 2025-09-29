// src/utils/validators.js

/** ===========================
 *  พื้นฐาน: regex ที่ใช้บ่อย
 *  =========================== */
export const patterns = {
  // อีเมลแบบย่อ (พอสำหรับ product)
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,

  // เบอร์ขณะ "พิมพ์อยู่" — ยอมให้มีเว้นวรรค/ขีด เพื่อ UX ที่ดี
  phoneTyping: /^[0-9\-\s]{0,20}$/,
};

/** ===========================
 *  ฟังก์ชันช่วยอีเมล/เบอร์โทร
 *  =========================== */
export function isEmail(v = '') {
  return patterns.email.test(String(v).trim());
}

/** ตัดทุกอย่างที่ไม่ใช่ตัวเลข (ใช้ก่อนส่งให้ BE) */
export function normalizePhone(v = '') {
  return String(v).replace(/[^\d]/g, '');
}

/** เบอร์โทรไทย: 10 หลัก (หลัง normalize แล้ว) */
export function isPhone10(v = '') {
  const digits = normalizePhone(v);
  return digits.length === 10;
}

/** อินพุตล็อกอินช่องเดียว: ต้องเป็นอีเมล หรือ เบอร์ 10 หลัก */
export function isEmailOrPhone(v = '') {
  return isEmail(v) || isPhone10(v);
}

/** แปลงเบอร์โทรเป็นรูปแบบแสดงผล 099-123-4567 (ไม่บังคับใช้) */
export function formatPhonePretty(v = '') {
  const d = normalizePhone(v).slice(0, 10);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0,3)}-${d.slice(3)}`;
  return `${d.slice(0,3)}-${d.slice(3,6)}-${d.slice(6)}`;
}

/** ===========================
 *  เช็ครหัสผ่าน + strength
 *  =========================== */
export function passwordChecklist(pw = '') {
  const s = String(pw);
  const hasLetter = /[A-Za-z]/.test(s);
  const hasNumber = /\d/.test(s);
  const lengthOK = s.length >= 8;
  const passedCount = [hasLetter, hasNumber, lengthOK].filter(Boolean).length;

  // score 0–3 (เผื่อทำ meter)
  return { hasLetter, hasNumber, lengthOK, score: passedCount };
}

/** ===========================
 *  ตัวช่วย validate แบบรวม
 *  =========================== */
export const required = (v, msg = 'จำเป็นต้องกรอก') =>
  (v === undefined || v === null || String(v).trim() === '' ? msg : '');

export const pattern = (v, re, msg) =>
  (String(v).trim() && !re.test(String(v)) ? msg : '');

export const minLen = (v, n, msg) =>
  (String(v).length > 0 && String(v).length < n ? msg : '');

export const maxLen = (v, n, msg) =>
  (String(v).length > n ? msg : '');

/**
 * validate({email, phone}, {
 *   email: [ (v)=>required(v,'..'), (v)=>!isEmail(v)?'..':'' ],
 * })
 * คืนค่าเป็น { field: 'error message' } เฉพาะฟิลด์ที่มีข้อผิดพลาด
 */
export function validate(obj, rules) {
  const errors = {};
  for (const [field, fns] of Object.entries(rules)) {
    for (const fn of fns) {
      const msg = fn(obj[field]);
      if (msg) { errors[field] = msg; break; }
    }
  }
  return errors;
}