export const formatDate = (date) =>
  new Date(date).toLocaleDateString("th-TH");

export const formatTime = (date) =>
  new Date(date).toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" });