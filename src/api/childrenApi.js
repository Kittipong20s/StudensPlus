import http from './http';

export const childrenApi = {
  async list() {
    try {
      // Use real parent-children API
      const response = await http.get('/parent/children');
      if (response.success && response.data) {
        return response.data;
      }
      return [];
    } catch (error) {
      console.error('[childrenApi] Failed to fetch children:', error);
      // Return empty array instead of falling back to localStorage
      return [];
    }
  },

  async byId(id) {
    try {
      const response = await http.get(`/parent/children/${id}`);
      if (response.success && response.data) {
        return response.data;
      }
      return null;
    } catch (error) {
      console.error('[childrenApi] Failed to fetch child by ID:', error);
      return null;
    }
  },

  async connect(data) {
    try {
      // This is handled by the parent-children connect API
      const response = await http.post('/parent/children/connect', {
        student_id: data.id,
        national_id_last4: data.nationalIdLast4
      });
      return response;
    } catch (error) {
      console.error('[childrenApi] Connection failed:', error);
      throw error;
    }
  },

  async remove(id) {
    try {
      // Use real disconnect API
      const response = await http.delete(`/parent/children/${id}`);
      return response;
    } catch (error) {
      console.error('[childrenApi] Failed to remove child:', error);
      throw error;
    }
  },
};