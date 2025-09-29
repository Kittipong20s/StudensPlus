// src/features/dashboard/AdminDashboard.jsx
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../app/routes';

export default function AdminDashboard() {
  const navigate = useNavigate();

  const adminFeatures = [
    {
      title: 'ตั้งค่าโรงเรียน',
      description: 'จัดการข้อมูลพื้นฐานของโรงเรียน',
      route: ROUTES.SCHOOL,
      icon: '🏫',
      gradient: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)'
    },
    {
      title: 'จัดการคุณครู',
      description: 'เพิ่ม แก้ไข ลบข้อมูลคุณครู',
      route: ROUTES.TEACHERS,
      icon: '👨‍🏫',
      gradient: 'linear-gradient(135deg, #059669 0%, #047857 100%)'
    },
    {
      title: 'จัดการนักเรียน',
      description: 'เพิ่ม แก้ไข ลบข้อมูลนักเรียน',
      route: ROUTES.STUDENTS,
      icon: '👨‍🎓',
      gradient: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)'
    },
    {
      title: 'กำหนดครูประจำชั้น',
      description: 'จับคู่คุณครูกับห้องเรียน',
      route: ROUTES.HOMEROOM,
      icon: '🏛️',
      gradient: 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)'
    },
    {
      title: 'ปฏิทินการศึกษา',
      description: 'กำหนดวันหยุด กิจกรรม และตารางเรียน',
      route: ROUTES.CALENDAR,
      icon: '📅',
      gradient: 'linear-gradient(135deg, #ea580c 0%, #dc2626 100%)'
    },
    {
      title: 'สร้างบัญชีครู',
      description: 'สร้างบัญชีเข้าสู่ระบบสำหรับคุณครู',
      route: ROUTES.SETTINGS_TA,
      icon: '🔐',
      gradient: 'linear-gradient(135deg, #be185d 0%, #9d174d 100%)'
    }
  ];

  // วันที่ปัจจุบันเป็นภาษาไทย
  const today = new Date().toLocaleDateString('th-TH', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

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
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>👑</div>
          <h1 style={{
            margin: '0 0 8px 0',
            color: 'white',
            fontSize: '28px',
            fontWeight: '700'
          }}>
            ยินดีต้อนรับผู้ดูแลระบบ
          </h1>
          <p style={{
            margin: '0 0 16px 0',
            color: 'rgba(255, 255, 255, 0.9)',
            fontSize: '16px'
          }}>
            จัดการระบบโรงเรียนและควบคุมการเข้าถึงข้อมูล
          </p>
          <p style={{
            margin: 0,
            color: 'rgba(255, 255, 255, 0.8)',
            fontSize: '14px'
          }}>
            วันนี้ {today}
          </p>
        </div>
      </div>

      {/* Feature Cards Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '24px',
        marginBottom: '32px'
      }}>
        {adminFeatures.map((feature, index) => (
          <div
            key={index}
            onClick={() => navigate(feature.route)}
            style={{
              background: 'white',
              borderRadius: '20px',
              padding: '24px',
              boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
              border: '1px solid rgba(30, 64, 175, 0.1)',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              textAlign: 'center',
              position: 'relative',
              overflow: 'hidden'
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 12px 35px rgba(0, 0, 0, 0.12)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.08)';
            }}
          >
            {/* Gradient icon background */}
            <div style={{
              fontSize: '40px',
              marginBottom: '16px',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              height: '80px',
              width: '80px',
              borderRadius: '20px',
              background: feature.gradient,
              margin: '0 auto',
              boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)'
            }}>
              <span style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))' }}>
                {feature.icon}
              </span>
            </div>

            <h3 style={{
              margin: '0 0 12px 0',
              fontSize: '18px',
              color: '#1f2937',
              fontWeight: '700'
            }}>
              {feature.title}
            </h3>

            <p style={{
              margin: '0 0 20px 0',
              color: '#6b7280',
              fontSize: '14px',
              lineHeight: '1.5'
            }}>
              {feature.description}
            </p>

            <button style={{
              background: feature.gradient,
              border: 'none',
              borderRadius: '12px',
              color: 'white',
              fontSize: '14px',
              fontWeight: '600',
              padding: '12px 24px',
              width: '100%',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
            }}>
              เข้าใช้งาน
            </button>
          </div>
        ))}
      </div>

      {/* Statistics Section */}
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '24px',
        boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
        border: '1px solid rgba(30, 64, 175, 0.1)'
      }}>
        <h3 style={{
          margin: '0 0 20px 0',
          color: '#1f2937',
          fontSize: '20px',
          fontWeight: '700',
          textAlign: 'center'
        }}>
          📊 สถิติระบบ (เร็วๆ นี้)
        </h3>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
          gap: '20px'
        }}>
          {[
            { label: 'คุณครู', value: '-', color: '#059669', icon: '👨‍🏫' },
            { label: 'นักเรียน', value: '-', color: '#dc2626', icon: '👨‍🎓' },
            { label: 'ห้องเรียน', value: '-', color: '#7c3aed', icon: '🏛️' },
            { label: 'กิจกรรม', value: '-', color: '#ea580c', icon: '📅' }
          ].map((stat, index) => (
            <div key={index} style={{
              textAlign: 'center',
              padding: '16px',
              borderRadius: '16px',
              background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
              border: '1px solid rgba(148, 163, 184, 0.2)'
            }}>
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>{stat.icon}</div>
              <div style={{
                fontSize: '28px',
                fontWeight: 'bold',
                color: stat.color,
                marginBottom: '4px'
              }}>
                {stat.value}
              </div>
              <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: '500' }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}