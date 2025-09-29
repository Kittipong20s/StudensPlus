// src/features/teachers/TeacherApi.js
import http from '../../api/http';
const P = import.meta.env.VITE_API_TEACHER_PATH || '/teachers';

export const TeacherApi = {
  list:   ()       => http.get(P),          // GET /teachers
  create: (body)   => http.post(P, body),   // POST /teachers
  update: (id,b)   => http.put(`${P}/${id}`, b),
  remove: (id)     => http.del(`${P}/${id}`),
};
export default TeacherApi;