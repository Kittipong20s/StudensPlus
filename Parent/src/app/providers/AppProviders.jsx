import React, { useCallback } from "react";
import { useToast } from "../../hooks/useToast";
import Toast from "../../components/ui/Toast";
import { ToastsContext } from "./toastContext";

/**
 * รวม Provider ของแอป (ตอนนี้มี Toast อย่างเดียว)
 * ถ้าจะเพิ่ม React Query ภายหลังค่อยครอบ QueryClientProvider ภายในไฟล์นี้อีกชั้นได้
 */
export default function AppProviders({ children }) {
  const { toasts, addToast, removeToast } = useToast();

  const dismiss = useCallback((id) => {
    removeToast(id);
  }, [removeToast]);

  return (
    <ToastsContext.Provider value={{ addToast }}>
      {children}
      <Toast items={toasts} onDismiss={dismiss} />
    </ToastsContext.Provider>
  );
}