// src/features/students/StudentApi.js
import http from '../../api/http';
import mockFallback from '../../utils/mockFallback';

const P = import.meta.env.VITE_API_STUDENT_PATH || '/students';

export const StudentApi = {
  list: async () => {
    try {
      return await http.get(P);
    } catch (err) {
      console.log('[StudentApi.list] API failed, using mock fallback', err);
      return mockFallback.getStudents();
    }
  },

  search: (q) => http.get(`${P}?search=${encodeURIComponent(q)}`),
  get: (id) => http.get(`${P}/${id}`),
  getMany: (ids) => http.post(`${P}/bulk`, { ids }),

  create: async (body) => {
    try {
      return await http.post(P, body);
    } catch (err) {
      console.log('[StudentApi.create] API failed, using mock fallback', err);
      return mockFallback.addStudent(body);
    }
  },

  update: (id, b) => http.put(`${P}/${id}`, b),
  remove: (id) => http.del(`${P}/${id}`),
};

export default StudentApi;