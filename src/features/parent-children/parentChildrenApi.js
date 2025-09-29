import http from '../../api/http';

// Parent-Children API endpoints
export const parentChildrenApi = {
  // Connect child to parent account
  connectChild: async ({ studentId, nationalIdLast4 }) => {
    try {
      // Use real API
      const response = await http.post('/parent/children/connect', {
        student_id: studentId,
        national_id_last4: nationalIdLast4
      });
      return { success: true, data: response.data };
    } catch (error) {
      console.error('[parentChildrenApi] Connect child failed:', error);
      throw error;
    }
  },

  // Get list of connected children
  getChildren: async () => {
    try {
      // Use real API
      const response = await http.get('/parent/children');
      return { success: true, data: response.data };
    } catch (error) {
      console.error('[parentChildrenApi] Get children failed:', error);
      throw error;
    }
  },

  // Get child details by ID
  getChildDetails: async (childId) => {
    try {
      const response = await http.get(`/parent/children/${childId}`);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('[parentChildrenApi] Get child details failed:', error);
      throw error;
    }
  },

  // Get child attendance history
  getChildAttendance: async (childId) => {
    try {
      const response = await http.get(`/parent/children/${childId}/attendance`);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('[parentChildrenApi] Get child attendance failed:', error);
      throw error;
    }
  },

  // Disconnect child from parent
  disconnectChild: async (childId) => {
    try {
      const response = await http.delete(`/parent/children/${childId}`);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('[parentChildrenApi] Disconnect child failed:', error);
      throw error;
    }
  },

  // Get child by ID for verification
  getChildById: async (childId) => {
    try {
      const response = await http.get(`/parent/children/${childId}/verify`);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('[parentChildrenApi] Get child by ID failed:', error);

      // Fallback to mock data for development
      const mockChild = {
        id: childId,
        name: 'นักเรียนตัวอย่าง',
        grade: 'ป.6/1',
        teacher: 'อ.สมชาย ใจดี',
        statusToday: 'เข้าเรียน',
        attendanceRate: '95%',
        monthlyAttendance: '22/24',
        sickLeave: '2',
        personalLeave: '0'
      };
      return { success: true, data: mockChild };
    }
  },

  // Confirm child is indeed parent's child
  confirmChild: async (childId) => {
    try {
      const response = await http.post(`/parent/children/${childId}/confirm`);
      return { success: true, data: response.data };
    } catch (error) {
      console.error('[parentChildrenApi] Confirm child failed:', error);

      // Fallback success for development
      return { success: true, message: 'ยืนยันบุตรหลานเรียบร้อย' };
    }
  },

  // Unlink child with reason
  unlinkChild: async (childId, reason) => {
    try {
      const response = await http.post(`/parent/children/${childId}/unlink`, {
        reason: reason
      });
      return { success: true, data: response.data };
    } catch (error) {
      console.error('[parentChildrenApi] Unlink child failed:', error);

      // Fallback success for development
      return { success: true, message: 'ยกเลิกการเชื่อมต่อเรียบร้อย' };
    }
  }
};