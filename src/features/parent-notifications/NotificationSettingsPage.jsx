import React, { useState } from "react";
import { toast } from "../../hooks/useToast";

export default function NotificationSettingsPage() {
  const [settings, setSettings] = useState({
    dailyArrivalDeparture: true,
    late: false,
    absent: false,
    notArrived: false,
    channelEmail: true,
    channelSms: false,
    channelApp: true,
    dndStart: "21:00",
    dndEnd: "07:00"
  });
  
  const [loading, setLoading] = useState(false);

  const onChange = e => {
    const { name, value, type, checked } = e.target;
    setSettings(prev => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const onSave = async e => {
    e.preventDefault();
    setLoading(true);
    
    setTimeout(() => {
      toast({ message: "บันทึกการตั้งค่าสำเร็จ!", variant: "success" });
      setLoading(false);
    }, 1000);
  };

  const notificationTypes = [
    {
      key: 'dailyArrivalDeparture',
      icon: '🚪',
      title: 'การเข้า-ออกโรงเรียน',
      description: 'แจ้งเตือนเมื่อบุตรหลานเข้าหรือออกจากโรงเรียน',
      enabled: settings.dailyArrivalDeparture
    },
    {
      key: 'late',
      icon: '⏰',
      title: 'การมาสาย',
      description: 'แจ้งเตือนเมื่อบุตรหลานมาโรงเรียนช้ากว่าเวลาปกติ',
      enabled: settings.late
    },
    {
      key: 'absent',
      icon: '❌',
      title: 'การขาดเรียน',
      description: 'แจ้งเตือนเมื่อบุตรหลานไม่มาโรงเรียน',
      enabled: settings.absent
    },
    {
      key: 'notArrived',
      icon: '⚠️',
      title: 'ยังไม่เข้าโรงเรียน',
      description: 'แจ้งเตือนเมื่อยังไม่มีการบันทึกการเข้าโรงเรียนหลัง 09:00 น.',
      enabled: settings.notArrived
    }
  ];

  const channels = [
    {
      key: 'channelEmail',
      icon: '📧',
      title: 'อีเมล',
      description: 'รับการแจ้งเตือนผ่านอีเมลที่ลงทะเบียนไว้',
      enabled: settings.channelEmail
    },
    {
      key: 'channelSms',
      icon: '💬',
      title: 'SMS',
      description: 'รับการแจ้งเตือนผ่านข้อความ SMS',
      enabled: settings.channelSms
    },
    {
      key: 'channelApp',
      icon: '🔔',
      title: 'การแจ้งเตือนในแอป',
      description: 'รับการแจ้งเตือนแบบ Push Notification',
      enabled: settings.channelApp
    }
  ];

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%)',
      padding: '24px',
    }}>
      <div style={{
        background: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
        color: 'white',
        borderRadius: '20px',
        padding: '32px',
        marginBottom: '32px',
        boxShadow: '0 10px 25px rgba(236, 72, 153, 0.15)',
        position: 'relative',
        overflow: 'hidden',
        textAlign: 'center',
      }}>
        <div style={{
          position: 'absolute',
          top: -30,
          left: -30,
          width: 120,
          height: 120,
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '50%',
          opacity: 0.5,
        }} />
        <div style={{
          position: 'absolute',
          bottom: -20,
          right: -20,
          width: 100,
          height: 100,
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '50%',
          opacity: 0.3,
        }} />
        
        <div style={{
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}>
          <div style={{
            width: 80,
            height: 80,
            background: 'rgba(255, 255, 255, 0.2)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 36,
            marginBottom: 20,
          }}>
            ⚙️
          </div>
          <h1 style={{
            fontSize: 32,
            fontWeight: 700,
            margin: '0 0 12px 0',
            background: 'linear-gradient(45deg, #ffffff, #d1fae5)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            ตั้งค่าการแจ้งเตือน
          </h1>
          <p style={{
            fontSize: 16,
            margin: 0,
            opacity: 0.9,
            lineHeight: 1.5,
          }}>
            จัดการประเภทการแจ้งเตือนและช่องทางการรับข้อมูล
          </p>
        </div>
      </div>

      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        <form onSubmit={onSave}>
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '32px',
            marginBottom: '24px',
            boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
            border: '1px solid rgba(5, 150, 105, 0.1)',
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              marginBottom: 32,
            }}>
              <span style={{ fontSize: 28 }}>📋</span>
              <div>
                <h2 style={{
                  fontSize: 24,
                  fontWeight: 700,
                  color: '#1f2937',
                  margin: 0,
                }}>ประเภทการแจ้งเตือน</h2>
                <p style={{
                  fontSize: 16,
                  color: '#6b7280',
                  margin: 0,
                }}>เลือกประเภทการแจ้งเตือนที่คุณต้องการได้รับ</p>
              </div>
            </div>
            
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: 20,
            }}>
              {notificationTypes.map((type) => (
                <div 
                  key={type.key} 
                  style={{
                    background: type.enabled 
                      ? 'linear-gradient(135deg, #f0fdf4, #dcfce7)' 
                      : 'linear-gradient(135deg, #f9fafb, #f3f4f6)',
                    border: type.enabled 
                      ? '2px solid #bbf7d0' 
                      : '2px solid #e5e7eb',
                    borderRadius: '16px',
                    padding: '24px',
                    transition: 'all 0.3s ease',
                    cursor: 'pointer',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                  onClick={() => onChange({ target: { name: type.key, type: 'checkbox', checked: !type.enabled } })}
                  onMouseEnter={(e) => {
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.1)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = 'none';
                  }}
                >
                  <div style={{
                    position: 'absolute',
                    top: -10,
                    right: -10,
                    width: 60,
                    height: 60,
                    background: type.enabled 
                      ? 'rgba(34, 197, 94, 0.1)' 
                      : 'rgba(156, 163, 175, 0.1)',
                    borderRadius: '50%',
                    opacity: 0.5,
                  }} />
                  
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    marginBottom: 16,
                    position: 'relative',
                    zIndex: 1,
                  }}>
                    <div style={{
                      fontSize: 32,
                      background: type.enabled 
                        ? 'rgba(34, 197, 94, 0.2)' 
                        : 'rgba(156, 163, 175, 0.2)',
                      borderRadius: '50%',
                      width: 56,
                      height: 56,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      {type.icon}
                    </div>
                    <div style={{
                      width: 50,
                      height: 26,
                      background: type.enabled 
                        ? 'linear-gradient(135deg, #f472b6, #e879f9)' 
                        : '#d1d5db',
                      borderRadius: '13px',
                      position: 'relative',
                      transition: 'all 0.3s ease',
                      cursor: 'pointer',
                    }}>
                      <div style={{
                        width: 22,
                        height: 22,
                        background: 'white',
                        borderRadius: '50%',
                        position: 'absolute',
                        top: 2,
                        left: type.enabled ? 26 : 2,
                        transition: 'all 0.3s ease',
                        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)',
                      }} />
                    </div>
                  </div>
                  
                  <div style={{ position: 'relative', zIndex: 1 }}>
                    <h3 style={{
                      fontSize: 18,
                      fontWeight: 700,
                      color: type.enabled ? '#15803d' : '#374151',
                      margin: '0 0 8px 0',
                    }}>{type.title}</h3>
                    <p style={{
                      fontSize: 14,
                      color: type.enabled ? '#db2777' : '#6b7280',
                      margin: 0,
                      lineHeight: 1.5,
                    }}>{type.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        {/* Channels Section */}
        <div className="settings-section">
          <div className="section-header">
            <h2 className="section-title">📢 ช่องทางการแจ้งเตือน</h2>
            <p className="section-description">เลือกช่องทางที่คุณต้องการรับการแจ้งเตือน</p>
          </div>
          
          <div className="settings-grid">
            {channels.map((channel) => (
              <div key={channel.key} className={`setting-card ${channel.enabled ? 'enabled' : 'disabled'}`}>
                <div className="setting-header">
                  <div className="setting-icon">{channel.icon}</div>
                  <div className="setting-toggle">
                    <label className="toggle-switch">
                      <input
                        type="checkbox"
                        name={channel.key}
                        checked={channel.enabled}
                        onChange={onChange}
                        disabled={loading}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                </div>
                <div className="setting-content">
                  <h3 className="setting-title">{channel.title}</h3>
                  <p className="setting-description">{channel.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Do Not Disturb Section */}
        <div className="settings-section">
          <div className="section-header">
            <h2 className="section-title">🌙 ช่วงเวลาห้ามรบกวน</h2>
            <p className="section-description">กำหนดช่วงเวลาที่ไม่ต้องการรับการแจ้งเตือน</p>
          </div>
          
          <div className="dnd-card">
            <div className="dnd-times">
              <div className="time-field">
                <label className="time-label">เวลาเริ่ม</label>
                <div className="time-input-wrapper">
                  <input
                    type="time"
                    name="dndStart"
                    value={settings.dndStart}
                    onChange={onChange}
                    disabled={loading}
                    className="time-input"
                  />
                </div>
              </div>
              
              <div className="time-separator">→</div>
              
              <div className="time-field">
                <label className="time-label">เวลาสิ้นสุด</label>
                <div className="time-input-wrapper">
                  <input
                    type="time"
                    name="dndEnd"
                    value={settings.dndEnd}
                    onChange={onChange}
                    disabled={loading}
                    className="time-input"
                  />
                </div>
              </div>
            </div>
            
            <div className="dnd-info">
              <div className="info-icon">💤</div>
              <p className="info-text">
                ระบบจะไม่ส่งการแจ้งเตือนในช่วงเวลา {settings.dndStart} - {settings.dndEnd} น.
              </p>
            </div>
          </div>
        </div>

          <div style={{
            textAlign: 'center',
            marginTop: 32,
          }}>
            <button
              type="submit"
              disabled={loading}
              style={{
                background: loading 
                  ? 'linear-gradient(135deg, #9ca3af, #6b7280)' 
                  : 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
                color: 'white',
                border: 'none',
                padding: '18px 40px',
                borderRadius: '16px',
                fontSize: '18px',
                fontWeight: 700,
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 12,
                margin: '0 auto',
                transition: 'all 0.2s ease',
                boxShadow: loading 
                  ? 'none' 
                  : '0 8px 25px rgba(5, 150, 105, 0.3)',
                minWidth: '200px',
              }}
              onMouseEnter={(e) => {
                if (!loading) {
                  e.target.style.transform = 'translateY(-3px)';
                  e.target.style.boxShadow = '0 12px 35px rgba(5, 150, 105, 0.4)';
                }
              }}
              onMouseLeave={(e) => {
                if (!loading) {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 8px 25px rgba(5, 150, 105, 0.3)';
                }
              }}
            >
              {loading ? (
                <>
                  <div style={{
                    width: 20,
                    height: 20,
                    border: '3px solid rgba(255, 255, 255, 0.3)',
                    borderTop: '3px solid white',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite',
                  }} />
                  <span>กำลังบันทึก...</span>
                </>
              ) : (
                <>
                  <span style={{ fontSize: 20 }}>💾</span>
                  <span>บันทึกการตั้งค่า</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Help Section */}
      <div className="help-section">
        <h4 className="help-title">💡 คำแนะนำการใช้งาน</h4>
        <div className="help-grid">
          <div className="help-item">
            <div className="help-icon">🔔</div>
            <div className="help-content">
              <h5 className="help-item-title">การแจ้งเตือนอัจฉริยะ</h5>
              <p className="help-item-text">ระบบจะส่งการแจ้งเตือนตามความสำคัญและการตั้งค่าของคุณ</p>
            </div>
          </div>
          <div className="help-item">
            <div className="help-icon">🌙</div>
            <div className="help-content">
              <h5 className="help-item-title">ช่วงเวลาห้ามรบกวน</h5>
              <p className="help-item-text">ป้องกันการแจ้งเตือนในเวลาที่ไม่เหมาะสม เช่น เวลานอนหรือเวลาพักผ่อน</p>
            </div>
          </div>
          <div className="help-item">
            <div className="help-icon">⚙️</div>
            <div className="help-content">
              <h5 className="help-item-title">ปรับแต่งได้ตลอดเวลา</h5>
              <p className="help-item-text">คุณสามารถเปลี่ยนแปลงการตั้งค่าได้ทุกเมื่อตามความต้องการ</p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}