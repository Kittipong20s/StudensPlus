import { useState } from "react";
import { useAuthStore } from "../../store/authStore";
import { useToasts } from "../../app/providers/toastContext";

export default function ProfilePage() {
  const { user } = useAuthStore();
  const { addToast } = useToasts();
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);

  const [form, setForm] = useState({
    firstName: "กิตติพงษ์",
    lastName: "ตัวอย่าง",
    phone: "0812345678",
    email: user?.email || "test@test.com",
    address: "123 ถนนสุขุมวิท เขตวัฒนา กรุงเทพฯ 10110",
    emergencyContact: "0898765432",
    emergencyName: "คุณยาย สมใจ",
    relation: "ญาติ"
  });

  const onChange = e => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const onSave = async e => {
    e.preventDefault();
    setLoading(true);
    
    setTimeout(() => {
      addToast("บันทึกโปรไฟล์สำเร็จ!", "success");
      setLoading(false);
      setEditing(false);
    }, 1500);
  };

  const onCancel = () => {
    setForm({
      firstName: "กิตติพงษ์",
      lastName: "ตัวอย่าง", 
      phone: "0812345678",
      email: user?.email || "test@test.com",
      address: "123 ถนนสุขุมวิท เขตวัฒนา กรุงเทพฯ 10110",
      emergencyContact: "0898765432",
      emergencyName: "คุณยาย สมใจ",
      relation: "ญาติ"
    });
    setEditing(false);
  };

  return (
    <div className="profile-page">
      <div className="page-header">
        <div className="header-content">
          <h1 className="page-title">👤 โปรไฟล์ส่วนตัว</h1>
          <p className="page-subtitle">จัดการข้อมูลส่วนตัวและข้อมูลติดต่อ</p>
        </div>
        <div className="header-actions">
          {!editing ? (
            <button 
              className="btn btn-primary"
              onClick={() => setEditing(true)}
            >
              ✏️ แก้ไขโปรไฟล์
            </button>
          ) : (
            <div className="edit-actions">
              <button 
                className="btn btn-outline"
                onClick={onCancel}
                disabled={loading}
              >
                ยกเลิก
              </button>
              <button 
                className={`btn btn-primary ${loading ? 'loading' : ''}`}
                onClick={onSave}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="btn-spinner"></div>
                    กำลังบันทึก...
                  </>
                ) : (
                  "💾 บันทึก"
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="profile-content">
        {/* Profile Overview */}
        <div className="profile-overview">
          <div className="profile-card">
            <div className="profile-header">
              <div className="profile-avatar">
                <div className="avatar-circle">
                  {form.firstName.charAt(0)}{form.lastName.charAt(0)}
                </div>
                {editing && (
                  <button className="avatar-upload" disabled>
                    📷
                  </button>
                )}
              </div>
              <div className="profile-identity">
                <h2 className="profile-name">{form.firstName} {form.lastName}</h2>
                <p className="profile-email">{form.email}</p>
                <div className="profile-badges">
                  <span className="badge verified">✅ ยืนยันอีเมลแล้ว</span>
                  <span className="badge active">🟢 ใช้งานอยู่</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={onSave} className="profile-form">
          {/* Personal Information */}
          <div className="profile-section">
            <div className="section-header">
              <h3 className="section-title">👨‍👩‍👧‍👦 ข้อมูลส่วนตัว</h3>
              <p className="section-description">ข้อมูลพื้นฐานของคุณ</p>
            </div>
            
            <div className="form-grid">
              <div className="form-field">
                <label className="form-label">ชื่อ *</label>
                {editing ? (
                  <input
                    type="text"
                    name="firstName"
                    value={form.firstName}
                    onChange={onChange}
                    className="form-input"
                    required
                    disabled={loading}
                  />
                ) : (
                  <div className="form-display">{form.firstName}</div>
                )}
              </div>

              <div className="form-field">
                <label className="form-label">นามสกุล *</label>
                {editing ? (
                  <input
                    type="text"
                    name="lastName"
                    value={form.lastName}
                    onChange={onChange}
                    className="form-input"
                    required
                    disabled={loading}
                  />
                ) : (
                  <div className="form-display">{form.lastName}</div>
                )}
              </div>

              <div className="form-field">
                <label className="form-label">อีเมล</label>
                <div className="form-display disabled">
                  {form.email}
                  <span className="field-note">ไม่สามารถแก้ไขได้</span>
                </div>
              </div>

              <div className="form-field">
                <label className="form-label">เบอร์โทรศัพท์ *</label>
                {editing ? (
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={onChange}
                    className="form-input"
                    placeholder="08xxxxxxxx"
                    required
                    disabled={loading}
                  />
                ) : (
                  <div className="form-display">{form.phone}</div>
                )}
              </div>

              <div className="form-field full-width">
                <label className="form-label">ที่อยู่</label>
                {editing ? (
                  <textarea
                    name="address"
                    value={form.address}
                    onChange={onChange}
                    className="form-input"
                    rows={3}
                    placeholder="ที่อยู่เต็ม รวมรหัสไปรษณีย์"
                    disabled={loading}
                  />
                ) : (
                  <div className="form-display">{form.address}</div>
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
    </div>
  );
}