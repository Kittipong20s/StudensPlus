import request from "./http";

export const newsApi = {
  list: (q = "") => request(`news?q=${encodeURIComponent(q)}`),
  detail: (id) => request(`news/${id}`),
};