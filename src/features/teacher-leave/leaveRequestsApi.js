import http from '../../api/http';
import { EP } from '../../api/endpoints';

// ค้นหารายการคำร้องลา
// params ตัวอย่าง: { page, status, student_id, classroom, date_from, date_to }
export async function listLeaveRequests(params = {}) {
  try {
    console.log('🔍 Teacher LeaveRequestsAPI: Loading leave requests with params:', params);

    // พยายามใช้ teacher-specific endpoint ก่อน
    let url = '/teacher/leave-requests';
    const q = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v != null && v !== '') {
        q.set(k, String(v));
      }
    });
    const qs = q.toString();
    if (qs) url += `?${qs}`;

    console.log('📡 Teacher LeaveRequestsAPI: Calling:', url);
    const response = await http.get(url);
    console.log('✅ Teacher LeaveRequestsAPI: Success response:', response);

    // Return the data array
    return response.data || response.requests || response || [];
  } catch (error) {
    console.error('❌ Teacher LeaveRequestsAPI: Error loading leave requests:', error);

    // Fallback: try general endpoint
    try {
      console.log('🔄 Teacher LeaveRequestsAPI: Trying fallback endpoint:', EP.LEAVE_REQUESTS);
      const q = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v != null && v !== '') {
          q.set(k, String(v));
        }
      });
      const qs = q.toString();
      const fallbackUrl = qs ? `${EP.LEAVE_REQUESTS}?${qs}` : EP.LEAVE_REQUESTS;

      const fallbackResponse = await http.get(fallbackUrl);
      console.log('✅ Teacher LeaveRequestsAPI: Fallback success:', fallbackResponse);
      return fallbackResponse.data || fallbackResponse.requests || fallbackResponse || [];
    } catch (fallbackError) {
      console.error('❌ Teacher LeaveRequestsAPI: Fallback also failed:', fallbackError);
      return [];
    }
  }
}

// รายละเอียดคำร้องลา (สำหรับหน้า LeaveRequestDetail.jsx ถ้ามี)
export async function getLeaveRequestDetail(id) {
  return http.get(`${EP.LEAVE_REQUESTS}/${id}`);
}

// อนุมัติ/ไม่อนุมัติ
export async function approveLeave(id, note = '') {
  return http.post(`${EP.LEAVE_REQUESTS}/${id}/approve`, { note });
}
export async function rejectLeave(id, note = '') {
  return http.post(`${EP.LEAVE_REQUESTS}/${id}/reject`, { note });
}