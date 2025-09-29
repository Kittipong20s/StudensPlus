import React from 'react';
import { getThemeColors } from '../../utils/themeColors';

export default function ThemeShowcase() {
  const roles = ['admin', 'teacher', 'parent'];

  const getRoleIcon = (role) => {
    switch (role) {
      case 'admin':
        return '👨‍💼';
      case 'teacher':
        return '👩‍🏫';
      case 'parent':
        return '👨‍👩‍👧‍👦';
      default:
        return '👤';
    }
  };

  const getRoleTitle = (role) => {
    switch (role) {
      case 'admin':
        return 'ผู้ดูแลระบบ';
      case 'teacher':
        return 'ครู';
      case 'parent':
        return 'ผู้ปกครอง';
      default:
        return 'ผู้ใช้';
    }
  };

  return (
    <div style={{
      padding: '40px',
      background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
      minHeight: '100vh',
    }}>
      <div style={{
        textAlign: 'center',
        marginBottom: '48px',
      }}>
        <h1 style={{
          fontSize: '36px',
          fontWeight: 700,
          color: '#1f2937',
          margin: '0 0 16px 0',
        }}>
          🎨 ระบบสีธีมตามบทบาท
        </h1>
        <p style={{
          fontSize: '18px',
          color: '#6b7280',
          margin: 0,
        }}>
          แสดงตัวอย่างสีธีมสำหรับผู้ใช้แต่ละบทบาท
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
        gap: '32px',
        maxWidth: '1200px',
        margin: '0 auto',
      }}>
        {roles.map((role) => {
          const theme = getThemeColors(role);

          return (
            <div
              key={role}
              style={{
                background: 'white',
                borderRadius: '24px',
                padding: '32px',
                boxShadow: `0 12px 30px ${theme.shadow}`,
                border: `2px solid ${theme.border}`,
                transition: 'all 0.3s ease',
                position: 'relative',
                overflow: 'hidden',
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-8px)';
                e.target.style.boxShadow = `0 20px 40px ${theme.shadow}`;
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = `0 12px 30px ${theme.shadow}`;
              }}
            >
              {/* Decorative Background */}
              <div style={{
                position: 'absolute',
                top: -20,
                right: -20,
                width: 100,
                height: 100,
                background: theme.lightGradient,
                borderRadius: '50%',
                opacity: 0.3,
              }} />

              {/* Header */}
              <div style={{
                background: theme.gradient,
                color: 'white',
                borderRadius: '16px',
                padding: '24px',
                marginBottom: '24px',
                textAlign: 'center',
                position: 'relative',
                zIndex: 1,
              }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>
                  {getRoleIcon(role)}
                </div>
                <h2 style={{
                  fontSize: 24,
                  fontWeight: 700,
                  margin: '0 0 8px 0',
                }}>
                  {getRoleTitle(role)}
                </h2>
                <div style={{
                  fontSize: 14,
                  opacity: 0.9,
                  background: 'rgba(255, 255, 255, 0.2)',
                  padding: '6px 12px',
                  borderRadius: '12px',
                  display: 'inline-block',
                }}>
                  ธีมสี{theme.name}
                </div>
              </div>

              {/* Color Palette */}
              <div style={{
                marginBottom: '24px',
                position: 'relative',
                zIndex: 1,
              }}>
                <h3 style={{
                  fontSize: 16,
                  fontWeight: 600,
                  color: '#374151',
                  marginBottom: 16,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}>
                  <span>🎨</span>
                  <span>โทนสี</span>
                </h3>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 12,
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                  }}>
                    <div style={{
                      width: 32,
                      height: 32,
                      background: theme.primary,
                      borderRadius: '8px',
                      boxShadow: `0 2px 8px ${theme.shadow}`,
                    }} />
                    <div>
                      <div style={{ fontSize: 12, color: '#6b7280' }}>หลัก</div>
                      <div style={{ fontSize: 10, fontFamily: 'monospace', color: '#9ca3af' }}>
                        {theme.primary}
                      </div>
                    </div>
                  </div>

                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                  }}>
                    <div style={{
                      width: 32,
                      height: 32,
                      background: theme.secondary,
                      borderRadius: '8px',
                      boxShadow: `0 2px 8px ${theme.shadow}`,
                    }} />
                    <div>
                      <div style={{ fontSize: 12, color: '#6b7280' }}>รอง</div>
                      <div style={{ fontSize: 10, fontFamily: 'monospace', color: '#9ca3af' }}>
                        {theme.secondary}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sample UI Components */}
              <div style={{
                position: 'relative',
                zIndex: 1,
              }}>
                <h3 style={{
                  fontSize: 16,
                  fontWeight: 600,
                  color: '#374151',
                  marginBottom: 16,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}>
                  <span>🧩</span>
                  <span>ตัวอย่าง UI</span>
                </h3>

                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}>
                  {/* Primary Button */}
                  <button style={{
                    background: theme.gradient,
                    color: 'white',
                    border: 'none',
                    padding: '12px 20px',
                    borderRadius: '12px',
                    fontSize: '14px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    boxShadow: `0 4px 12px ${theme.shadow}`,
                    transition: 'all 0.2s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = `0 6px 16px ${theme.shadow}`;
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = `0 4px 12px ${theme.shadow}`;
                  }}
                  >
                    ปุ่มหลัก
                  </button>

                  {/* Secondary Button */}
                  <button style={{
                    background: theme.lightGradient,
                    color: theme.text,
                    border: `1px solid ${theme.border}`,
                    padding: '12px 20px',
                    borderRadius: '12px',
                    fontSize: '14px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    boxShadow: `0 2px 8px ${theme.shadow}`,
                    transition: 'all 0.2s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = `0 4px 12px ${theme.shadow}`;
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = `0 2px 8px ${theme.shadow}`;
                  }}
                  >
                    ปุ่มรอง
                  </button>

                  {/* Status Badge */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 16px',
                    background: theme.background,
                    borderRadius: '12px',
                    border: `1px solid ${theme.border}`,
                  }}>
                    <span style={{ fontSize: 14, color: '#374151' }}>สถานะ:</span>
                    <div style={{
                      background: theme.lightGradient,
                      color: theme.text,
                      padding: '4px 12px',
                      borderRadius: '8px',
                      fontSize: 12,
                      fontWeight: 600,
                      border: `1px solid ${theme.border}`,
                    }}>
                      ออนไลน์
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Implementation Note */}
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '32px',
        marginTop: '48px',
        boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
        border: '1px solid rgba(0, 0, 0, 0.1)',
        maxWidth: '800px',
        margin: '48px auto 0 auto',
        textAlign: 'center',
      }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>✅</div>
        <h3 style={{
          fontSize: 24,
          fontWeight: 700,
          color: '#1f2937',
          margin: '0 0 16px 0',
        }}>
          การนำไปใช้งาน
        </h3>
        <p style={{
          fontSize: 16,
          color: '#6b7280',
          lineHeight: 1.6,
          margin: 0,
        }}>
          สีธีมจะเปลี่ยนแปลงอัตโนมัติตามบทบาทของผู้ใช้<br />
          เมื่อเข้าสู่ระบบด้วยบัญชีแต่ละประเภท<br />
          <strong>🔵 ผู้ดูแลระบบ</strong> • <strong>🩵 ครู</strong> • <strong>🩷 ผู้ปกครอง</strong>
        </p>
      </div>
    </div>
  );
}