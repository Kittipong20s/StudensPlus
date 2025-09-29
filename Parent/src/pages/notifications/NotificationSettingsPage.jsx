import React, { useState } from "react";
import { useToasts } from "../../app/providers/toastContext";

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
  const { addToast } = useToasts();

  const onChange = e => {
    const { name, value, type, checked } = e.target;
    setSettings(prev => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const onSave = async e => {
    e.preventDefault();
    setLoading(true);
    
    setTimeout(() => {
      addToast("บันทึกการตั้งค่าสำเร็จ!", "success");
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
    <div className="notification-settings-page">
      <div className="page-header">
        <div className="header-content">
          <h1 className="page-title">⚙️ ตั้งค่าการแจ้งเตือน</h1>
          <p className="page-subtitle">จัดการประเภทการแจ้งเตือนและช่องทางการรับข้อมูล</p>
        </div>
      </div>

      <form onSubmit={onSave} className="settings-form">
        {/* Notification Types Section */}
        <div className="settings-section">
          <div className="section-header">
            <h2 className="section-title">📋 ประเภทการแจ้งเตือน</h2>
            <p className="section-description">เลือกประเภทการแจ้งเตือนที่คุณต้องการได้รับ</p>
          </div>
          
          <div className="settings-grid">
            {notificationTypes.map((type) => (
              <div key={type.key} className={`setting-card ${type.enabled ? 'enabled' : 'disabled'}`}>
                <div className="setting-header">
                  <div className="setting-icon">{type.icon}</div>
                  <div className="setting-toggle">
                    <label className="toggle-switch">
                      <input
                        type="checkbox"
                        name={type.key}
                        checked={type.enabled}
                        onChange={onChange}
                        disabled={loading}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                </div>
                <div className="setting-content">
                  <h3 className="setting-title">{type.title}</h3>
                  <p className="setting-description">{type.description}</p>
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

        {/* Save Button */}
        <div className="form-actions">
          <button
            type="submit"
            className={`btn btn-primary btn-large ${loading ? 'loading' : ''}`}
            disabled={loading}
          >
            {loading ? (
              <>
                <div className="btn-spinner"></div>
                กำลังบันทึก...
              </>
            ) : (
              <>
                💾 บันทึกการตั้งค่า
              </>
            )}
          </button>
        </div>
      </form>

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
    </div>
  );
}