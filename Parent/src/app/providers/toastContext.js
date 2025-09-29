import { createContext, useContext } from "react";

export const ToastsContext = createContext(null);

export function useToasts() {
  const ctx = useContext(ToastsContext);
  if (!ctx) throw new Error("useToasts must be used within <AppProviders>");
  return ctx; // { addToast }
}