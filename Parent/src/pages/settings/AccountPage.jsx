import { useState } from "react";
import { useAuthStore } from "../../store/authStore";
import { useToasts } from "../../app/providers/toastContext";

export default function AccountPage() {
  const { user } = useAuthStore();
  const { addToast } = useToasts();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChangePassword = () => {
    addToast("ระบบจะส่งลิงก์เปลี่ยนรหัสผ่านไปยังอีเมลของคุณ", "info");
  };

  const handleExportData = () => {
    setLoading(true);
    setTimeout(() => {
      addToast("ส่งออกข้อมูลสำเร็จ! กรุณาตรวจสอบอีเมล", "success");
      setLoading(false);
    }, 2000);
  };

  const handleDeleteAccount = () => {
    setLoading(true);
    setTimeout(() => {
      addToast("ลบบัญชีสำเร็จ", "success");
      setLoading(false);
      setShowDeleteModal(false);
    }, 1500);
  };

  const handleTransferAccount = () => {
    setLoading(true);
    setTimeout(() => {
      addToast("ส่งคำขอโอนสิทธิ์สำเร็จ", "success");
      setLoading(false);
      setShowTransferModal(false);
    }, 1500);
  };

  return (
    <div className="account-page">
      <div className="page-header">
        <div className="header-content">
          <h1 className="page-title">🔧 การจัดการบัญชี</h1>
          <p className="page-subtitle">จัดการข้อมูลบัญชีและการเชื่อมต่อบุตรหลาน</p>
        </div>
      </div>

      {/* Account Overview */}
      <div className="account-overview">
        <div className="account-card">
          <div className="account-header">
            <div className="account-avatar">
              {user?.email?.charAt(0).toUpperCase() || "U"}
            </div>
            <div className="account-info">
              <h2 className="account-name">{user?.name || "ไม่ระบุชื่อ"}</h2>
              <p className="account-email">{user?.email}</p>
              <div className="account-status">
                <span className="status-badge active">✅ บัญชีใช้งานได้</span>
              </div>
            </div>
          </div>
          <div className="account-stats">
            <div className="stat-item">
              <div className="stat-value">2</div>
              <div className="stat-label">บุตรหลานที่เชื่อมต่อ</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">30</div>
              <div className="stat-label">วันที่ใช้งาน</div>
            </div>
          </div>
        </div>
      </div>

      {/* Account Management Sections */}
      <div className="account-sections">
        {/* Security Section */}
        <div className="account-section">
          <div className="section-header">
            <h3 className="section-title">🔐 ความปลอดภัย</h3>
            <p className="section-description">จัดการการรักษาความปลอดภัยบัญชีของคุณ</p>
          </div>
          
          <div className="action-cards">
            <div className="action-card">
              <div className="action-content">
                <div className="action-icon">🔑</div>
                <div className="action-info">
                  <h4 className="action-title">เปลี่ยนรหัสผ่าน</h4>
                  <p className="action-description">อัพเดทรหัสผ่านเพื่อความปลอดภัย</p>
                </div>
              </div>
              <button 
                className="btn btn-outline"
                onClick={handleChangePassword}
              >
                เปลี่ยนรหัส
              </button>
            </div>
            
            <div className="action-card">
              <div className="action-content">
                <div className="action-icon">📱</div>
                <div className="action-info">
                  <h4 className="action-title">การยืนยันตัวตนแบบ 2 ขั้นตอน</h4>
                  <p className="action-description">เพิ่มความปลอดภัยด้วย OTP</p>
                </div>
              </div>
              <button className="btn btn-outline" disabled>
                เร็วๆ นี้
              </button>
            </div>
          </div>
        </div>

        {/* Data Management Section */}
        <div className="account-section">
          <div className="section-header">
            <h3 className="section-title">📊 จัดการข้อมูล</h3>
            <p className="section-description">ส่งออกหรือจัดการข้อมูลส่วนตัวของคุณ</p>
          </div>
          
          <div className="action-cards">
            <div className="action-card">
              <div className="action-content">
                <div className="action-icon">📥</div>
                <div className="action-info">
                  <h4 className="action-title">ส่งออกข้อมูล</h4>
                  <p className="action-description">ดาวน์โหลดข้อมูลบุตรหลานและประวัติการใช้งาน</p>
                </div>
              </div>
              <button 
                className={`btn btn-primary ${loading ? 'loading' : ''}`}
                onClick={handleExportData}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="btn-spinner"></div>
                    กำลังส่งออก...
                  </>
                ) : (
                  "ส่งออกข้อมูล"
                )}
              </button>
            </div>

            <div className="action-card">
              <div className="action-content">
                <div className="action-icon">🔄</div>
                <div className="action-info">
                  <h4 className="action-title">ซิงค์ข้อมูล</h4>
                  <p className="action-description">อัพเดทข้อมูลล่าสุดจากโรงเรียน</p>
                </div>
              </div>
              <button className="btn btn-outline">
                ซิงค์ตอนนี้
              </button>
            </div>
          </div>
        </div>

        {/* Account Transfer Section */}
        <div className="account-section warning">
          <div className="section-header">
            <h3 className="section-title">↔️ โอนสิทธิ์บัญชี</h3>
            <p className="section-description">โอนสิทธิ์เชื่อมต่อบุตรหลานไปยังบัญชีอื่น</p>
          </div>
          
          <div className="action-cards">
            <div className="action-card warning">
              <div className="action-content">
                <div className="action-icon">👥</div>
                <div className="action-info">
                  <h4 className="action-title">โอนสิทธิ์ให้ผู้ปกครองคนอื่น</h4>
                  <p className="action-description">โอนสิทธิ์การดูแลบุตรหลานไปยังอีเมลอื่น</p>
                </div>
              </div>
              <button 
                className="btn btn-warning"
                onClick={() => setShowTransferModal(true)}
              >
                โอนสิทธิ์
              </button>
            </div>
          </div>

          <div className="warning-notice">
            <div className="notice-icon">⚠️</div>
            <div className="notice-content">
              <h5 className="notice-title">ข้อควรระวัง</h5>
              <p className="notice-text">
                การโอนสิทธิ์จะส่งผลให้คุณไม่สามารถเข้าถึงข้อมูลบุตรหลานได้อีก 
                และผู้รับสิทธิ์จะมีสิทธิ์เต็มในการจัดการข้อมูล
              </p>
            </div>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="account-section danger">
          <div className="section-header">
            <h3 className="section-title">⚠️ โซนอันตราย</h3>
            <p className="section-description">การดำเนินการเหล่านี้ไม่สามารถย้อนกลับได้</p>
          </div>
          
          <div className="action-cards">
            <div className="action-card danger">
              <div className="action-content">
                <div className="action-icon">🗑️</div>
                <div className="action-info">
                  <h4 className="action-title">ลบบัญชีถาวร</h4>
                  <p className="action-description">ลบบัญชีและข้อมูลทั้งหมดอย่างถาวร</p>
                </div>
              </div>
              <button 
                className="btn btn-danger"
                onClick={() => setShowDeleteModal(true)}
              >
                ลบบัญชี
              </button>
            </div>
          </div>

          <div className="danger-notice">
            <div className="notice-icon">🚨</div>
            <div className="notice-content">
              <h5 className="notice-title">คำเตือน</h5>
              <p className="notice-text">
                การลบบัญชีจะเป็นการลบข้อมูลทั้งหมดอย่างถาวร 
                รวมถึงประวัติการเข้า-ออก คำร้องลา และข้อมูลบุตรหลานทั้งหมด
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Account Modal */}
      {showDeleteModal && (
        <div className="modal-overlay" onClick={() => setShowDeleteModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">🗑️ ยืนยันการลบบัญชี</h3>
            </div>
            <div className="modal-body">
              <p className="modal-warning">
                คุณแน่ใจหรือไม่ที่จะลบบัญชีนี้? การดำเนินการนี้ไม่สามารถย้อนกลับได้
              </p>
              <div className="modal-consequences">
                <h5>ข้อมูลที่จะถูกลบ:</h5>
                <ul>
                  <li>ข้อมูลบุตรหลานทั้งหมด</li>
                  <li>ประวัติการเข้า-ออกโรงเรียน</li>
                  <li>คำร้องลาและประวัติการลา</li>
                  <li>การแจ้งเตือนและการตั้งค่า</li>
                </ul>
              </div>
            </div>
            <div className="modal-actions">
              <button 
                className="btn btn-outline"
                onClick={() => setShowDeleteModal(false)}
                disabled={loading}
              >
                ยกเลิก
              </button>
              <button 
                className={`btn btn-danger ${loading ? 'loading' : ''}`}
                onClick={handleDeleteAccount}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="btn-spinner"></div>
                    กำลังลบ...
                  </>
                ) : (
                  "ลบบัญชีถาวร"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Transfer Account Modal */}
      {showTransferModal && (
        <div className="modal-overlay" onClick={() => setShowTransferModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">👥 โอนสิทธิ์บัญชี</h3>
            </div>
            <div className="modal-body">
              <p className="modal-description">
                กรอกอีเมลของผู้ที่คุณต้องการโอนสิทธิ์การดูแลบุตรหลาน
              </p>
              <div className="form-field">
                <label className="form-label">อีเมลผู้รับสิทธิ์ *</label>
                <input
                  type="email"
                  className="form-input"
                  placeholder="example@email.com"
                />
              </div>
              <div className="modal-consequences">
                <h5>ผลของการโอนสิทธิ์:</h5>
                <ul>
                  <li>คุณจะไม่สามารถเข้าถึงข้อมูลบุตรหลานได้</li>
                  <li>ผู้รับสิทธิ์จะสามารถเข้าถึงข้อมูลทั้งหมด</li>
                  <li>คำร้องลาและการแจ้งเตือนจะส่งไปยังผู้รับสิทธิ์</li>
                </ul>
              </div>
            </div>
            <div className="modal-actions">
              <button 
                className="btn btn-outline"
                onClick={() => setShowTransferModal(false)}
                disabled={loading}
              >
                ยกเลิก
              </button>
              <button 
                className={`btn btn-warning ${loading ? 'loading' : ''}`}
                onClick={handleTransferAccount}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="btn-spinner"></div>
                    กำลังส่งคำขอ...
                  </>
                ) : (
                  "ส่งคำขอโอนสิทธิ์"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}