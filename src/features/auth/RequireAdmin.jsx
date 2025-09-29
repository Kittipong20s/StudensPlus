// src/features/auth/RequireAdmin.jsx
import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { getUser } from './authStorage';
import { ROUTES } from '../../app/routes';
import { USER_ROLES } from '../../utils/roleRouting';
import { toast } from '../../hooks/useToast';

export default function RequireAdmin() {
  const location = useLocation();
  const user = getUser();
  
  if (!user) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />;
  }
  
  if (user.role !== USER_ROLES.ADMIN) {
    toast({
      title: 'ไม่มีสิทธิ์เข้าถึง',
      message: 'คุณไม่มีสิทธิ์เข้าถึงระบบผู้ดูแล',
      variant: 'error'
    });
    return <Navigate to={ROUTES.LOGIN} replace />;
  }
  
  return <Outlet />;
}