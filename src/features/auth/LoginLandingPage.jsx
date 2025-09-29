// src/features/auth/LoginLandingPage.jsx
import { useNavigate } from 'react-router-dom';
import './LoginPage.css';

export default function LoginLandingPage() {
  const navigate = useNavigate();

  const roles = [
    {
      id: 'admin',
      title: 'ผู้ดูแลระบบ',
      description: 'จัดการระบบโรงเรียนทั้งหมด',
      icon: '👑',
      route: '/login/admin',
      gradient: 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)',
      bgGradient: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
      shadowColor: 'rgba(30, 64, 175, 0.15)',
      features: [
        'จัดการข้อมูลนักเรียน',
        'จัดการข้อมูลครู',
        'ตั้งค่าระบบ',
        'ดูรายงานทั้งหมด'
      ]
    },
    {
      id: 'teacher',
      title: 'คุณครู',
      description: 'จัดการชั้นเรียนและนักเรียน',
      icon: '👨‍🏫',
      route: '/login/teacher',
      gradient: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
      bgGradient: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)',
      shadowColor: 'rgba(14, 165, 233, 0.15)',
      features: [
        'จัดการนักเรียนในชั้นที่สอน',
        'บันทึกการเข้าชั้นเรียน',
        'ดูรายงานนักเรียน',
        'จัดการประกาศ'
      ]
    },
    {
      id: 'parent',
      title: 'ผู้ปกครอง',
      description: 'ติดตามผลการเรียนของบุตรหลาน',
      icon: '👨‍👩‍👧‍👦',
      route: '/login/parent',
      gradient: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
      bgGradient: 'linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%)',
      shadowColor: 'rgba(236, 72, 153, 0.15)',
      features: [
        'ดูข้อมูลบุตรหลาน',
        'ติดตามการเข้าเรียน',
        'ส่งคำร้องลา',
        'รับข่าวสารจากโรงเรียน'
      ]
    }
  ];

  const handleRoleSelect = (route) => {
    navigate(route);
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      fontFamily: 'Kanit, sans-serif'
    }}>
      {/* Background Decorative Elements */}
      <div style={{
        position: 'absolute',
        top: '10%',
        left: '10%',
        width: '200px',
        height: '200px',
        background: 'linear-gradient(135deg, rgba(30, 64, 175, 0.1), rgba(5, 150, 105, 0.1))',
        borderRadius: '50%',
        filter: 'blur(60px)',
        zIndex: 1
      }} />
      <div style={{
        position: 'absolute',
        bottom: '10%',
        right: '10%',
        width: '300px',
        height: '300px',
        background: 'linear-gradient(135deg, rgba(234, 88, 12, 0.1), rgba(220, 38, 38, 0.1))',
        borderRadius: '50%',
        filter: 'blur(80px)',
        zIndex: 1
      }} />

      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '40px',
        boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
        border: '1px solid rgba(0, 0, 0, 0.05)',
        backdropFilter: 'blur(10px)',
        maxWidth: '1000px',
        width: '100%',
        position: 'relative',
        zIndex: 2
      }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <div style={{
            fontSize: '60px',
            marginBottom: '16px'
          }}>
            🏫
          </div>
          <h1 style={{
            fontSize: '32px',
            fontWeight: '700',
            background: 'linear-gradient(135deg, #1e40af, #059669, #ea580c)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            margin: '0 0 8px 0'
          }}>
            StudentPlus
          </h1>
          <p style={{
            fontSize: '16px',
            color: '#6b7280',
            margin: '0 0 8px 0'
          }}>
            ระบบจัดการนักเรียนออนไลน์
          </p>
          <p style={{
            fontSize: '18px',
            color: '#374151',
            fontWeight: '500',
            margin: 0
          }}>
            เลือกประเภทการเข้าสู่ระบบ
          </p>
        </div>

        {/* Role Selection Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '24px',
          marginBottom: '24px'
        }}>
          {roles.map((role) => (
            <div
              key={role.id}
              onClick={() => handleRoleSelect(role.route)}
              style={{
                background: role.bgGradient,
                borderRadius: '16px',
                padding: '24px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                border: '1px solid rgba(0, 0, 0, 0.05)',
                position: 'relative',
                overflow: 'hidden'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-4px)';
                e.target.style.boxShadow = `0 12px 30px ${role.shadowColor}`;
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = `0 4px 15px ${role.shadowColor}`;
              }}
            >
              {/* Card Header */}
              <div style={{
                background: role.gradient,
                borderRadius: '12px',
                padding: '16px',
                marginBottom: '16px',
                color: 'white',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '36px', marginBottom: '8px' }}>
                  {role.icon}
                </div>
                <h3 style={{
                  fontSize: '20px',
                  fontWeight: '600',
                  margin: '0 0 4px 0'
                }}>
                  {role.title}
                </h3>
                <p style={{
                  fontSize: '14px',
                  opacity: '0.9',
                  margin: 0
                }}>
                  {role.description}
                </p>
              </div>

              {/* Features List */}
              <div style={{ marginBottom: '16px' }}>
                <h4 style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#374151',
                  margin: '0 0 8px 0'
                }}>
                  ฟีเจอร์หลัก:
                </h4>
                <ul style={{
                  listStyle: 'none',
                  padding: 0,
                  margin: 0
                }}>
                  {role.features.map((feature, index) => (
                    <li key={index} style={{
                      fontSize: '13px',
                      color: '#6b7280',
                      marginBottom: '4px',
                      paddingLeft: '16px',
                      position: 'relative'
                    }}>
                      <span style={{
                        position: 'absolute',
                        left: '0',
                        color: '#059669'
                      }}>
                        ✓
                      </span>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Login Button */}
              <button
                style={{
                  width: '100%',
                  background: role.gradient,
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '12px',
                  fontSize: '14px',
                  fontWeight: '500',
                  fontFamily: 'Kanit, sans-serif',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  e.target.style.opacity = '0.9';
                }}
                onMouseLeave={(e) => {
                  e.target.style.opacity = '1';
                }}
              >
                เข้าสู่ระบบในฐานะ {role.title}
              </button>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div style={{
          textAlign: 'center',
          fontSize: '12px',
          color: '#9ca3af',
          borderTop: '1px solid #f3f4f6',
          paddingTop: '16px'
        }}>
          <p style={{ margin: 0 }}>
            ระบบจัดการนักเรียนออนไลน์สำหรับสถานศึกษา | StudentPlus 2025
          </p>
        </div>
      </div>
    </div>
  );
}