// src/mocks/seed.js
import { db, uid } from './db';

export async function seedIfEmpty() {
  // โรงเรียน
  if (!db.get('school_info', null)) {
    db.set('school_info', {
      school_code: '',
      school_name: '',
      address: '',
      phone: '',
      education_level: '',
    });
  }

  // ครู
  if ((db.get('teachers', [])).length === 0) {
    db.set('teachers', [
      // ไม่มีข้อมูลครู - จะถูกเพิ่มเมื่อผู้ดูแลระบบสร้างข้อมูล
    ]);
  }

  // นักเรียน
  if ((db.get('students', [])).length === 0) {
    db.set('students', [
      // ไม่มีข้อมูลนักเรียน - จะถูกเพิ่มเมื่อผู้ดูแลระบบสร้างข้อมูล
    ]);
  }

  // ครูประจำชั้น / ปฏิทิน / รายงานลา / ประกาศ — เริ่มว่างไว้ก่อน
  if ((db.get('homerooms', [])).length === 0) db.set('homerooms', []);
  if ((db.get('calendar-items', [])).length === 0) db.set('calendar-items', []);
  if ((db.get('leave-records', [])).length === 0) db.set('leave-records', []);
  if ((db.get('announcements', [])).length === 0) db.set('announcements', []);
}