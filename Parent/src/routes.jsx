// รวม import หน้าไว้ที่เดียว เพื่อให้ App.jsx อ่านง่าย
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import OtpVerifyPage from "./pages/auth/OtpVerifyPage";
import ForgotPasswordPage from "./pages/auth/ForgotPasswordPage";

import ParentDashboard from "./pages/dashboard/ParentDashboard";

import ConnectChildPage from "./pages/children/ConnectChildPage";
import ChildrenListPage from "./pages/children/ChildrenListPage";
import ChildrenReportPage from "./pages/children/ChildrenReportPage"; // ✅ เพิ่มตรงนี้

import AttendanceHistoryPage from "./pages/attendance/AttendanceHistoryPage";

import LeaveRequestPage from "./pages/leave/LeaveRequestPage";
import LeaveHistoryPage from "./pages/leave/LeaveHistoryPage";

import NotificationSettingsPage from "./pages/notifications/NotificationSettingsPage";
import NotificationInboxPage from "./pages/notifications/NotificationInboxPage";

import NewsListPage from "./pages/news/NewsListPage";
import NewsDetailPage from "./pages/news/NewsDetailPage";

import ProfilePage from "./pages/settings/ProfilePage";
import AppSettingsPage from "./pages/settings/AppSettingsPage";
import PrivacyPage from "./pages/settings/PrivacyPage";
import AccountPage from "./pages/settings/AccountPage";

const RoutesConfig = {
  auth: {
    Login: LoginPage,
    Register: RegisterPage,
    Otp: OtpVerifyPage,
    Forgot: ForgotPasswordPage,
  },
  dashboard: {
    ParentDash: ParentDashboard,
  },
  children: {
    ConnectChild: ConnectChildPage,
    ChildrenList: ChildrenListPage,
    ChildrenReport: ChildrenReportPage, // ✅ เพิ่ม route children.report
  },
  attendance: {
    AttendanceHistory: AttendanceHistoryPage,
  },
  leave: {
    LeaveRequest: LeaveRequestPage,
    LeaveHistory: LeaveHistoryPage,
  },
  notifications: {
    NotificationSettings: NotificationSettingsPage,
    NotificationInbox: NotificationInboxPage,
  },
  news: {
    NewsList: NewsListPage,
    NewsDetail: NewsDetailPage,
  },
  settings: {
    Profile: ProfilePage,
    AppSettings: AppSettingsPage,
    Privacy: PrivacyPage,
    Account: AccountPage,
  },
};

export default RoutesConfig; // 👈 ต้องมีบรรทัดนี้