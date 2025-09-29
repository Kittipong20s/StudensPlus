import http from './http';
import { getRole } from '../features/auth/authStorage';

// Fallback localStorage functions for development
const LS_LEAVE = "mock_leave";
function readLeave() {
  try {
    const raw = localStorage.getItem(LS_LEAVE);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}
function writeLeave(list) {
  localStorage.setItem(LS_LEAVE, JSON.stringify(list));
}

// Helper function to convert English leave types to Thai
const convertLeaveTypeToThai = (type) => {
  const typeMap = {
    'personal': 'ลากิจ',
    'sick': 'ลาป่วย',
    'business': 'ลากิจ',
    'medical': 'ลาป่วย',
    'emergency': 'ลาฉุกเฉิน',
    'vacation': 'ลาพักร้อน'
  };

  // If already in Thai, return as is
  if (type && (type.includes('ลา') || type === 'ลากิจ' || type === 'ลาป่วย')) {
    return type;
  }

  return typeMap[type] || type || 'ลากิจ';
};

// Helper function to format dates to Thai format
const formatDateThai = (dateString) => {
  if (!dateString) return '';

  try {
    const date = new Date(dateString);
    const thaiMonths = [
      'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
      'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
    ];

    const day = date.getDate();
    const month = thaiMonths[date.getMonth()];
    const year = date.getFullYear() + 543; // Convert to Buddhist Era

    return `${day} ${month} ${year}`;
  } catch (error) {
    console.warn('Error formatting date:', dateString, error);
    return dateString;
  }
};

export const leaveApi = {
  async create(data) {
    try {
      console.log('📝 LeaveAPI: Sending leave request:', data);

      // Extract numeric ID for backend (StudentID uint)
      const extractChildId = (childId) => {
        if (!childId) return 1; // fallback to first child

        // If it's a student code like "S000", "S001", "S002"
        if (typeof childId === 'string' && /^S\d+$/.test(childId)) {
          const num = parseInt(childId.substring(1));
          // S000 → 0, S001 → 1, S002 → 2
          // But backend needs: S000 → 1, S001 → 2, S002 → 3
          return num + 1;
        }

        // If it's already a number, use it
        if (typeof childId === 'number') return childId;

        // Try parsing as number, fallback to 1
        const parsed = parseInt(childId);
        return isNaN(parsed) ? 1 : parsed;
      };

      // Prepare payload with proper data types
      const payload = {
        child_id: extractChildId(data.childId),
        leave_type: data.leaveType || "ลากิจ",
        date_from: data.dateFrom || "",
        date_to: data.dateTo || "",
        half_day: !!data.halfDay,
        time_from: data.timeFrom && data.timeFrom.trim() !== "" ? data.timeFrom : null,
        time_to: data.timeTo && data.timeTo.trim() !== "" ? data.timeTo : null,
        note: data.note && data.note.trim() !== "" ? data.note.trim() : "",
      };

      console.log('📝 LeaveAPI: Final payload to send:', payload);
      console.log('📝 LeaveAPI: child_id type:', typeof payload.child_id, 'value:', payload.child_id);

      const response = await http.post('/leave-requests', payload);

      console.log('✅ LeaveAPI: Request sent successfully:', response);
      return response.data || { id: response.id };
    } catch (error) {
      console.error('❌ LeaveAPI: Failed to send request:', error);
      console.error('❌ LeaveAPI: Error details:', error.response?.data || error.message);
      console.error('❌ LeaveAPI: Using localStorage fallback');

      // Fallback to localStorage
      const list = readLeave();
      const id = `L${Date.now()}`;
      const newRequest = {
        id,
        childId: data.childId,
        leaveType: data.leaveType || "ลากิจ",
        dateFrom: data.dateFrom,
        dateTo: data.dateTo,
        halfDay: !!data.halfDay,
        timeFrom: data.timeFrom || null,
        timeTo: data.timeTo || null,
        note: data.note || "",
        status: "รออนุมัติ",
        createdAt: new Date().toISOString(),
      };
      list.push(newRequest);
      writeLeave(list);
      return { id };
    }
  },

  async history(childId) {
    try {
      console.log('📋 LeaveAPI: Loading leave history for child:', childId);
      console.log('📋 LeaveAPI: childId type:', typeof childId, 'value:', childId);

      // Use role-based endpoint
      const userRole = getRole();
      console.log('👤 Current user role:', userRole);

      // Build endpoint with proper query parameters
      let endpoint = '/leave-requests';

      // เฉพาะเมื่อมี childId และไม่ใช่ string ว่าง
      if (childId && childId.toString().trim() !== '') {
        endpoint = `/leave-requests?child_id=${encodeURIComponent(childId)}`;
      }

      console.log('🔗 API endpoint:', endpoint);

      const response = await http.get(endpoint);

      console.log('✅ LeaveAPI: Raw response from backend:', response);

      // Map Backend field names to Frontend expected names
      const rawData = response.data || response || [];
      const mappedData = rawData.map(item => ({
        id: item.id,
        leaveType: convertLeaveTypeToThai(item.type || item.leave_type),
        dateFrom: formatDateThai(item.date_from || item.dateFrom),
        dateTo: formatDateThai(item.date_to || item.dateTo),
        halfDay: item.half_day || item.halfDay || false,
        timeFrom: item.time_from || item.timeFrom,
        timeTo: item.time_to || item.timeTo,
        note: item.reason || item.note || "",
        status: item.status || "รออนุมัติ",
        createdAt: item.submitted_at || item.created_at || item.createdAt,
        studentId: item.student_id || item.studentId,
        // Keep original date formats for comparison
        originalDateFrom: item.date_from || item.dateFrom,
        originalDateTo: item.date_to || item.dateTo
      }));

      console.log('📋 LeaveAPI: Mapped data for frontend:', mappedData);
      return mappedData;
    } catch (error) {
      console.error('❌ LeaveAPI: Failed to load history, using localStorage fallback:', error);

      // Fallback to localStorage
      let list = readLeave();
      if (childId) list = list.filter(x => x.childId === childId);
      list.sort((a,b) => (a.createdAt < b.createdAt ? 1 : -1));
      return list;
    }
  },

  async cancel(leaveId) {
    try {
      console.log('🚫 LeaveAPI: Cancelling leave request:', leaveId);

      // Use real API for all leave requests
      const response = await http.del(`/leave-requests/${leaveId}`);

      console.log('✅ LeaveAPI: Leave request cancelled successfully:', response);
      return response.data || { success: true };
    } catch (error) {
      console.error('❌ LeaveAPI: Failed to cancel leave request:', error);
      console.error('❌ LeaveAPI: Error details:', error.response?.data || error.message);

      // Fallback to localStorage only as last resort
      console.log('❌ LeaveAPI: Using localStorage fallback for cancel');
      const list = readLeave();
      const updatedList = list.filter(item => item.id !== leaveId);
      writeLeave(updatedList);
      return { success: true };
    }
  },
};
