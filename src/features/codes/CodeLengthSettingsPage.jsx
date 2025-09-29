// src/features/settings/codes/CodeLengthSettingsPage.jsx
import React from 'react';
import CodeLengthSettingsForm from './CodeLengthSettingsForm';

export default function CodeLengthSettingsPage() {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
      padding: '20px'
    }}>
      {/* Header Section */}
      <div style={{
        background: 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)',
        borderRadius: '20px',
        padding: '32px',
        marginBottom: '32px',
        boxShadow: '0 10px 25px rgba(30, 64, 175, 0.15)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Glassmorphism decorative elements */}
        <div style={{
          position: 'absolute',
          top: '-50px',
          right: '-50px',
          width: '150px',
          height: '150px',
          borderRadius: '50%',
          background: 'rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(10px)'
        }} />
        <div style={{
          position: 'absolute',
          bottom: '-30px',
          left: '-30px',
          width: '100px',
          height: '100px',
          borderRadius: '50%',
          background: 'rgba(255, 255, 255, 0.05)',
          backdropFilter: 'blur(8px)'
        }} />

        <div style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>⚙️</div>
          <h1 style={{
            margin: '0 0 8px 0',
            color: 'white',
            fontSize: '28px',
            fontWeight: '700'
          }}>
            การตั้งค่า: จำนวนหลักรหัส
          </h1>
          <p style={{
            margin: 0,
            color: 'rgba(255, 255, 255, 0.9)',
            fontSize: '16px'
          }}>
            กำหนดจำนวนหลักสำหรับรหัสครูและรหัสนักเรียน
          </p>
        </div>
      </div>

      {/* Main Content Card */}
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '32px',
        boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
        border: '1px solid rgba(30, 64, 175, 0.1)',
        maxWidth: '800px',
        margin: '0 auto'
      }}>
        <CodeLengthSettingsForm />
      </div>
    </div>
  );
}