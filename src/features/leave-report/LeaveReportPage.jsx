// src/features/leave-report/LeaveReportPage.jsx
import React, { useState, useEffect } from 'react';
import http from '../../api/http';

export default function LeaveReportPage() {
  const [clock, setClock] = useState(() => new Date());
  const [loading, setLoading] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState('thisMonth');
  const [generateLoading, setGenerateLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);

  // Clock update
  useEffect(() => {
    const t = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const [leaveData, setLeaveData] = useState({
    totalLeave: 0,
    businessLeave: 0,
    sickLeave: 0,
    pendingRequests: 0
  });

  // Load leave request data from API
  useEffect(() => {
    const loadLeaveData = async () => {
      try {
        const response = await http.get('/leave-requests');
        if (response && response.data) {
          const requests = response.data.items || [];

          // Calculate statistics
          const stats = requests.reduce((acc, request) => {
            acc.totalLeave++;

            // Count by type
            if (request.type === 'business') {
              acc.businessLeave++;
            } else if (request.type === 'sick') {
              acc.sickLeave++;
            }

            // Count pending requests
            if (request.status === 'pending') {
              acc.pendingRequests++;
            }

            return acc;
          }, {
            totalLeave: 0,
            businessLeave: 0,
            sickLeave: 0,
            pendingRequests: 0
          });

          setLeaveData(stats);
        }
      } catch (error) {
        console.error('Error loading leave requests:', error);
        // Keep default empty data if API fails
      }
    };

    loadLeaveData();
  }, []);

  const periodOptions = [
    { value: 'thisMonth', label: 'เดือนนี้' },
    { value: 'lastMonth', label: 'เดือนที่แล้ว' },
    { value: 'thisYear', label: 'ปีนี้' },
    { value: 'custom', label: 'กำหนดเอง' }
  ];

  // Function to generate report
  const handleGenerateReport = async () => {
    setGenerateLoading(true);
    try {
      // Fetch latest data from API
      const response = await http.get('/leave-requests');
      let totalRecords = 0;

      if (response && response.data && response.data.items) {
        totalRecords = response.data.items.length;
      }

      // Show success message with real data
      alert(`สร้างรายงานการลาสำเร็จ!\nช่วงเวลา: ${periodOptions.find(p => p.value === selectedPeriod)?.label}\nจำนวนรายการ: ${totalRecords} รายการ\nข้อมูลอัปเดตแล้ว!`);

      // Refresh the statistics
      const requests = response.data.items || [];
      const stats = requests.reduce((acc, request) => {
        acc.totalLeave++;
        if (request.type === 'business') acc.businessLeave++;
        else if (request.type === 'sick') acc.sickLeave++;
        if (request.status === 'pending') acc.pendingRequests++;
        return acc;
      }, { totalLeave: 0, businessLeave: 0, sickLeave: 0, pendingRequests: 0 });

      setLeaveData(stats);

    } catch (error) {
      alert('เกิดข้อผิดพลาดในการสร้างรายงาน: ' + (error.message || 'ไม่ทราบสาเหตุ'));
    } finally {
      setGenerateLoading(false);
    }
  };

  // Function to export data
  const handleExportData = async () => {
    setExportLoading(true);
    try {
      // Fetch fresh data from API
      const response = await http.get('/leave-requests');
      let csvContent = 'รหัสนักเรียน,ชื่อ-นามสกุล,ประเภทการลา,วันที่เริ่ม,วันที่สิ้นสุด,สถานะ\n';

      if (response && response.data && response.data.items && response.data.items.length > 0) {
        // Add real data rows
        response.data.items.forEach(request => {
          const row = [
            request.student_id || '',
            request.student_name || '',
            request.type === 'business' ? 'ลากิจ' : request.type === 'sick' ? 'ลาป่วย' : request.type || '',
            request.start_date || '',
            request.end_date || '',
            request.status === 'pending' ? 'รออนุมัติ' :
              request.status === 'approved' ? 'อนุมัติ' :
              request.status === 'rejected' ? 'ปฏิเสธ' : request.status || ''
          ].join(',');
          csvContent += row + '\n';
        });
      } else {
        csvContent += '# ไม่มีข้อมูลการลาในระบบ\n';
      }

      // Create and download file
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `รายงานการลา_${selectedPeriod}_${new Date().toISOString().slice(0,10)}.csv`;
      link.click();

      alert('ส่งออกข้อมูลสำเร็จ!');
    } catch (error) {
      alert('เกิดข้อผิดพลาดในการส่งออกข้อมูล');
    } finally {
      setExportLoading(false);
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

        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h1 style={{
                margin: '0 0 8px 0',
                color: 'white',
                fontSize: '28px',
                fontWeight: '700'
              }}>
                📊 รายงานการลา
              </h1>
              <p style={{
                margin: 0,
                color: 'rgba(255, 255, 255, 0.9)',
                fontSize: '16px'
              }}>
                ตรวจสอบและวิเคราะห์ข้อมูลการลาของนักเรียน
              </p>
            </div>
            <div style={{
              padding: '12px 16px',
              borderRadius: '12px',
              background: 'rgba(255, 255, 255, 0.15)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              color: 'white',
              fontSize: '14px',
              fontWeight: '600'
            }}>
              {thaiDateTimeFull(clock)}
            </div>
          </div>
        </div>
      </div>

      {/* Controls Section */}
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '24px',
        marginBottom: '24px',
        boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
        border: '1px solid rgba(30, 64, 175, 0.1)'
      }}>
        <h3 style={{
          margin: '0 0 20px 0',
          color: '#1f2937',
          fontSize: '18px',
          fontWeight: '700'
        }}>
          🔍 ตัวกรองข้อมูล
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
          <div>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontSize: '14px',
              fontWeight: '600',
              color: '#374151'
            }}>📅 ช่วงเวลา</label>
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              style={{
                width: '100%',
                borderRadius: '12px',
                border: '2px solid rgba(30, 64, 175, 0.1)',
                padding: '12px 16px',
                fontSize: '14px',
                background: 'white',
                color: '#374151'
              }}
            >
              {periodOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontSize: '14px',
              fontWeight: '600',
              color: '#374151'
            }}>🏫 ห้องเรียน</label>
            <select style={{
              width: '100%',
              borderRadius: '12px',
              border: '2px solid rgba(30, 64, 175, 0.1)',
              padding: '12px 16px',
              fontSize: '14px',
              background: 'white',
              color: '#374151'
            }}>
              <option value="">ทุกห้องเรียน</option>
              <option value="6/1">ประถม 6/1</option>
              <option value="6/2">ประถม 6/2</option>
              <option value="6/3">ประถม 6/3</option>
            </select>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <StatCard
          title="รวมการลาทั้งหมด"
          value={leaveData.totalLeave}
          color="#1e40af"
          icon="📊"
        />
        <StatCard
          title="ลากิจ"
          value={leaveData.businessLeave}
          color="#7c3aed"
          icon="💼"
        />
        <StatCard
          title="ลาป่วย"
          value={leaveData.sickLeave}
          color="#dc2626"
          icon="🏥"
        />
        <StatCard
          title="รออนุมัติ"
          value={leaveData.pendingRequests}
          color="#f59e0b"
          icon="⏳"
        />
      </div>

      {/* Main Content */}
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '24px',
        boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
        border: '1px solid rgba(30, 64, 175, 0.1)'
      }}>
        <h3 style={{
          marginTop: 0,
          marginBottom: 20,
          color: '#1f2937',
          fontSize: '18px',
          fontWeight: '700'
        }}>
          📈 รายงานสรุป
        </h3>

        {loading ? (
          <div style={{
            padding: '40px',
            textAlign: 'center',
            color: '#6b7280',
            fontSize: '16px'
          }}>
            <div style={{ fontSize: '32px', marginBottom: '12px' }}>⏳</div>
            กำลังโหลดข้อมูล…
          </div>
        ) : (
          <div style={{
            background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
            borderRadius: '16px',
            padding: '20px',
            border: '1px solid rgba(148, 163, 184, 0.2)'
          }}>
            <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>📋</div>
              <h4 style={{ margin: '0 0 8px 0', fontSize: '18px', color: '#374151' }}>ระบบรายงานการลา</h4>
              <p style={{ margin: 0, fontSize: '14px' }}>หน้านี้จะแสดงรายงานการลาของนักเรียนเมื่อมีการเชื่อมต่อกับฐานข้อมูล</p>

              <div style={{ marginTop: '24px', display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <button
                  onClick={handleGenerateReport}
                  disabled={generateLoading}
                  style={{
                    padding: '12px 24px',
                    border: 'none',
                    borderRadius: '12px',
                    background: generateLoading
                      ? 'linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)'
                      : 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)',
                    color: 'white',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: generateLoading ? 'not-allowed' : 'pointer',
                    transition: 'all 0.2s ease',
                    boxShadow: '0 4px 12px rgba(30, 64, 175, 0.2)',
                    opacity: generateLoading ? 0.7 : 1
                  }}
                  onMouseEnter={(e) => {
                    if (!generateLoading) {
                      e.target.style.transform = 'translateY(-2px)';
                      e.target.style.boxShadow = '0 6px 20px rgba(30, 64, 175, 0.3)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!generateLoading) {
                      e.target.style.transform = 'translateY(0)';
                      e.target.style.boxShadow = '0 4px 12px rgba(30, 64, 175, 0.2)';
                    }
                  }}
                >
                  {generateLoading ? '⏳ กำลังสร้าง...' : '📊 สร้างรายงาน'}
                </button>
                <button
                  onClick={handleExportData}
                  disabled={exportLoading}
                  style={{
                    padding: '12px 24px',
                    border: exportLoading
                      ? '2px solid rgba(156, 163, 175, 0.5)'
                      : '2px solid rgba(30, 64, 175, 0.2)',
                    borderRadius: '12px',
                    background: exportLoading ? '#f3f4f6' : 'white',
                    color: exportLoading ? '#9ca3af' : '#1e40af',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: exportLoading ? 'not-allowed' : 'pointer',
                    transition: 'all 0.2s ease',
                    opacity: exportLoading ? 0.7 : 1
                  }}
                  onMouseEnter={(e) => {
                    if (!exportLoading) {
                      e.target.style.transform = 'translateY(-2px)';
                      e.target.style.background = 'rgba(30, 64, 175, 0.05)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!exportLoading) {
                      e.target.style.transform = 'translateY(0)';
                      e.target.style.background = 'white';
                    }
                  }}
                >
                  {exportLoading ? '⏳ กำลังส่งออก...' : '📤 ส่งออกข้อมูล'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* Helper Functions */
function thaiDateTimeFull(d) {
  if (!d) return '—';
  const days = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
  const months = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
  const dow = days[d.getDay()];
  const dd = d.getDate();
  const mm = months[d.getMonth()];
  const yyyy = d.getFullYear() + 543;
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `วัน${dow} ที่ ${dd} ${mm} ${yyyy} • ${hh}:${min}:${ss}`;
}

function StatCard({ title, value, color = '#1e40af', icon = '📊' }) {
  return (
    <div
      style={{
        background: 'white',
        border: '1px solid rgba(30, 64, 175, 0.1)',
        borderRadius: '20px',
        padding: '20px',
        boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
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
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        marginBottom: '8px'
      }}>
        <span style={{ fontSize: '20px' }}>{icon}</span>
        <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: '500' }}>
          {title}
        </div>
      </div>
      <div style={{ fontSize: '28px', fontWeight: '800', color }}>
        {value}
      </div>
    </div>
  );
}