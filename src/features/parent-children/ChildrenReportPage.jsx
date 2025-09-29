import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { childrenApi } from "../../api/childrenApi";

export default function ChildrenReportPage() {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [expanded, setExpanded] = useState({}); // { [childId]: true/false }
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    childrenApi.list().then(setRows).finally(() => setLoading(false));
  }, []);

  const toggle = (id) => setExpanded((m) => ({ ...m, [id]: !m[id] }));

  const goLeaveForm = (childId) => {
    navigate(`/parent/leave/request?childId=${encodeURIComponent(childId)}`);
  };
  const goAttendanceHistory = (childId) => {
    navigate(`/parent/attendance/history?childId=${encodeURIComponent(childId)}`);
  };
  const goLeaveHistory = (childId) => {
    navigate(`/parent/leave/history?childId=${encodeURIComponent(childId)}`);
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <div className="loading-text">กำลังโหลดข้อมูลบุตรหลาน...</div>
      </div>
    );
  }

  return (
    <div className="children-report-page">
      <div className="page-header">
        <div className="header-content">
          <h1 className="page-title">👨‍👩‍👧‍👦 รายงานบุตรหลาน</h1>
          <p className="page-subtitle">ดูข้อมูลและจัดการบุตรหลานทั้งหมด</p>
        </div>
        <div className="header-actions">
          <button 
            className="btn btn-primary"
            onClick={() => navigate('/parent/children/connect')}
          >
            + เพิ่มบุตรหลาน
          </button>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">👶</div>
          <h3 className="empty-title">ยังไม่มีข้อมูลบุตรหลาน</h3>
          <p className="empty-description">
            กดปุ่ม "เพิ่มบุตรหลาน" เพื่อเริ่มเชื่อมต่อบุตรหลานเข้าสู่ระบบ
          </p>
          <button 
            className="btn btn-primary"
            onClick={() => navigate('/parent/children/connect')}
          >
            เพิ่มบุตรหลานคนแรก
          </button>
        </div>
      ) : (
        <div className="children-report-grid">
          {rows.map((child) => (
            <div key={child.id} className="report-child-card">
              <div className="child-header">
                <div className="child-basic-info">
                  <div className="child-name">{child.name}</div>
                  <div className="child-grade">ชั้น {child.grade}</div>
                  <div className="child-id">รหัส: {child.id}</div>
                </div>
                <div className={`child-status-badge ${child.statusToday === 'เข้าเรียน' ? 'present' : 'absent'}`}>
                  {child.statusToday === 'เข้าเรียน' ? '✅' : '❌'} 
                  {child.statusToday || 'ไม่มีข้อมูล'}
                </div>
              </div>

              <div className="child-stats">
                <div className="stat-item">
                  <div className="stat-label">มาเรียนเดือนนี้</div>
                  <div className="stat-value">20/22 วัน</div>
                </div>
                <div className="stat-item">
                  <div className="stat-label">ลาป่วยเดือนนี้</div>
                  <div className="stat-value">1 วัน</div>
                </div>
                <div className="stat-item">
                  <div className="stat-label">ลาไปเที่ยวเดือนนี้</div>
                  <div className="stat-value">1 วัน</div>
                </div>
              </div>

              <div className="card-actions">
                <button
                  className="toggle-btn"
                  onClick={() => toggle(child.id)}
                  aria-expanded={!!expanded[child.id]}
                >
                  {expanded[child.id] ? 'ซ่อนเมนู' : 'แสดงเมนู'} 
                  <span className={`toggle-icon ${expanded[child.id] ? 'expanded' : ''}`}>▼</span>
                </button>
              </div>

              {expanded[child.id] && (
                <div className="expanded-actions">
                  <button 
                    className="action-btn primary"
                    onClick={() => goLeaveForm(child.id)}
                  >
                    📝 ส่งใบลา
                  </button>
                  <button 
                    className="action-btn secondary"
                    onClick={() => goAttendanceHistory(child.id)}
                  >
                    🕐 ประวัติเข้า-ออก
                  </button>
                  <button 
                    className="action-btn secondary"
                    onClick={() => goLeaveHistory(child.id)}
                  >
                    📋 ประวัติการลา
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}