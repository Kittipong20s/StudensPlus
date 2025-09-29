// src/features/school/schoolDataApi.js
import http from '../../api/http';

const P = import.meta.env.VITE_API_SCHOOL_PATH || '/school';

const SchoolApi = {
  async get() {
    return await http.get(P);
  },
  async create(payload) {
    return await http.post(P, payload);
  },
  async update(payload) {
    return await http.put(P, payload);
  },
};

export default SchoolApi;