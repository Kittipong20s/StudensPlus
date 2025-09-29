import React, { useEffect, useState } from 'react';
import Page from '../../components/ui/Page.jsx';
import Card from '../../components/ui/Card.jsx';
import { Input, Label } from '../../components/ui/Controls.jsx';
import { listAnnouncements } from './announceApi.js';

export default function AnnouncementsPage(){
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(()=>{
    (async()=>{
      setLoading(true);
      try{ 
        console.log('🔍 Announcements: Calling listAnnouncements with q:', q);
        const response = await listAnnouncements({ q });
        console.log('📢 Announcements: API Response:', response);
        // ตรวจสอบ response structure และแปลงให้เป็น array
        const result = Array.isArray(response) ? response :
                      (response?.data && Array.isArray(response.data)) ? response.data :
                      (response?.announcements && Array.isArray(response.announcements)) ? response.announcements : [];
        console.log('📢 Announcements: Processed data:', result);
        setRows(result);
      } catch(error) {
        console.error('❌ Announcements: Error loading announcements:', error);
        setRows([]); // ตั้งค่า empty array เมื่อเกิด error
      } finally{ 
        setLoading(false); 
      }
    })();
  },[q]);

  const filtered = Array.isArray(rows) ? 
    rows.filter(a => (a.title + ' ' + a.body).toLowerCase().includes(q.trim().toLowerCase())) : 
    [];

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 25%, #ecfdf5 75%, #d1fae5 100%)',
      padding: '24px',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      {/* Enhanced Header Section - Teacher Theme */}
      <div style={{
        background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 25%, #059669 75%, #047857 100%)',
        borderRadius: '24px',
        padding: '40px',
        marginBottom: '32px',
        boxShadow: '0 20px 40px rgba(5, 150, 105, 0.2), 0 8px 16px rgba(0, 0, 0, 0.1)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Enhanced Glassmorphism decorative elements */}
        <div style={{
          position: 'absolute',
          top: '-60px',
          right: '-60px',
          width: '200px',
          height: '200px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0.05) 70%)',
          backdropFilter: 'blur(15px)',
          animation: 'float 6s ease-in-out infinite'
        }} />
        <div style={{
          position: 'absolute',
          bottom: '-40px',
          left: '-40px',
          width: '140px',
          height: '140px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.03) 70%)',
          backdropFilter: 'blur(12px)',
          animation: 'float 8s ease-in-out infinite reverse'
        }} />
        <div style={{
          position: 'absolute',
          top: '20%',
          left: '10%',
          width: '80px',
          height: '80px',
          borderRadius: '50%',
          background: 'rgba(255, 255, 255, 0.08)',
          backdropFilter: 'blur(8px)',
          animation: 'float 10s ease-in-out infinite'
        }} />

        <div style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>📢</div>
          <h1 style={{
            margin: '0 0 12px 0',
            color: 'white',
            fontSize: '32px',
            fontWeight: '800',
            textShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
            letterSpacing: '-0.02em'
          }}>
            ประกาศข่าวสาร
          </h1>
          <p style={{
            margin: 0,
            color: 'rgba(255, 255, 255, 0.95)',
            fontSize: '18px',
            fontWeight: '500',
            textShadow: '0 1px 2px rgba(0, 0, 0, 0.1)'
          }}>
            ดูข้อมูลประกาศและข่าวสารจากโรงเรียน
          </p>
        </div>
      </div>

      <style>
        {`
          @keyframes float {
            0%, 100% { transform: translateY(0px) rotate(0deg); }
            50% { transform: translateY(-20px) rotate(5deg); }
          }
        `}
      </style>

      {/* Enhanced Search Section - Teacher Theme */}
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '24px',
        marginBottom: '24px',
        boxShadow: '0 10px 30px rgba(14, 165, 233, 0.12), 0 4px 6px rgba(0, 0, 0, 0.05)',
        border: '1px solid rgba(14, 165, 233, 0.15)'
      }}>
        <h3 style={{
          marginTop: 0,
          marginBottom: 16,
          color: '#1f2937',
          fontSize: '18px',
          fontWeight: '700'
        }}>
          🔍 ค้นหาประกาศ
        </h3>

        <Input
          id="announcement-search"
          name="announcement-search"
          placeholder="ค้นหาประกาศ..."
          value={q}
          onChange={e=>setQ(e.target.value)}
          autoComplete="off"
          style={{
            width: '100%',
            borderRadius: '12px',
            border: '2px solid rgba(14, 165, 233, 0.15)',
            padding: '12px 16px',
            fontSize: '14px'
          }}
        />
      </div>

      {/* Content Section */}
      <div style={{ display: 'grid', gap: '20px' }}>
        {loading ? (
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '40px',
            boxShadow: '0 10px 30px rgba(14, 165, 233, 0.12), 0 4px 6px rgba(0, 0, 0, 0.05)',
            border: '1px solid rgba(14, 165, 233, 0.15)',
            textAlign: 'center',
            color: '#6b7280',
            fontSize: '16px'
          }}>
            <div style={{ fontSize: '32px', marginBottom: '12px' }}>⏳</div>
            กำลังโหลดประกาศ…
          </div>
        ) : filtered.length === 0 ? (
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '40px',
            boxShadow: '0 10px 30px rgba(14, 165, 233, 0.12), 0 4px 6px rgba(0, 0, 0, 0.05)',
            border: '1px solid rgba(14, 165, 233, 0.15)',
            textAlign: 'center',
            color: '#6b7280',
            fontSize: '16px'
          }}>
            <div style={{ fontSize: '32px', marginBottom: '12px' }}>📭</div>
            {!Array.isArray(rows) ? 'เกิดข้อผิดพลาดในการโหลดประกาศ' :
             q.trim() ? `ไม่พบประกาศที่ตรงกับ "${q.trim()}"` :
             'ยังไม่มีประกาศ'}
          </div>
        ) : (
          filtered.map((a, index) => (
            <div
              key={a.id}
              style={{
                background: 'white',
                borderRadius: '20px',
                padding: '24px',
                boxShadow: '0 10px 30px rgba(14, 165, 233, 0.12), 0 4px 6px rgba(0, 0, 0, 0.05)',
                border: '1px solid rgba(14, 165, 233, 0.15)',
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
                  background: index < 3 ? '#ef4444' : '#1e40af'
                }} />
                <span style={{
                  fontSize: '12px',
                  fontWeight: '500',
                  color: index < 3 ? '#ef4444' : '#059669'
                }}>
                  {index < 3 ? 'ประกาศสำคัญ' : 'ประกาศทั่วไป'}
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
                {a.title || 'ไม่มีหัวข้อ'}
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
                {a.created_at ? new Date(a.created_at).toLocaleDateString('th-TH', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                }) : 'ไม่ทราบวันที่'}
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
                {a.body || '—'}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}