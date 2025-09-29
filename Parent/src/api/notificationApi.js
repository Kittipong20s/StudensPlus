import request from "./http";

export const notificationApi = {
  settings: () => request("notifications/settings"),
  update: (data) => request("notifications/settings", { method: "PUT", data }),
  inbox: () => request("notifications/inbox"),
};