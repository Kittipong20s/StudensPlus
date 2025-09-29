// src/features/settings/SettingsPage.jsx
import React from 'react';
import Page from '../../../components/ui/Page';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../../app/routes';

export default function SettingsPage() {
  return (
    <Page title="การตั้งค่าระบบ">
      <div className="settings-menu">
        <Link to={ROUTES.SETTINGS_CODELEN} className="settings-menu__tile">
          จำนวนหลักรหัส (ครู/นักเรียน)
        </Link>
        <Link to={ROUTES.SETTINGS_TEACHER_ACCOUNTS} className="settings-menu__tile">
          สร้างบัญชีเข้าสู่ระบบสำหรับครู
        </Link>
      </div>
    </Page>
  );
}