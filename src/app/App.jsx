// src/app/App.jsx
import './styles.css';
import '../styles/table.css';

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import { ROUTES } from './routes';
import { ADMIN_ROUTES, TEACHER_ROUTES, PARENT_ROUTES, getRoleBasedRoute } from './roleRoutes';
import { getUser } from '../features/auth/authStorage';

import AddSchoolPage from '../features/school/AddSchoolPage';
import TeachersPage from '../features/teachers/TeachersPage';
import StudentsPage from '../features/students/StudentsPage';
import HomeroomAssignPage from '../features/homeroom/HomeroomAssignPage';
import CalendarSettingsPage from '../features/calendar/CalendarSettingsPage';
import MoveStudentsPage from '../features/move-students/MoveStudentsPage';
import LeaveReportPage from '../features/leave-report/LeaveReportPage';
import AnnouncementsPage from '../features/announcements/AnnouncementsPage';

import SettingsCodesPage from '../features/codes/CodeLengthSettingsPage';
import TeacherAccountsPage from '../features/teacher-accounts/TeacherAccountsPage';

import AdminDashboard from '../features/dashboard/AdminDashboard';
import TeacherDashboard from '../features/dashboard/TeacherDashboard';

// Teacher-specific pages
import SummaryReportPage from '../features/teacher-summary/SummaryReportPage';
import LeaveRequestsPage from '../features/teacher-leave/LeaveRequestsPage';
import TeacherProfilePage from '../features/teacher-profile/ProfileSettingsPage';
import TeacherAnnouncementsPage from '../features/teacher-announcements/AnnouncementsPage';

// Parent-specific pages
import ParentDashboardPage from '../features/parent-dashboard/ParentDashboard';
import ConnectChildPage from '../features/parent-children/ConnectChildPage';
import ChildrenListPage from '../features/parent-children/ChildrenListPage';
import ChildVerificationPage from '../features/parent-children/ChildVerificationPage';
import AttendanceHistoryPage from '../features/parent-attendance/AttendanceHistoryPage';
import LeaveRequestPage from '../features/parent-leave/LeaveRequestPage';
import LeaveHistoryPage from '../features/parent-leave/LeaveHistoryPage';
import NotificationInboxPage from '../features/parent-notifications/NotificationInboxPage';
import NotificationSettingsPage from '../features/parent-notifications/NotificationSettingsPage';
import NewsListPage from '../features/parent-news/NewsListPage';
import ProfilePage from '../features/parent-settings/ProfilePage';
import PrivacyPage from '../features/parent-settings/PrivacyPage';
import AccountPage from '../features/parent-settings/AccountPage';

import ToastHost from '../components/ToastHost';
import CommonModal from '../components/CommonModal';
import ApiStatusBanner from '../components/ApiStatusBanner';
import LoginLandingPage from '../features/auth/LoginLandingPage';
import AdminLoginPage from '../features/auth/AdminLoginPage';
import TeacherLoginPage from '../features/auth/TeacherLoginPage';
import ParentLoginPage from '../features/auth/ParentLoginPage';
import UnifiedLoginPage from '../features/auth/UnifiedLoginPage';
import RegisterPage from '../features/auth/RegisterPage';

import RequireAuth from '../features/auth/RequireAuth';
import RequireAdmin from '../features/auth/RequireAdmin';

// Role-specific Layouts
import AdminLayout from '../components/layouts/AdminLayout';
import TeacherLayout from '../components/layouts/TeacherLayout';
import ParentLayout from '../components/layouts/ParentLayout';

// Role-specific sidebars and layouts moved to separate layout components

// PrivateLayout removed - using role-specific layouts instead

/* ---------------- App (มี Router เดียว) ---------------- */
/* --------- RoleBasedRedirect: redirect ตาม role --------- */
function RoleBasedRedirect() {
  const role = getUser()?.role || '';
  const redirectRoute = getRoleBasedRoute(role);
  return <Navigate to={redirectRoute} replace />;
}

export default function App() {
  // Debug API configuration in development mode
  if (import.meta.env.DEV && import.meta.env.VITE_API_DEBUG === '1') {
    import('../utils/apiDebug').then(({ logApiStatus, testApiConnectivity }) => {
      logApiStatus();
      testApiConnectivity();
    });
  }

  return (
    <BrowserRouter>
      <ToastHost />
      <Routes>
        {/* Public routes */}
        <Route path={ROUTES.LOGIN} element={<LoginLandingPage />} />
        <Route path={ROUTES.LOGIN_ADMIN} element={<AdminLoginPage />} />
        <Route path={ROUTES.LOGIN_TEACHER} element={<TeacherLoginPage />} />
        <Route path={ROUTES.LOGIN_PARENT} element={<ParentLoginPage />} />
        <Route path={ROUTES.REGISTER} element={<RegisterPage />} />

        {/* Legacy unified login - keep for backward compatibility */}
        <Route path="/login/unified" element={<UnifiedLoginPage />} />

        {/* Private routes (ต้องผ่าน RequireAuth ก่อน) */}
        <Route element={<RequireAuth />}>
          <Route path="/" element={<RoleBasedRedirect />} />

          {/* Admin Routes - เว็บ Admin ทั้งหมด */}
          <Route element={<AdminLayout />}>
            <Route path={ADMIN_ROUTES.DASHBOARD} element={<AdminDashboard />} />
            <Route path={ADMIN_ROUTES.SCHOOL} element={<AddSchoolPage />} />
            <Route path={ADMIN_ROUTES.TEACHERS} element={<TeachersPage />} />
            <Route path={ADMIN_ROUTES.STUDENTS} element={<StudentsPage />} />
            <Route path={ADMIN_ROUTES.HOMEROOM} element={<HomeroomAssignPage />} />
            <Route path={ADMIN_ROUTES.CALENDAR} element={<CalendarSettingsPage />} />
            <Route path={ADMIN_ROUTES.MOVE_STUDENTS} element={<MoveStudentsPage />} />
            <Route path={ADMIN_ROUTES.LEAVE_REPORT} element={<LeaveReportPage />} />
            <Route path={ADMIN_ROUTES.ANNOUNCEMENTS} element={<AnnouncementsPage />} />
            <Route path={ADMIN_ROUTES.SETTINGS_CODES} element={<SettingsCodesPage />} />
            <Route path={ADMIN_ROUTES.SETTINGS_TA} element={<TeacherAccountsPage />} />
            <Route path={ADMIN_ROUTES.SETTINGS} element={<Navigate to={ADMIN_ROUTES.SETTINGS_CODES} replace />} />
          </Route>

          {/* Teacher Routes - เว็บ Teacher ทั้งหมด */}
          <Route element={<TeacherLayout />}>
            <Route path={TEACHER_ROUTES.DASHBOARD} element={<TeacherDashboard />} />
            <Route path={TEACHER_ROUTES.SUMMARY} element={<SummaryReportPage />} />
            <Route path={TEACHER_ROUTES.LEAVE_REQUESTS} element={<LeaveRequestsPage />} />
            <Route path={TEACHER_ROUTES.ANNOUNCEMENTS} element={<TeacherAnnouncementsPage />} />
            <Route path={TEACHER_ROUTES.PROFILE} element={<TeacherProfilePage />} />
          </Route>

          {/* Parent Routes - เว็บ Parent ทั้งหมด */}
          <Route element={<ParentLayout />}>
            <Route path={PARENT_ROUTES.DASHBOARD} element={<ParentDashboardPage />} />
            <Route path={PARENT_ROUTES.CHILDREN_CONNECT} element={<ConnectChildPage />} />
            <Route path={PARENT_ROUTES.CHILDREN_LIST} element={<ChildrenListPage />} />
            <Route path={PARENT_ROUTES.CHILDREN_VERIFY} element={<ChildVerificationPage />} />
            <Route path={PARENT_ROUTES.ATTENDANCE_HISTORY} element={<AttendanceHistoryPage />} />
            <Route path={PARENT_ROUTES.LEAVE_REQUEST} element={<LeaveRequestPage />} />
            <Route path={PARENT_ROUTES.LEAVE_HISTORY} element={<LeaveHistoryPage />} />
            <Route path={PARENT_ROUTES.NOTIFICATIONS_INBOX} element={<NotificationInboxPage />} />
            <Route path={PARENT_ROUTES.NOTIFICATIONS_SETTINGS} element={<NotificationSettingsPage />} />
            <Route path={PARENT_ROUTES.NEWS_LIST} element={<NewsListPage />} />
            <Route path={PARENT_ROUTES.SETTINGS_PROFILE} element={<ProfilePage />} />
            <Route path={PARENT_ROUTES.SETTINGS_PRIVACY} element={<PrivacyPage />} />
            <Route path={PARENT_ROUTES.SETTINGS_ACCOUNT} element={<AccountPage />} />
          </Route>
        </Route>

        {/* 404 */}
        <Route path="*" element={<Navigate to={ROUTES.LOGIN} replace />} />
      </Routes>
    </BrowserRouter>
  );
}