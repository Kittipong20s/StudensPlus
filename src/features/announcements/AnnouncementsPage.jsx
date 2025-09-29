// src/features/announcements/AnnouncementsPage.jsx
import React, { useEffect, useState } from 'react';
import http from '../../api/http';

export default function AnnouncementsPage() {
  const [loading, setLoading] = useState(true);
  const [announcements, setAnnouncements] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [addingAnnouncement, setAddingAnnouncement] = useState(false);

  // Load announcements from API
  const loadAnnouncements = async () => {
    try {
      setLoading(true);
      const response = await http.get('/announcements');
      if (response && response.data) {
        setAnnouncements(response.data.items || []);
      }
    } catch (error) {
      console.error('Error loading announcements:', error);
      setAnnouncements([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnnouncements();
  }, []);

  // Handle add announcement
  const handleAddAnnouncement = async (formData) => {
    try {
      setAddingAnnouncement(true);
      const response = await http.post('/announcements', {
        title: formData.title,
        content: formData.content,
        target_role: formData.target_role || 'all',
        priority: formData.priority || 'normal'
      });

      if (response) {
        // Refresh announcements list
        await loadAnnouncements();
        setShowAddModal(false);
        alert('สร้างประกาศสำเร็จ!');
      }
    } catch (error) {
      console.error('Error creating announcement:', error);
      alert('เกิดข้อผิดพลาดในการสร้างประกาศ: ' + (error.message || 'ไม่ทราบสาเหตุ'));
    } finally {
      setAddingAnnouncement(false);
    }
  };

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
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>📢</div>
          <h1 style={{
            margin: '0 0 8px 0',
            color: 'white',
            fontSize: '28px',
            fontWeight: '700'
          }}>
            จัดการประกาศ
          </h1>
          <p style={{
            margin: 0,
            color: 'rgba(255, 255, 255, 0.9)',
            fontSize: '16px'
          }}>
            จัดการและดูประกาศข่าวสารของโรงเรียน
          </p>
        </div>
      </div>

      {/* Content Section */}
      <div style={{ display: 'grid', gap: '20px' }}>
        {loading ? (
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '40px',
            boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
            border: '1px solid rgba(30, 64, 175, 0.1)',
            textAlign: 'center',
            color: '#6b7280',
            fontSize: '16px'
          }}>
            <div style={{ fontSize: '32px', marginBottom: '12px' }}>⏳</div>
            กำลังโหลดประกาศ…
          </div>
        ) : announcements.length === 0 ? (
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '40px',
            boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
            border: '1px solid rgba(30, 64, 175, 0.1)',
            textAlign: 'center',
            color: '#6b7280',
            fontSize: '16px'
          }}>
            <div style={{ fontSize: '32px', marginBottom: '12px' }}>📭</div>
            ยังไม่มีประกาศ
          </div>
        ) : (
          announcements.map((announcement, index) => (
            <div
              key={announcement.id}
              style={{
                background: 'white',
                borderRadius: '20px',
                padding: '24px',
                boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
                border: '1px solid rgba(30, 64, 175, 0.1)',
                transition: 'all 0.2s ease',
                cursor: 'pointer'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 12px 35px rgba(0, 0, 0, 0.12)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.08)';
              }}
            >
              {/* Priority indicator */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '16px'
              }}>
                <div style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: announcement.priority === 'urgent' ? '#ef4444' :
                            announcement.priority === 'high' ? '#f59e0b' :
                            announcement.priority === 'normal' ? '#1e40af' : '#6b7280'
                }} />
                <span style={{
                  fontSize: '12px',
                  fontWeight: '500',
                  color: announcement.priority === 'urgent' ? '#ef4444' :
                        announcement.priority === 'high' ? '#f59e0b' :
                        announcement.priority === 'normal' ? '#059669' : '#6b7280'
                }}>
                  {announcement.priority === 'urgent' ? 'ด่วนมาก' :
                   announcement.priority === 'high' ? 'สำคัญ' :
                   announcement.priority === 'normal' ? 'ประกาศทั่วไป' : 'ต่ำ'}
                </span>
              </div>

              {/* Title */}
              <h4 style={{
                margin: '0 0 12px 0',
                fontSize: '20px',
                fontWeight: '700',
                color: '#1f2937',
                lineHeight: '1.3'
              }}>
                {announcement.title}
              </h4>

              {/* Date */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                color: '#6b7280',
                fontSize: '13px',
                marginBottom: '16px'
              }}>
                <span style={{ fontSize: '14px' }}>📅</span>
                {announcement.created_at && new Date(announcement.created_at).toLocaleDateString('th-TH', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </div>

              {/* Content */}
              <div style={{
                color: '#374151',
                fontSize: '15px',
                lineHeight: '1.6',
                background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
                borderRadius: '12px',
                padding: '16px',
                border: '1px solid rgba(148, 163, 184, 0.2)'
              }}>
                {announcement.content || announcement.body || 'ไม่มีเนื้อหา'}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Announcement Button */}
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '24px',
        marginTop: '24px',
        boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
        border: '1px solid rgba(30, 64, 175, 0.1)',
        display: 'flex',
        justifyContent: 'center'
      }}>
        <button
          onClick={() => setShowAddModal(true)}
          style={{
            background: 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)',
            color: 'white',
            border: 'none',
            borderRadius: '12px',
            padding: '16px 32px',
            fontSize: '16px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            boxShadow: '0 4px 15px rgba(30, 64, 175, 0.2)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
          onMouseEnter={(e) => {
            e.target.style.transform = 'translateY(-2px)';
            e.target.style.boxShadow = '0 8px 25px rgba(30, 64, 175, 0.3)';
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = 'translateY(0)';
            e.target.style.boxShadow = '0 4px 15px rgba(30, 64, 175, 0.2)';
          }}
        >
          ➕ เพิ่มประกาศใหม่
        </button>
      </div>

      {/* Add Announcement Modal */}
      {showAddModal && (
        <AddAnnouncementModal
          onClose={() => setShowAddModal(false)}
          onAdd={handleAddAnnouncement}
          loading={addingAnnouncement}
        />
      )}
    </div>
  );
}

// Add Announcement Modal Component
function AddAnnouncementModal({ onClose, onAdd, loading }) {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    target_role: 'all',
    priority: 'normal'
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.content.trim()) {
      alert('กรุณากรอกหัวข้อและเนื้อหาประกาศ');
      return;
    }
    onAdd(formData);
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    }}>
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '32px',
        maxWidth: '600px',
        width: '90%',
        maxHeight: '80vh',
        overflow: 'auto',
        boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '24px'
        }}>
          <h2 style={{
            margin: 0,
            fontSize: '24px',
            fontWeight: '700',
            color: '#1f2937'
          }}>
            ➕ เพิ่มประกาศใหม่
          </h2>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '24px',
              cursor: 'pointer',
              color: '#6b7280'
            }}
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Title */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontSize: '14px',
              fontWeight: '600',
              color: '#374151'
            }}>
              หัวข้อประกาศ *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="กรอกหัวข้อประกาศ"
              style={{
                width: '100%',
                padding: '12px 16px',
                border: '2px solid rgba(30, 64, 175, 0.1)',
                borderRadius: '8px',
                fontSize: '14px',
                outline: 'none',
                transition: 'border-color 0.2s'
              }}
              onFocus={(e) => e.target.style.borderColor = '#1e40af'}
              onBlur={(e) => e.target.style.borderColor = 'rgba(30, 64, 175, 0.1)'}
            />
          </div>

          {/* Priority */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontSize: '14px',
              fontWeight: '600',
              color: '#374151'
            }}>
              ระดับความสำคัญ
            </label>
            <select
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
              style={{
                width: '100%',
                padding: '12px 16px',
                border: '2px solid rgba(30, 64, 175, 0.1)',
                borderRadius: '8px',
                fontSize: '14px',
                outline: 'none'
              }}
            >
              <option value="low">ต่ำ</option>
              <option value="normal">ปกติ</option>
              <option value="high">สำคัญ</option>
              <option value="urgent">ด่วนมาก</option>
            </select>
          </div>

          {/* Target Role */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontSize: '14px',
              fontWeight: '600',
              color: '#374151'
            }}>
              กลุ่มเป้าหมาย
            </label>
            <select
              value={formData.target_role}
              onChange={(e) => setFormData({ ...formData, target_role: e.target.value })}
              style={{
                width: '100%',
                padding: '12px 16px',
                border: '2px solid rgba(30, 64, 175, 0.1)',
                borderRadius: '8px',
                fontSize: '14px',
                outline: 'none'
              }}
            >
              <option value="all">ทุกคน</option>
              <option value="admin">ผู้ดูแลระบบ</option>
              <option value="teacher">ครู</option>
              <option value="parent">ผู้ปกครอง</option>
            </select>
          </div>

          {/* Content */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontSize: '14px',
              fontWeight: '600',
              color: '#374151'
            }}>
              เนื้อหาประกาศ *
            </label>
            <textarea
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              placeholder="กรอกเนื้อหาประกาศ"
              rows={6}
              style={{
                width: '100%',
                padding: '12px 16px',
                border: '2px solid rgba(30, 64, 175, 0.1)',
                borderRadius: '8px',
                fontSize: '14px',
                outline: 'none',
                transition: 'border-color 0.2s',
                resize: 'vertical'
              }}
              onFocus={(e) => e.target.style.borderColor = '#1e40af'}
              onBlur={(e) => e.target.style.borderColor = 'rgba(30, 64, 175, 0.1)'}
            />
          </div>

          {/* Buttons */}
          <div style={{
            display: 'flex',
            gap: '12px',
            justifyContent: 'flex-end'
          }}>
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              style={{
                padding: '12px 24px',
                border: '2px solid rgba(30, 64, 175, 0.2)',
                borderRadius: '8px',
                background: 'white',
                color: '#1e40af',
                fontSize: '14px',
                fontWeight: '600',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.5 : 1
              }}
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={loading}
              style={{
                padding: '12px 24px',
                border: 'none',
                borderRadius: '8px',
                background: loading ? '#d1d5db' : 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)',
                color: 'white',
                fontSize: '14px',
                fontWeight: '600',
                cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              {loading ? '⏳ กำลังสร้าง...' : '✅ สร้างประกาศ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}