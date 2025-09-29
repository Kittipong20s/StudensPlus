import http from '../../api/http';
import { EP } from '../../api/endpoints';

// รายการประกาศ
// GET /announcements?page=1&limit=20&published=true
export async function listAnnouncements({ page = 1, q = '' } = {}) {
  console.log('📡 announceApi: Calling listAnnouncements with page:', page, 'q:', q);

  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('limit', '20');
  params.set('published', 'true'); // เฉพาะประกาศที่เผยแพร่แล้ว

  if (q && q.trim()) {
    // Backend ไม่รองรับ search ผ่าน API ตอนนี้ เก็บไว้สำหรับ frontend filter
  }

  try {
    const response = await http.get(`${EP.ANNOUNCEMENTS}?${params.toString()}`);
    console.log('📢 announceApi: Raw API response:', response);

    // Backend ตอบมาในรูปแบบ: { success: true, data: { items: [...], pagination: {...} } }
    if (response && response.success && response.data && response.data.items) {
      // แปลงให้เป็น format ที่ frontend คาดหวัง
      const announcements = response.data.items.map(item => ({
        id: item.id,
        title: item.title || 'ไม่มีหัวข้อ',
        body: item.content || 'ไม่มีเนื้อหา', // Backend ใช้ 'content' แต่ frontend คาดหวัง 'body'
        created_at: item.created_at,
        updated_at: item.updated_at,
        priority: item.priority || 'normal',
        target_role: item.target_role || 'all',
        is_published: item.is_published,
        published_at: item.published_at,
        author: item.author
      }));

      console.log('📢 announceApi: Processed announcements:', announcements);
      return announcements;
    } else {
      console.warn('📢 announceApi: Unexpected response format:', response);
      return [];
    }
  } catch (error) {
    console.error('❌ announceApi: Error fetching announcements:', error);
    throw error;
  }
}

// สร้างประกาศใหม่
// payload: { title, body, pinned?:boolean, audience?:'all'|'teachers'|'parents' ... }
export async function createAnnouncement(payload) {
  return http.post(EP.ANNOUNCEMENTS, payload);
}

// ลบประกาศ
export async function deleteAnnouncement(id) {
  return http.del(`${EP.ANNOUNCEMENTS}/${id}`);
}

// ปักหมุด/ยกเลิกปักหมุด (ถ้าหลังบ้านรองรับ)
// POST /announcements/:id/pin { pinned:true|false }
export async function togglePinAnnouncement(id, pinned) {
  return http.post(`${EP.ANNOUNCEMENTS}/${id}/pin`, { pinned: !!pinned });
}