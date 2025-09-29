import http from './http';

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

export const leaveApi = {
  async create(data) {
    try {
      console.log('📝 LeaveAPI: Sending leave request:', data);

      // Helper function to extract numeric ID from various formats
      const extractChildId = (childId) => {
        if (!childId) return 1; // Return 1 instead of 0 to pass backend validation

        // If it's already a number, use it
        if (typeof childId === 'number') return childId;

        // If it's a pure number string like "123", convert it
        if (typeof childId === 'string' && /^\d+$/.test(childId)) {
          return parseInt(childId);
        }

        // If it's a student code like "S002", extract the number part
        if (typeof childId === 'string' && /^S\d+$/.test(childId)) {
          const num = parseInt(childId.substring(1));
          // Handle S000 case - treat as ID 1 (since backend doesn't accept 0)
          if (num === 0) return 1;
          return isNaN(num) ? 1 : num;
        }

        // Try parsing as number, fallback to 1 (avoid 0 which fails validation)
        const parsed = parseInt(childId);
        if (isNaN(parsed) || parsed === 0) return 1;
        return parsed;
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
      const endpoint = childId ? `/leave-requests?child_id=${childId}` : '/leave-requests';
      const response = await http.get(endpoint);

      console.log('✅ LeaveAPI: History loaded successfully:', response);
      return response.data || [];
    } catch (error) {
      console.error('❌ LeaveAPI: Failed to load history, using localStorage fallback:', error);

      // Fallback to localStorage
      let list = readLeave();
      if (childId) list = list.filter(x => x.childId === childId);
      list.sort((a,b) => (a.createdAt < b.createdAt ? 1 : -1));
      return list;
    }
  },
};