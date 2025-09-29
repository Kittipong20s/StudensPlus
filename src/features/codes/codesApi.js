// src/features/settings/codes/codesApi.js
import http from '../../../api/http';

// ถ้ามี endpoint แยกสำหรับ code lengths ให้ตั้งใน .env เช่น:
// VITE_API_CODE_LENGTHS_PATH=/settings/code-lengths
const CPATH = import.meta.env.VITE_API_CODE_LENGTHS_PATH || '';
// fallback ใช้ /school
const SPATH = import.meta.env.VITE_API_SCHOOL_PATH || '/school';

/**
 * ดึงค่า code lengths
 * return: { teacher: number, student: number, raw: any }
 */
export async function getCodeLengths() {
  if (CPATH) {
    const res = await http.get(CPATH); // คาดว่า { teacher_code_digits, student_code_digits }
    return {
      teacher: Number(res?.teacher_code_digits ?? 0),
      student: Number(res?.student_code_digits ?? 0),
      raw: res,
    };
  }
  // fallback: ใช้ /school (คาดว่า { code_lengths: { teacher_code_digits, student_code_digits }, ... })
  const s = await http.get(SPATH);
  const cl = s?.code_lengths || {};
  return {
    teacher: Number(cl.teacher_code_digits ?? s?.teacher_code_digits ?? 0),
    student: Number(cl.student_code_digits ?? s?.student_code_digits ?? 0),
    raw: s,
  };
}

/**
 * อัปเดตค่า code lengths
 * args: { teacher: number|string, student: number|string }
 * ถ้ามี CPATH จะยิง PATCH/PUT ที่ CPATH
 * ถ้าไม่มี จะ PATCH/PUT ที่ /school โดยส่ง code_lengths
 */
export async function updateCodeLengths({ teacher, student }) {
  const t = Number(teacher) || 0;
  const s = Number(student) || 0;

  if (CPATH) {
    const payload = { teacher_code_digits: t, student_code_digits: s };
    try {
      return await http.patch(CPATH, payload);
    } catch {
      return await http.put(CPATH, payload);
    }
  }

  // fallback: /school + code_lengths
  const payload = { code_lengths: { teacher_code_digits: t, student_code_digits: s } };
  try {
    return await http.patch(SPATH, payload);
  } catch {
    return await http.put(SPATH, payload);
  }
}

export default { getCodeLengths, updateCodeLengths };