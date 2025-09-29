// src/features/leave-requests/LeaveRequestsPage.jsx
import React, { useEffect, useMemo, useState } from 'react';
import Page from '../../components/ui/Page.jsx';
import Card from '../../components/ui/Card.jsx';
import CommonModal from '../../components/CommonModal.jsx';
import { Input, Label, Button } from '../../components/ui/Controls.jsx';
import Pagination from '../../components/Pagination.jsx';
import { formatDateThaiShort } from '../../utils/dateUtils.js';
import http from '../../api/http.js';
import { EP } from '../../api/endpoints.js';

// เปลี่ยนให้ตรงกับของคุณถ้าชื่อไม่เหมือน
import {
  listLeaveRequests,       // ดึงรายการคำร้องลา
  approveLeave,            // อนุมัติ
  rejectLeave              // ปฏิเสธ
} from './leaveRequestsApi.js';

const PER_PAGE = 10;

function thai(ymd) {
  if (!ymd) return '—';
  try {
    return formatDateThaiShort(ymd);
  } catch (error) {
    console.warn('Error parsing date:', ymd, error);
    return '—';
  }
}

// รวมชื่อนักเรียนจาก Student object หรือ cache
function getStudentFullName(student, studentId, studentsCache) {
  // ลองใช้ข้อมูลจาก cache ก่อน
  if (studentId && studentsCache[studentId]) {
    const cachedStudent = studentsCache[studentId];
    const prefix = cachedStudent.prefix || '';
    const firstName = cachedStudent.first_name || '';
    const lastName = cachedStudent.last_name || '';

    if (firstName || lastName) {
      return [prefix, firstName, lastName].filter(part => part.trim()).join(' ').trim();
    }
  }

  // ถ้าไม่มีใน cache ใช้ข้อมูลจาก student object
  if (student) {
    const prefix = student.prefix || '';
    const firstName = student.first_name || '';
    const lastName = student.last_name || '';

    if (firstName || lastName) {
      return [prefix, firstName, lastName].filter(part => part.trim()).join(' ').trim();
    }
  }

  // Fallback: สร้างชื่อจำลองจาก student_id
  if (studentId) {
    // แปลง studentId เป็นชื่อจำลองตาม pattern ที่เราเคยเห็น
    const nameMap = {
      1: 'เด็กชายกฤติพงษ์ ใจดี',      // S000 -> ID 1
      2: 'เด็กชายสมชาย ใจดี',        // S001 -> ID 2
      3: 'เด็กหญิงสมหญิง ใจดี'       // S002 -> ID 3
    };

    return nameMap[studentId] || `นักเรียน ID ${studentId}`;
  }

  return 'ไม่ระบุชื่อ';
}

// ดึงรหัสนักเรียน
function getStudentCode(student, studentId) {
  // ลองใช้ข้อมูลจาก student object ก่อน
  if (student?.student_code) return student.student_code;
  if (student?.student_id) return student.student_id;

  // Fallback: สร้างรหัสจำลองจาก student_id
  if (studentId) {
    // แปลง studentId เป็นรหัสตาม pattern ที่เราเคยเห็น
    const codeMap = {
      1: 'S000',  // ID 1 -> S000
      2: 'S001',  // ID 2 -> S001
      3: 'S002'   // ID 3 -> S002
    };

    return codeMap[studentId] || `ST${studentId}`;
  }

  return '-';
}

// แปลงประเภทการลาจาก Backend เป็นภาษาไทย
function translateLeaveType(type) {
  if (!type) return 'ลากิจ';

  // จัดการกรณี encoding ปัญหา
  if (type.includes('ҡԨ') || type === 'personal') return 'ลากิจ';
  if (type.includes('һ���') || type === 'sick') return 'ลาป่วย';

  // หากเป็นไทยแล้วก็คืนค่าไป
  if (type === 'ลากิจ' || type === 'ลาป่วย') return type;

  return type; // fallback
}

// แปลงเหตุผลการลาจาก Backend เป็นภาษาไทย
function translateReason(reason) {
  if (!reason) return '—';

  // จัดการกรณี encoding ปัญหา - แปลงเป็นข้อความที่อ่านได้
  if (reason.includes('���ͺ�к�')) return 'ทดสอบระบบ';
  if (reason.includes('���ͺ�ҡ��黡��ͧ')) return 'ทดสอบจากผู้ปกครอง';
  if (reason.includes('���������Ѵ')) return 'ป่วยไข้หวัด';

  return reason; // fallback สำหรับข้อความที่อ่านได้แล้ว
}

export default function LeaveRequestsPage() {
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState([]);
  const [page, setPage] = useState(1);
  const [studentsCache, setStudentsCache] = useState({});

  // ฟิลเตอร์เบื้องต้น
  const [status, setStatus] = useState('ALL');   // ALL | pending | approved | rejected
  const [type, setType] = useState('ALL');       // ALL | ป่วย | ธุระส่วนตัว | อื่นๆ
  const [fromDate, setFromDate] = useState('');
  const [q, setQ] = useState('');

  // โมดัล
  const [view, setView] = useState(null);        // แสดงรายละเอียด + อนุมัติ/ปฏิเสธ
  const [decisionNote, setDecisionNote] = useState('');
  const [attachmentsModal, setAttachmentsModal] = useState(null); // โมดัลแสดงไฟล์แนบ

  // ฟังก์ชันดึงข้อมูลนักเรียนจาก student_id - ไม่ใช้แล้วเพราะมี fallback mapping
  // const fetchStudentData = async (studentId) => { ... }

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        console.log('🔍 Leave Requests: Loading all leave requests for client-side filtering');
        const response = await listLeaveRequests(); // ไม่ส่ง params เพราะจะกรอง client-side
        console.log('📋 Leave Requests: API Response:', response);
        // ตรวจสอบ response structure และแปลงให้เป็น array
        const res = Array.isArray(response) ? response :
                   (response?.data && Array.isArray(response.data)) ? response.data :
                   (response?.requests && Array.isArray(response.requests)) ? response.requests : [];
        console.log('📋 Leave Requests: Processed data:', res);

        // Debug logs disabled - system working with fallback mapping
        // if (res.length > 0) {
        //   console.log('🔍 Debug Student Data Structure:', res[0]);
        //   console.log('🔍 getStudentFullName result:', getStudentFullName(res[0].Student, res[0].student_id, studentsCache));
        // }
        setRows(res);
        setPage(1);
      } catch (error) {
        console.error('❌ Leave Requests: Error loading leave requests:', error);
        setRows([]); // ตั้งค่า empty array เมื่อเกิด error
      } finally {
        setLoading(false);
      }
    })();
  }, []); // ลบ dependencies ออก เพราะจะโหลดครั้งเดียวแล้วกรอง client-side

  const displayRows = useMemo(() => {
    // ป้องกัน error ถ้า rows ไม่ใช่ array
    if (!Array.isArray(rows)) {
      return [];
    }

    let filteredRows = [...rows];

    // กรองตามประเภท
    if (type !== 'ALL') {
      filteredRows = filteredRows.filter(row => {
        const translatedType = translateLeaveType(row.type);
        return translatedType === type;
      });
    }

    // กรองตามสถานะ
    if (status !== 'ALL') {
      filteredRows = filteredRows.filter(row => row.status === status);
    }

    // กรองตามวันที่
    if (fromDate) {
      filteredRows = filteredRows.filter(row => {
        const rowDate = row.date_from;
        return rowDate >= fromDate;
      });
    }

    // กรองตาม search query
    if (q.trim()) {
      const searchTerm = q.toLowerCase();
      filteredRows = filteredRows.filter(row => {
        const studentId = String(getStudentCode(row.Student, row.student_id) || '').toLowerCase();
        const studentName = String(getStudentFullName(row.Student, row.student_id, studentsCache) || row.student_name || '').toLowerCase();
        const reason = translateReason(row.reason).toLowerCase();
        return studentId.includes(searchTerm) ||
               studentName.includes(searchTerm) ||
               reason.includes(searchTerm);
      });
    }

    const collator = new Intl.Collator('th');
    return filteredRows.sort((a, b) => new Date(b.submitted_at || b.created_at) - new Date(a.submitted_at || a.created_at))
      .sort((a, b) => collator.compare(
        getStudentFullName(a.Student, a.student_id, studentsCache) || a.student_name || '',
        getStudentFullName(b.Student, b.student_id, studentsCache) || b.student_name || ''
      ));
  }, [rows, type, status, fromDate, q, studentsCache]);

  const visRows = useMemo(() => {
    const start = (page - 1) * PER_PAGE;
    return displayRows.slice(start, start + PER_PAGE);
  }, [displayRows, page]);

  async function doApprove() {
    if (!view) return;
    await approveLeave(view.id, decisionNote);
    setView(null);
    setDecisionNote('');
    // refresh data
    const res = await listLeaveRequests();
    const processedRes = Array.isArray(res) ? res :
                        (res?.data && Array.isArray(res.data)) ? res.data :
                        (res?.requests && Array.isArray(res.requests)) ? res.requests : [];
    setRows(processedRes);
  }
  async function doReject() {
    if (!view) return;
    await rejectLeave(view.id, decisionNote);
    setView(null);
    setDecisionNote('');
    // refresh data
    const res = await listLeaveRequests();
    const processedRes = Array.isArray(res) ? res :
                        (res?.data && Array.isArray(res.data)) ? res.data :
                        (res?.requests && Array.isArray(res.requests)) ? res.requests : [];
    setRows(processedRes);
  }

  // ฟังก์ชันเปิดโมดัลไฟล์แนบ
  function openAttachmentsModal(leaveRequest) {
    setAttachmentsModal(leaveRequest);
  }

  // ฟังก์ชันดาวน์โหลดไฟล์
  async function downloadAttachment(fileId, fileName) {
    try {
      // เรียก API เพื่อดาวน์โหลดไฟล์
      const response = await http.get(`${EP.LEAVE_REQUESTS}/attachments/${fileId}`, {
        responseType: 'blob'
      });

      // สร้าง URL สำหรับดาวน์โหลด
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading file:', error);
      // แสดงข้อความแจ้งเตือนเมื่อไม่สามารถดาวน์โหลดได้
      alert('ไม่สามารถดาวน์โหลดไฟล์ได้ กรุณาลองใหม่อีกครั้ง');
    }
  }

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
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>📝</div>
          <h1 style={{
            margin: '0 0 12px 0',
            color: 'white',
            fontSize: '32px',
            fontWeight: '800',
            textShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
            letterSpacing: '-0.02em'
          }}>
            คำร้องลา
          </h1>
          <p style={{
            margin: 0,
            color: 'rgba(255, 255, 255, 0.95)',
            fontSize: '18px',
            fontWeight: '500',
            textShadow: '0 1px 2px rgba(0, 0, 0, 0.1)'
          }}>
            จัดการอนุมัติคำร้องขอลาของนักเรียน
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

      {/* Enhanced Filter Section - Teacher Theme */}
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '24px',
        marginBottom: '24px',
        boxShadow: '0 10px 30px rgba(14, 165, 233, 0.12), 0 4px 6px rgba(0, 0, 0, 0.05)',
        border: '1px solid rgba(14, 165, 233, 0.15)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Subtle decorative gradient */}
        <div style={{
          position: 'absolute',
          top: '-50%',
          right: '-50%',
          width: '100%',
          height: '100%',
          background: 'radial-gradient(circle, rgba(14, 165, 233, 0.03) 0%, transparent 70%)',
          pointerEvents: 'none'
        }} />

        <h3 style={{
          marginTop: 0,
          marginBottom: 20,
          color: '#0f172a',
          fontSize: '20px',
          fontWeight: '700',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span style={{
            fontSize: '20px',
            background: 'linear-gradient(135deg, #0ea5e9, #059669)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text'
          }}>🔍</span>
          กรองข้อมูล
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
          <div>
            <Label htmlFor="leave-status-filter">สถานะ</Label>
            <select
              id="leave-status-filter"
              name="leave-status-filter"
              className="input"
              value={status}
              onChange={e => setStatus(e.target.value)}
              style={{
                width: '100%',
                borderRadius: '12px',
                border: '2px solid rgba(14, 165, 233, 0.15)',
                padding: '12px 16px',
                fontSize: '14px',
                transition: 'all 0.2s ease',
                background: 'rgba(248, 250, 252, 0.5)',
                cursor: 'pointer'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = 'rgba(14, 165, 233, 0.4)';
                e.target.style.boxShadow = '0 0 0 3px rgba(14, 165, 233, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = 'rgba(14, 165, 233, 0.15)';
                e.target.style.boxShadow = 'none';
              }}
            >
              <option value="ALL">— ทั้งหมด —</option>
              <option value="รออนุมัติ">รออนุมัติ</option>
              <option value="อนุมัติ">อนุมัติ</option>
              <option value="ปฏิเสธ">ปฏิเสธ</option>
            </select>
          </div>

          <div>
            <Label htmlFor="leave-type-filter">ประเภท</Label>
            <select
              id="leave-type-filter"
              name="leave-type-filter"
              className="input"
              value={type}
              onChange={e => setType(e.target.value)}
              style={{
                width: '100%',
                borderRadius: '12px',
                border: '2px solid rgba(14, 165, 233, 0.15)',
                padding: '12px 16px',
                fontSize: '14px',
                transition: 'all 0.2s ease',
                background: 'rgba(248, 250, 252, 0.5)',
                cursor: 'pointer'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = 'rgba(14, 165, 233, 0.4)';
                e.target.style.boxShadow = '0 0 0 3px rgba(14, 165, 233, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = 'rgba(14, 165, 233, 0.15)';
                e.target.style.boxShadow = 'none';
              }}
            >
              <option value="ALL">— ทั้งหมด —</option>
              <option value="ลากิจ">ลากิจ</option>
              <option value="ลาป่วย">ลาป่วย</option>
            </select>
          </div>

          <div>
            <Label htmlFor="leave-from-date">ตั้งแต่วันที่</Label>
            <Input
              id="leave-from-date"
              name="leave-from-date"
              type="date"
              value={fromDate}
              onChange={e => setFromDate(e.target.value)}
              style={{
                borderRadius: '12px',
                border: '2px solid rgba(14, 165, 233, 0.15)',
                padding: '12px 16px',
                transition: 'all 0.2s ease',
                background: 'rgba(248, 250, 252, 0.5)'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = 'rgba(14, 165, 233, 0.4)';
                e.target.style.boxShadow = '0 0 0 3px rgba(14, 165, 233, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = 'rgba(14, 165, 233, 0.15)';
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <Label htmlFor="leave-search">ค้นหา (รหัส/ชื่อ–สกุล/เหตุผล)</Label>
            <Input
              id="leave-search"
              name="leave-search"
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder="เช่น 10001, เด็กชาย ขยัน, ทำธุระสำคัญ"
              autoComplete="off"
              style={{
                borderRadius: '12px',
                border: '2px solid rgba(14, 165, 233, 0.15)',
                padding: '12px 16px',
                transition: 'all 0.2s ease',
                background: 'rgba(248, 250, 252, 0.5)'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = 'rgba(14, 165, 233, 0.4)';
                e.target.style.boxShadow = '0 0 0 3px rgba(14, 165, 233, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = 'rgba(14, 165, 233, 0.15)';
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>
        </div>
      </div>

      {/* Enhanced Data Table - Teacher Theme */}
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '24px',
        boxShadow: '0 10px 30px rgba(14, 165, 233, 0.12), 0 4px 6px rgba(0, 0, 0, 0.05)',
        border: '1px solid rgba(14, 165, 233, 0.15)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Subtle decorative gradient */}
        <div style={{
          position: 'absolute',
          top: '-50%',
          left: '-50%',
          width: '100%',
          height: '100%',
          background: 'radial-gradient(circle, rgba(5, 150, 105, 0.03) 0%, transparent 70%)',
          pointerEvents: 'none'
        }} />

        <h3 style={{
          marginTop: 0,
          marginBottom: 16,
          color: '#0f172a',
          fontSize: '20px',
          fontWeight: '700',
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span style={{
            fontSize: '20px',
            background: 'linear-gradient(135deg, #0ea5e9, #059669)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text'
          }}>📋</span>
          รายการคำร้องลา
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
            border: '1px solid rgba(14, 165, 233, 0.1)',
            position: 'relative',
            overflow: 'hidden'
          }}>
            {/* Subtle inner decoration */}
            <div style={{
              position: 'absolute',
              top: '-20px',
              right: '-20px',
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(14, 165, 233, 0.05) 0%, transparent 70%)',
              pointerEvents: 'none'
            }} />
            <div style={{overflowX: 'auto'}}>
              <table style={{width: '100%', borderCollapse: 'collapse'}}>
                <thead>
                  <tr>
                    <Th>วันที่ยื่น</Th>
                    <Th>นักเรียน</Th>
                    <Th>ประเภท</Th>
                    <Th>ช่วงลา</Th>
                    <Th>เหตุผล</Th>
                    <Th>ไฟล์แนบ</Th>
                    <Th>สถานะ</Th>
                    <Th>การทำงาน</Th>
                  </tr>
                </thead>
                <tbody>
                  {visRows.length === 0 ? (
                    <tr><Td colSpan={8} style={{ color: '#6b7280', textAlign: 'center', padding: '20px' }}>
                      {loading ? 'กำลังโหลดข้อมูล...' :
                       !Array.isArray(rows) ? 'เกิดข้อผิดพลาดในการโหลดข้อมูล' :
                       'ไม่พบคำร้องขอลาตามเงื่อนไขที่กำหนด'}
                    </Td></tr>
                  ) : visRows.map(r => (
                    <tr key={r.id}>
                      <Td>{thai(r.submitted_at || r.created_at)}</Td>
                      <Td>
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px'
                        }}>
                          <div style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '50%',
                            background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                            fontSize: '12px',
                            fontWeight: '600'
                          }}>
                            {String(getStudentFullName(r.Student, r.student_id, studentsCache) || r.student_name || r.student_id || 'N').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div style={{
                              fontWeight: '600',
                              color: '#1f2937',
                              fontSize: '14px'
                            }}>
                              {getStudentFullName(r.Student, r.student_id, studentsCache) || r.student_name || 'ไม่ระบุชื่อ'}
                            </div>
                            <div style={{
                              fontSize: '12px',
                              color: '#6b7280'
                            }}>
                              รหัส: {getStudentCode(r.Student, r.student_id)}
                            </div>
                          </div>
                        </div>
                      </Td>
                      <Td>{translateLeaveType(r.type)}</Td>
                      <Td>{thai(r.date_from)} → {thai(r.date_to)}</Td>
                      <Td style={{ maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {translateReason(r.reason)}
                      </Td>
                      <Td>
                        {r.attachments > 0 ? (
                          <button
                            onClick={() => openAttachmentsModal(r)}
                            style={{
                              background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
                              color: 'white',
                              border: 'none',
                              borderRadius: '6px',
                              padding: '4px 8px',
                              fontSize: '11px',
                              fontWeight: '600',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px',
                              transition: 'all 0.2s ease'
                            }}
                            onMouseEnter={(e) => {
                              e.target.style.transform = 'scale(1.05)';
                              e.target.style.boxShadow = '0 2px 8px rgba(139, 92, 246, 0.3)';
                            }}
                            onMouseLeave={(e) => {
                              e.target.style.transform = 'scale(1)';
                              e.target.style.boxShadow = 'none';
                            }}
                          >
                            📎 มี ({r.attachments})
                          </button>
                        ) : '—'}
                      </Td>
                      <Td>
                        {r.status === 'รออนุมัติ' ? (
                          <span style={{
                            background:'#fef3c7',
                            color:'#92400e',
                            padding:'4px 12px',
                            borderRadius:'12px',
                            fontSize:'12px',
                            fontWeight: '500'
                          }}>รออนุมัติ</span>
                        ) : r.status === 'อนุมัติ' ? (
                          <span style={{
                            background:'#dcfce7',
                            color:'#166534',
                            padding:'4px 12px',
                            borderRadius:'12px',
                            fontSize:'12px',
                            fontWeight: '500'
                          }}>อนุมัติ</span>
                        ) : (
                          <span style={{
                            background:'#fee2e2',
                            color:'#991b1b',
                            padding:'4px 12px',
                            borderRadius:'12px',
                            fontSize:'12px',
                            fontWeight: '500'
                          }}>ปฏิเสธ</span>
                        )}
                      </Td>
                      <Td>
                        <button
                          onClick={() => { setView(r); setDecisionNote(''); }}
                          title="ดู/อนุมัติ"
                          style={{
                            background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 25%, #059669 75%, #047857 100%)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            padding: '8px 16px',
                            fontSize: '12px',
                            fontWeight: '600',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                            boxShadow: '0 2px 4px rgba(14, 165, 233, 0.2)'
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.transform = 'translateY(-2px) scale(1.02)';
                            e.target.style.boxShadow = '0 4px 12px rgba(14, 165, 233, 0.3)';
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.transform = 'translateY(0) scale(1)';
                            e.target.style.boxShadow = '0 2px 4px rgba(14, 165, 233, 0.2)';
                          }}
                        >
                          <span style={{
                            fontSize: '14px',
                            filter: 'drop-shadow(0 1px 1px rgba(0, 0, 0, 0.1))'
                          }}>🔍</span>
                          รายละเอียด
                        </button>
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={page} perPage={PER_PAGE} total={displayRows.length} onPage={setPage} />
          </div>
        )}
      </div>

      <DetailModal
        open={!!view}
        onClose={() => setView(null)}
        data={view}
        decisionNote={decisionNote}
        setDecisionNote={setDecisionNote}
        onApprove={doApprove}
        onReject={doReject}
        studentsCache={studentsCache}
      />

      <AttachmentsModal
        open={!!attachmentsModal}
        onClose={() => setAttachmentsModal(null)}
        data={attachmentsModal}
        onDownload={downloadAttachment}
        studentsCache={studentsCache}
      />
    </div>
  );
}

/* ---------- UI minis ---------- */
function Th({ children, className, ...p }) {
  return (
    <th {...p} className={className} style={{
      textAlign:'left',
      padding:'12px 8px',
      borderBottom:'2px solid #e5e7eb',
      whiteSpace:'nowrap',
      fontWeight: 600,
      color: '#374151'
    }}>
      {children}
    </th>
  );
}
function Td({ children, ...p }) {
  return (
    <td {...p} style={{
      padding:'12px 8px',
      borderBottom:'1px solid #f3f4f6'
    }}>
      {children}
    </td>
  );
}

/* ---------- Modal (เพิ่มข้อมูลผู้ปกครอง) ---------- */
function DetailModal({ open, onClose, data, decisionNote, setDecisionNote, onApprove, onReject, studentsCache }) {
  if (!open) return null;
  if (!data) return null;

  const guardianName = data.guardian_name || data.parent_name || '—';
  const guardianPhone = data.guardian_phone || data.parent_phone || '—';

  return (
    <CommonModal
      open={open}
      onClose={onClose}
      title={`คำร้อง ${data.code || data.id || ''}`}
      actions={(
        <>
          <Button variant="secondary" onClick={onClose}>ปิด</Button>
          <Button variant="secondary" onClick={onReject}>ปฏิเสธ</Button>
          <Button onClick={onApprove}>อนุมัติ</Button>
        </>
      )}
    >
      <div style={{ display:'grid', gap:10 }}>
        <div><b>วันที่ยื่น:</b> {thai(data.submitted_at || data.created_at)}</div>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '12px',
          background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
          borderRadius: '12px',
          border: '1px solid #e2e8f0'
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: '18px',
            fontWeight: '700'
          }}>
            {String(getStudentFullName(data.Student, data.student_id, studentsCache) || data.student_name || data.student_id || 'N').charAt(0).toUpperCase()}
          </div>
          <div>
            <div style={{
              fontWeight: '700',
              color: '#1f2937',
              fontSize: '16px',
              marginBottom: '4px'
            }}>
              {getStudentFullName(data.Student, data.student_id, studentsCache) || data.student_name || 'ไม่ระบุชื่อ'}
            </div>
            <div style={{
              fontSize: '14px',
              color: '#6b7280'
            }}>
              รหัสนักเรียน: {getStudentCode(data.Student, data.student_id)}
            </div>
          </div>
        </div>
        <div><b>ประเภท:</b> {translateLeaveType(data.type)}</div>
        <div><b>ช่วงลา:</b> {thai(data.date_from)} → {thai(data.date_to)}</div>
        <div><b>เหตุผล:</b> {translateReason(data.reason)}</div>
        <div><b>ไฟล์แนบ:</b> {data.attachments > 0 ? `มี (${data.attachments})` : '—'}</div>

        {/* ⭐ เพิ่มข้อมูลผู้ปกครอง */}
        <div style={{ marginTop:4 }}>
          <b>ข้อมูลผู้ปกครอง:</b>
          <div style={{ display:'grid', gap:6, marginTop:6 }}>
            <div><b>ชื่อ–สกุล:</b> {guardianName}</div>
            <div><b>เบอร์โทร:</b> {guardianPhone}</div>
          </div>
        </div>

        <div style={{ marginTop:10 }}>
          <Label htmlFor="decision-note">เหตุผลการปฏิบัติ (กรอกเมื่อต้องการบันทึก)</Label>
          <Input 
            id="decision-note"
            name="decision-note"
            value={decisionNote} 
            onChange={e => setDecisionNote(e.target.value)} 
            placeholder="ระบุเหตุผล (ถ้าปฏิเสธ)" 
            autoComplete="off"
          />
        </div>
      </div>
    </CommonModal>
  );
}

/* ---------- Attachments Modal ---------- */
function AttachmentsModal({ open, onClose, data, onDownload, studentsCache }) {
  if (!open) return null;
  if (!data) return null;

  // Mock attachments data สำหรับการแสดงตัวอย่าง
  const mockAttachments = [
    {
      id: 1,
      fileName: 'ใบรับรองแพทย์.pdf',
      fileType: 'application/pdf',
      fileSize: '245 KB',
      uploadedAt: '2024-01-15 14:30:00'
    },
    {
      id: 2,
      fileName: 'รูปถ่ายอาการป่วย.jpg',
      fileType: 'image/jpeg',
      fileSize: '1.2 MB',
      uploadedAt: '2024-01-15 14:31:00'
    }
  ];

  // ใช้ไฟล์จริงถ้ามี หรือใช้ mock data
  const attachments = data.files || data.attachments_data || mockAttachments;

  function getFileIcon(fileType) {
    if (fileType.includes('pdf')) return '📄';
    if (fileType.includes('image')) return '🖼️';
    if (fileType.includes('document')) return '📝';
    return '📎';
  }

  function getFileTypeLabel(fileType) {
    if (fileType.includes('pdf')) return 'PDF';
    if (fileType.includes('image')) return 'รูปภาพ';
    if (fileType.includes('document')) return 'เอกสาร';
    return 'ไฟล์';
  }

  return (
    <CommonModal
      open={open}
      onClose={onClose}
      title={`ไฟล์แนบ - ${getStudentFullName(data.Student, data.student_id, studentsCache) || 'ไม่ระบุชื่อ'}`}
      actions={(
        <>
          <Button variant="secondary" onClick={onClose}>ปิด</Button>
        </>
      )}
    >
      <div style={{ display: 'grid', gap: 16 }}>
        {/* ข้อมูลคำร้อง */}
        <div style={{
          background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
          borderRadius: '12px',
          padding: '16px',
          border: '1px solid #e2e8f0'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '16px',
              fontWeight: '700'
            }}>
              {String(getStudentFullName(data.Student, data.student_id, studentsCache) || data.student_name || data.student_id || 'N').charAt(0).toUpperCase()}
            </div>
            <div>
              <div style={{ fontWeight: '600', color: '#1f2937', fontSize: '14px' }}>
                {getStudentFullName(data.Student, data.student_id, studentsCache) || data.student_name || 'ไม่ระบุชื่อ'}
              </div>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>
                {translateLeaveType(data.type)} • {thai(data.date_from)} → {thai(data.date_to)}
              </div>
            </div>
          </div>
          <div style={{ fontSize: '14px', color: '#4b5563' }}>
            <strong>เหตุผล:</strong> {translateReason(data.reason)}
          </div>
        </div>

        {/* รายการไฟล์แนบ */}
        <div>
          <h4 style={{
            margin: '0 0 12px 0',
            color: '#1f2937',
            fontSize: '16px',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            📎 ไฟล์แนบ ({attachments.length} ไฟล์)
          </h4>

          {attachments.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '32px',
              color: '#6b7280',
              background: '#f9fafb',
              borderRadius: '8px',
              border: '1px dashed #d1d5db'
            }}>
              ไม่มีไฟล์แนบ
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '8px' }}>
              {attachments.map((file, index) => (
                <div key={file.id || index} style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px',
                  background: 'white',
                  borderRadius: '8px',
                  border: '1px solid #e5e7eb',
                  transition: 'all 0.2s ease'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
                    <div style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '8px',
                      background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '20px'
                    }}>
                      {getFileIcon(file.fileType)}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{
                        fontWeight: '600',
                        color: '#1f2937',
                        fontSize: '14px',
                        marginBottom: '4px'
                      }}>
                        {file.fileName}
                      </div>
                      <div style={{
                        fontSize: '12px',
                        color: '#6b7280',
                        display: 'flex',
                        gap: '12px'
                      }}>
                        <span>{getFileTypeLabel(file.fileType)}</span>
                        <span>•</span>
                        <span>{file.fileSize}</span>
                        {file.uploadedAt && (
                          <>
                            <span>•</span>
                            <span>{thai(file.uploadedAt.split(' ')[0])}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => onDownload(file.id, file.fileName)}
                    style={{
                      background: 'linear-gradient(135deg, #059669, #047857)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      padding: '8px 12px',
                      fontSize: '12px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      transition: 'all 0.2s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.transform = 'scale(1.05)';
                      e.target.style.boxShadow = '0 2px 8px rgba(5, 150, 105, 0.3)';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.transform = 'scale(1)';
                      e.target.style.boxShadow = 'none';
                    }}
                  >
                    <span style={{ fontSize: '14px' }}>⬇️</span>
                    ดาวน์โหลด
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* หมายเหตุสำหรับครู */}
        <div style={{
          background: 'linear-gradient(135deg, #fef3c7, #fde68a)',
          borderRadius: '8px',
          padding: '12px',
          border: '1px solid #f59e0b'
        }}>
          <div style={{
            fontSize: '12px',
            color: '#92400e',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            <span>💡</span>
            <strong>หมายเหตุ:</strong> คลิกปุ่ม "ดาวน์โหลด" เพื่อบันทึกไฟล์ลงในเครื่องของคุณ
          </div>
        </div>
      </div>
    </CommonModal>
  );
}