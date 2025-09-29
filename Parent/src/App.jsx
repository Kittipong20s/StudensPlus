// src/App.jsx
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

// Guards & Layouts
import AuthGuard from "./app/guards/AuthGuard";
import GuestGuard from "./app/guards/GuestGuard";
import AuthLayout from "./layout/AuthLayout";
import DashboardLayout from "./layout/DashboardLayout";

// Auth pages
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import OtpVerifyPage from "./pages/auth/OtpVerifyPage";
import ForgotPasswordPage from "./pages/auth/ForgotPasswordPage";

// Dashboard
import ParentDashboard from "./pages/dashboard/ParentDashboard";

// Children (รายงานบุตรหลาน Main + เชื่อมบุตร)
import ChildrenReportPage from "./pages/children/ChildrenReportPage";
import ConnectChildPage from "./pages/children/ConnectChildPage";

// Attendance / Leave
import AttendanceHistoryPage from "./pages/attendance/AttendanceHistoryPage";
import LeaveRequestPage from "./pages/leave/LeaveRequestPage";
import LeaveHistoryPage from "./pages/leave/LeaveHistoryPage";

// Notifications & News
import NotificationInboxPage from "./pages/notifications/NotificationInboxPage";
import NotificationSettingsPage from "./pages/notifications/NotificationSettingsPage";
import NewsListPage from "./pages/news/NewsListPage";
import NewsDetailPage from "./pages/news/NewsDetailPage";

// Settings
import ProfilePage from "./pages/settings/ProfilePage";
import AppSettingsPage from "./pages/settings/AppSettingsPage";
import PrivacyPage from "./pages/settings/PrivacyPage";
import AccountPage from "./pages/settings/AccountPage";

// Fallback
function NotFound() {
  return <div style={{ padding: 24 }}>404: Not found</div>;
}

export default function App() {
  return (
    <Routes>
      {/* Guest routes (ไม่ต้องล็อกอิน) */}
      <Route element={<GuestGuard><AuthLayout /></GuestGuard>}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/otp" element={<OtpVerifyPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      </Route>

      {/* Protected routes (ต้องล็อกอิน) */}
      <Route element={<AuthGuard><DashboardLayout /></AuthGuard>}>
        {/* หน้าแรกหลังล็อกอิน */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<ParentDashboard />} />

        {/* รายงานบุตรหลาน (Main) */}
        <Route path="/children/report" element={<ChildrenReportPage />} />
        {/* เชื่อมบุตรหลาน */}
        <Route path="/children/connect" element={<ConnectChildPage />} />

        {/* รายงานสรุป (เมนูย่อย 2 อัน — ไม่ใช่หน้า /reports) */}
        <Route path="/attendance/history" element={<AttendanceHistoryPage />} />
        <Route path="/leave/history" element={<LeaveHistoryPage />} />

        {/* ส่งใบลา (เมนู + ปุ่มบนการ์ด) */}
        <Route path="/leave/request" element={<LeaveRequestPage />} />

        {/* ข่าว & แจ้งเตือน */}
        <Route path="/news" element={<NewsListPage />} />
        <Route path="/news/:id" element={<NewsDetailPage />} />
        <Route path="/notifications/inbox" element={<NotificationInboxPage />} />
        <Route path="/notifications/settings" element={<NotificationSettingsPage />} />

        {/* ตั้งค่า */}
        <Route path="/settings/profile" element={<ProfilePage />} />
        <Route path="/settings/app" element={<AppSettingsPage />} />
        <Route path="/settings/privacy" element={<PrivacyPage />} />
        <Route path="/settings/account" element={<AccountPage />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}