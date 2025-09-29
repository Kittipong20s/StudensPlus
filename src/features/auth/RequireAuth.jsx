// src/features/auth/RequireAuth.jsx
import React, { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { getToken, setUser } from './authStorage';
import { fetchMe } from './authApi';
import { ROUTES } from '../../app/routes';

const DEBUG = String(import.meta.env.VITE_API_DEBUG || '0') === '1';

export default function RequireAuth() {
  const location = useLocation();
  const token = getToken();
  const [checking, setChecking] = useState(Boolean(token));

  useEffect(() => {
    let alive = true;

    async function check() {
      if (!token) { if (alive) setChecking(false); return; }
      try {
        const me = await fetchMe();
        if (alive && me) setUser(me);
      } catch (err) {
        // อย่าเคลียร์ token ตรงนี้ ปล่อยให้ http.js จัดการ 401 เอง
        if (DEBUG) console.debug('[RequireAuth] /auth/me non-fatal:', err?.status || err);
      } finally {
        if (alive) setChecking(false);
      }
    }

    check();
    return () => { alive = false; };
  }, [token]);

  if (!token) {
    // ถ้าไม่มี token ให้ไปหน้า login landing page
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />;
  }
  if (checking) {
    return <div style={{ padding: 24 }}>กำลังตรวจสอบสิทธิ์…</div>;
  }
  return <Outlet />;
}