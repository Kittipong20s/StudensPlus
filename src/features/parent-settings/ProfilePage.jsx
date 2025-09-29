import { useState } from "react";
import { getUser } from "../auth/authStorage";
import { toast } from "../../hooks/useToast";

export default function ProfilePage() {
  const user = getUser();
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);

  const [form, setForm] = useState({
    firstName: "", // ให้ผู้ปกครองกรอกข้อมูลเอง
    lastName: "", // ให้ผู้ปกครองกรอกข้อมูลเอง
    phone: "",
    email: user?.email || "",
    address: "",
    emergencyContact: "",
    emergencyName: "",
    relation: ""
  });

  const onChange = e => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const onSave = async e => {
    e.preventDefault();
    setLoading(true);
    
    setTimeout(() => {
      toast({ message: "บันทึกโปรไฟล์สำเร็จ!", variant: "success" });
      setLoading(false);
      setEditing(false);
    }, 1500);
  };

  const onCancel = () => {
    setForm({
      firstName: "", // ให้ผู้ปกครองกรอกข้อมูลเอง
      lastName: "", // ให้ผู้ปกครองกรอกข้อมูลเอง
      phone: "",
      email: user?.email || "",
      address: "",
      emergencyContact: "",
      emergencyName: "",
      relation: ""
    });
    setEditing(false);
  };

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
      }}>
        <div style={{
          position: 'absolute',
          top: -20,
          right: -20,
          width: 150,
          height: 150,
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '50%',
          opacity: 0.5,
        }} />
        
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          position: 'relative',
          zIndex: 1,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ 
              width: 60, 
              height: 60, 
              background: 'rgba(255, 255, 255, 0.2)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 28,
            }}>
              👤
            </div>
            <div>
              <h1 style={{ 
                fontSize: 32, 
                fontWeight: 700, 
                margin: 0,
                background: 'linear-gradient(45deg, #ffffff, #d1fae5)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                marginBottom: 8,
              }}>
                โปรไฟล์ส่วนตัว
              </h1>
              <p style={{ 
                fontSize: 16, 
                margin: 0,
                opacity: 0.9,
              }}>
                จัดการข้อมูลส่วนตัวและข้อมูลติดต่อ
              </p>
            </div>
          </div>
          
          {!editing ? (
            <button 
              onClick={() => setEditing(true)}
              style={{
                background: 'rgba(255, 255, 255, 0.2)',
                color: 'white',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                padding: '14px 24px',
                borderRadius: '16px',
                fontSize: '16px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                transition: 'all 0.2s ease',
                backdropFilter: 'blur(10px)',
              }}
              onMouseEnter={(e) => {
                e.target.style.background = 'rgba(255, 255, 255, 0.3)';
                e.target.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'rgba(255, 255, 255, 0.2)';
                e.target.style.transform = 'translateY(0)';
              }}
            >
              <span>✏️</span>
              <span>แก้ไขโปรไฟล์</span>
            </button>
          ) : (
            <div style={{ display: 'flex', gap: 12 }}>
              <button 
                onClick={onCancel}
                disabled={loading}
                style={{
                  background: 'rgba(255, 255, 255, 0.1)',
                  color: 'white',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  padding: '12px 20px',
                  borderRadius: '12px',
                  fontSize: '14px',
                  fontWeight: 500,
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.6 : 1,
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  if (!loading) {
                    e.target.style.background = 'rgba(255, 255, 255, 0.2)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!loading) {
                    e.target.style.background = 'rgba(255, 255, 255, 0.1)';
                  }
                }}
              >
                ยกเลิก
              </button>
              <button 
                onClick={onSave}
                disabled={loading}
                style={{
                  background: loading ? 'rgba(255, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.9)',
                  color: loading ? 'white' : '#db2777',
                  border: 'none',
                  padding: '12px 24px',
                  borderRadius: '12px',
                  fontSize: '14px',
                  fontWeight: 600,
                  cursor: loading ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  if (!loading) {
                    e.target.style.transform = 'translateY(-1px)';
                    e.target.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!loading) {
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = 'none';
                  }
                }}
              >
                {loading ? (
                  <>
                    <div style={{
                      width: 16,
                      height: 16,
                      border: '2px solid rgba(255, 255, 255, 0.3)',
                      borderTop: '2px solid white',
                      borderRadius: '50%',
                      animation: 'spin 1s linear infinite',
                    }} />
                    <span>กำลังบันทึก...</span>
                  </>
                ) : (
                  <>
                    <span>💾</span>
                    <span>บันทึก</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div style={{
          background: 'white',
          borderRadius: '20px',
          padding: '32px',
          marginBottom: '24px',
          boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
          border: '1px solid rgba(5, 150, 105, 0.1)',
          position: 'relative',
          overflow: 'hidden',
        }}>
          <div style={{
            position: 'absolute',
            top: -10,
            right: -10,
            width: 100,
            height: 100,
            background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)',
            borderRadius: '50%',
            opacity: 0.3,
          }} />
          
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 24,
            position: 'relative',
            zIndex: 1,
          }}>
            <div style={{ position: 'relative' }}>
              <div style={{
                width: 80,
                height: 80,
                background: 'linear-gradient(135deg, #ec4899, #db2777)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 24,
                fontWeight: 700,
                color: 'white',
                boxShadow: '0 8px 25px rgba(5, 150, 105, 0.3)',
              }}>
                {form.firstName.charAt(0)}{form.lastName.charAt(0)}
              </div>
              {editing && (
                <button 
                  disabled
                  style={{
                    position: 'absolute',
                    bottom: 0,
                    right: 0,
                    width: 28,
                    height: 28,
                    background: '#6b7280',
                    border: 'none',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 12,
                    cursor: 'not-allowed',
                    opacity: 0.6,
                  }}
                >
                  📷
                </button>
              )}
            </div>
            <div style={{ flex: 1 }}>
              <h2 style={{
                fontSize: 28,
                fontWeight: 700,
                color: '#1f2937',
                margin: '0 0 8px 0',
              }}>{form.firstName} {form.lastName}</h2>
              <p style={{
                fontSize: 16,
                color: '#6b7280',
                margin: '0 0 12px 0',
              }}>{form.email}</p>
              <div style={{
                display: 'flex',
                gap: 12,
                flexWrap: 'wrap',
              }}>
                <span style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '6px 12px',
                  background: 'linear-gradient(135deg, #dcfce7, #bbf7d0)',
                  color: '#15803d',
                  borderRadius: '20px',
                  fontSize: 14,
                  fontWeight: 500,
                  border: '1px solid #86efac',
                }}>
                  <span>✅</span>
                  <span>ยืนยันอีเมลแล้ว</span>
                </span>
                <span style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '6px 12px',
                  background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)',
                  color: '#db2777',
                  borderRadius: '20px',
                  fontSize: 14,
                  fontWeight: 500,
                  border: '1px solid #bbf7d0',
                }}>
                  <span>🟢</span>
                  <span>ใช้งานอยู่</span>
                </span>
              </div>
            </div>
          </div>
        </div>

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
              marginBottom: 24,
            }}>
              <span style={{ fontSize: 24 }}>👨‍👩‍👧‍👦</span>
              <div>
                <h3 style={{
                  fontSize: 20,
                  fontWeight: 700,
                  color: '#1f2937',
                  margin: 0,
                }}>ข้อมูลส่วนตัว</h3>
                <p style={{
                  fontSize: 14,
                  color: '#6b7280',
                  margin: 0,
                }}>ข้อมูลพื้นฐานของคุณ</p>
              </div>
            </div>
            
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: 20,
            }}>
              <div>
                <label style={{
                  display: 'block',
                  fontSize: 14,
                  fontWeight: 600,
                  color: '#374151',
                  marginBottom: 8,
                }}>ชื่อ *</label>
                {editing ? (
                  <input
                    type="text"
                    name="firstName"
                    value={form.firstName}
                    onChange={onChange}
                    required
                    disabled={loading}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '2px solid #e5e7eb',
                      borderRadius: '12px',
                      fontSize: '16px',
                      background: '#fafafa',
                      transition: 'all 0.2s ease',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#ec4899';
                      e.target.style.background = 'white';
                      e.target.style.boxShadow = '0 0 0 3px rgba(5, 150, 105, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#e5e7eb';
                      e.target.style.background = '#fafafa';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                ) : (
                  <div style={{
                    padding: '12px 16px',
                    background: '#f9fafb',
                    border: '1px solid #e5e7eb',
                    borderRadius: '12px',
                    fontSize: '16px',
                    color: '#1f2937',
                  }}>{form.firstName}</div>
                )}
              </div>

              <div>
                <label style={{
                  display: 'block',
                  fontSize: 14,
                  fontWeight: 600,
                  color: '#374151',
                  marginBottom: 8,
                }}>นามสกุล *</label>
                {editing ? (
                  <input
                    type="text"
                    name="lastName"
                    value={form.lastName}
                    onChange={onChange}
                    required
                    disabled={loading}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '2px solid #e5e7eb',
                      borderRadius: '12px',
                      fontSize: '16px',
                      background: '#fafafa',
                      transition: 'all 0.2s ease',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#ec4899';
                      e.target.style.background = 'white';
                      e.target.style.boxShadow = '0 0 0 3px rgba(5, 150, 105, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#e5e7eb';
                      e.target.style.background = '#fafafa';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                ) : (
                  <div style={{
                    padding: '12px 16px',
                    background: '#f9fafb',
                    border: '1px solid #e5e7eb',
                    borderRadius: '12px',
                    fontSize: '16px',
                    color: '#1f2937',
                  }}>{form.lastName}</div>
                )}
              </div>

              <div>
                <label style={{
                  display: 'block',
                  fontSize: 14,
                  fontWeight: 600,
                  color: '#374151',
                  marginBottom: 8,
                }}>อีเมล</label>
                <div style={{
                  padding: '12px 16px',
                  background: '#f3f4f6',
                  border: '1px solid #d1d5db',
                  borderRadius: '12px',
                  fontSize: '16px',
                  color: '#6b7280',
                  position: 'relative',
                }}>
                  {form.email}
                  <span style={{
                    fontSize: 12,
                    color: '#9ca3af',
                    fontStyle: 'italic',
                    marginLeft: 8,
                  }}>ไม่สามารถแก้ไขได้</span>
                </div>
              </div>

              <div>
                <label style={{
                  display: 'block',
                  fontSize: 14,
                  fontWeight: 600,
                  color: '#374151',
                  marginBottom: 8,
                }}>เบอร์โทรศัพท์ *</label>
                {editing ? (
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={onChange}
                    placeholder="08xxxxxxxx"
                    required
                    disabled={loading}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '2px solid #e5e7eb',
                      borderRadius: '12px',
                      fontSize: '16px',
                      background: '#fafafa',
                      transition: 'all 0.2s ease',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#ec4899';
                      e.target.style.background = 'white';
                      e.target.style.boxShadow = '0 0 0 3px rgba(5, 150, 105, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#e5e7eb';
                      e.target.style.background = '#fafafa';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                ) : (
                  <div style={{
                    padding: '12px 16px',
                    background: '#f9fafb',
                    border: '1px solid #e5e7eb',
                    borderRadius: '12px',
                    fontSize: '16px',
                    color: '#1f2937',
                  }}>{form.phone}</div>
                )}
              </div>

              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{
                  display: 'block',
                  fontSize: 14,
                  fontWeight: 600,
                  color: '#374151',
                  marginBottom: 8,
                }}>ที่อยู่</label>
                {editing ? (
                  <textarea
                    name="address"
                    value={form.address}
                    onChange={onChange}
                    rows={3}
                    placeholder="ที่อยู่เต็ม รวมรหัสไปรษณีย์"
                    disabled={loading}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '2px solid #e5e7eb',
                      borderRadius: '12px',
                      fontSize: '16px',
                      background: '#fafafa',
                      transition: 'all 0.2s ease',
                      outline: 'none',
                      boxSizing: 'border-box',
                      resize: 'vertical',
                      minHeight: '80px',
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#ec4899';
                      e.target.style.background = 'white';
                      e.target.style.boxShadow = '0 0 0 3px rgba(5, 150, 105, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#e5e7eb';
                      e.target.style.background = '#fafafa';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                ) : (
                  <div style={{
                    padding: '12px 16px',
                    background: '#f9fafb',
                    border: '1px solid #e5e7eb',
                    borderRadius: '12px',
                    fontSize: '16px',
                    color: '#1f2937',
                    minHeight: '80px',
                    lineHeight: 1.5,
                  }}>{form.address}</div>
                )}
              </div>
            </div>
          </div>

          {/* Emergency Contact */}
          <div className="profile-section">
            <div className="section-header">
              <h3 className="section-title">🚨 ผู้ติดต่อฉุกเฉิน</h3>
              <p className="section-description">บุคคลที่สามารถติดต่อได้ในกรณีฉุกเฉิน</p>
            </div>
            
            <div className="form-grid">
              <div className="form-field">
                <label className="form-label">ชื่อผู้ติดต่อฉุกเฉิน *</label>
                {editing ? (
                  <input
                    type="text"
                    name="emergencyName"
                    value={form.emergencyName}
                    onChange={onChange}
                    className="form-input"
                    required
                    disabled={loading}
                  />
                ) : (
                  <div className="form-display">{form.emergencyName}</div>
                )}
              </div>

              <div className="form-field">
                <label className="form-label">ความสัมพันธ์ *</label>
                {editing ? (
                  <select
                    name="relation"
                    value={form.relation}
                    onChange={onChange}
                    className="form-input"
                    required
                    disabled={loading}
                  >
                    <option value="">เลือกความสัมพันธ์</option>
                    <option value="คู่สมรส">คู่สมรส</option>
                    <option value="พ่อแม่">พ่อแม่</option>
                    <option value="พี่น้อง">พี่น้อง</option>
                    <option value="ญาติ">ญาติ</option>
                    <option value="เพื่อน">เพื่อน</option>
                  </select>
                ) : (
                  <div className="form-display">{form.relation}</div>
                )}
              </div>

              <div className="form-field">
                <label className="form-label">เบอร์โทรผู้ติดต่อฉุกเฉิน *</label>
                {editing ? (
                  <input
                    type="tel"
                    name="emergencyContact"
                    value={form.emergencyContact}
                    onChange={onChange}
                    className="form-input"
                    placeholder="08xxxxxxxx"
                    required
                    disabled={loading}
                  />
                ) : (
                  <div className="form-display">{form.emergencyContact}</div>
                )}
              </div>
            </div>
          </div>

          {/* Account Statistics */}
          <div className="profile-section">
            <div className="section-header">
              <h3 className="section-title">📊 สถิติการใช้งาน</h3>
              <p className="section-description">ข้อมูลการใช้งานบัญชีของคุณ</p>
            </div>
            
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">👨‍👩‍👧‍👦</div>
                <div className="stat-content">
                  <div className="stat-value">2</div>
                  <div className="stat-label">บุตรหลานที่เชื่อมต่อ</div>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon">📅</div>
                <div className="stat-content">
                  <div className="stat-value">30</div>
                  <div className="stat-label">วันที่ใช้งาน</div>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon">📝</div>
                <div className="stat-content">
                  <div className="stat-value">5</div>
                  <div className="stat-label">คำร้องลาที่ส่ง</div>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon">📊</div>
                <div className="stat-content">
                  <div className="stat-value">95%</div>
                  <div className="stat-label">อัตราการเข้าเรียน</div>
                </div>
              </div>
            </div>
          </div>

          {/* Privacy Information */}
          <div className="profile-section info">
            <div className="section-header">
              <h3 className="section-title">🔒 ความเป็นส่วนตัว</h3>
              <p className="section-description">ข้อมูลเกี่ยวกับการใช้ข้อมูลของคุณ</p>
            </div>
            
            <div className="privacy-info">
              <div className="info-item">
                <div className="info-icon">🛡️</div>
                <div className="info-content">
                  <h4 className="info-title">การรักษาความปลอดภัย</h4>
                  <p className="info-text">ข้อมูลของคุณได้รับการเข้ารหัสและป้องกันอย่างปลอดภัย</p>
                </div>
              </div>

              <div className="info-item">
                <div className="info-icon">👁️</div>
                <div className="info-content">
                  <h4 className="info-title">การเข้าถึงข้อมูล</h4>
                  <p className="info-text">เฉพาะคุณและโรงเรียนเท่านั้นที่สามารถเข้าถึงข้อมูลนี้ได้</p>
                </div>
              </div>

              <div className="info-item">
                <div className="info-icon">🔄</div>
                <div className="info-content">
                  <h4 className="info-title">การอัพเดทข้อมูล</h4>
                  <p className="info-text">คุณสามารถแก้ไขข้อมูลส่วนตัวได้ทุกเมื่อ</p>
                </div>
              </div>
            </div>
          </div>
        </form>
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