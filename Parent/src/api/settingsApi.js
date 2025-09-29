import request from "./http";

export const settingsApi = {
  profile: () => request("settings/profile"),
  updateProfile: (data) => request("settings/profile", { method: "PUT", data }),
  app: () => request("settings/app"),
  updateApp: (data) => request("settings/app", { method: "PUT", data }),
  deleteAccount: () => request("settings/account", { method: "DELETE" }),
};