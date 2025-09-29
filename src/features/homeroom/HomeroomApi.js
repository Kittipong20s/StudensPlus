// src/features/homeroom/HomeroomApi.js
import http from '../../api/http';
const P = import.meta.env.VITE_API_HOMEROOM_PATH || '/homerooms';

export const HomeroomApi = {
  list:   ()       => http.get(P),
  create: (body)   => http.post(P, body),
  update: (id,b)   => http.put(`${P}/${id}`, b),
  remove: (id)     => http.del(`${P}/${id}`),
};
export default HomeroomApi;