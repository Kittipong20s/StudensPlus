// src/features/students/StudentsPage.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { Button, Input } from '../../components/ui/Controls';
import { toast } from '../../hooks/useToast';
import { ROUTES } from '../../app/routes';
import { withApiErrorHandling } from '../../utils/apiHelpers';

import StudentApi from './StudentApi';
import StudentForm from './AddStudentForm';
import StudentTable from './StudentTable';
import ImportStudentsDialog from './ImportStudentsDialog';
import CommonModal from '../../components/CommonModal';

// Helper function to format date in Thai style with Buddhist Era
const formatDateThai = (dateStr) => {
  if (!dateStr) return '-';

  // Handle different date formats that might come from the API
  let cleanDateStr = dateStr;
  if (dateStr.includes('T')) {
    cleanDateStr = dateStr.split('T')[0]; // Remove time part if exists
  }

  if (!cleanDateStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
    return dateStr; // Return original if format not recognized
  }

  const [year, month, day] = cleanDateStr.split('-');
  const thaiYear = parseInt(year) + 543;
  const monthNames = [
    '', 'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];

  return `${parseInt(day)} ${monthNames[parseInt(month)]} ${thaiYear}`;
};

export default function StudentsPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [usingMockData, setUsingMockData] = useState(false);

  const [editing, setEditing] = useState(null); // {}=create, item=edit, {readonly:true,...}
  const [showImport, setShowImport] = useState(false);
  const [q, setQ] = useState('');
  const [showForm, setShowForm] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  // Filter state
  const [gradeFilter, setGradeFilter] = useState('');
  const [roomFilter, setRoomFilter] = useState('');

  // ---------- โหลดรายการนักเรียน ----------
  useEffect(() => {
    let alive = true;
    
    const loadStudents = async () => {
      setLoading(true);
      
      const result = await withApiErrorHandling(
        () => StudentApi.list(),
        'StudentsPage.loadStudents',
        {
          fallback: [],
          showError: true
        }
      );
      
      if (alive) {
        setRows(result.data);
        setUsingMockData(result.usingMock || false);
        setLoading(false);
      }
    };
    
    loadStudents();
    return () => { alive = false; };
  }, []);

  const reload = async () => {
    setLoading(true);

    const result = await withApiErrorHandling(
      () => StudentApi.list(),
      'StudentsPage.reload',
      {
        fallback: [],
        showError: true
      }
    );

    console.log('Reloaded student data:', result); // Debug log
    setRows(result.data || []);
    setUsingMockData(result.usingMock || false);
    setLoading(false);
  };

  // ---------- ข้อมูลสำหรับตัวกรอง ----------
  const availableGrades = useMemo(() => {
    const grades = [...new Set(rows.map(r => r.grade).filter(Boolean))].sort();
    return grades;
  }, [rows]);

  const availableRooms = useMemo(() => {
    const rooms = [...new Set(rows.map(r => r.room?.toString()).filter(Boolean))].sort((a, b) => {
      const numA = parseInt(a);
      const numB = parseInt(b);
      if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
      return a.localeCompare(b);
    });
    return rooms;
  }, [rows]);

  // ---------- ค้นหาและกรอง ----------
  const filtered = useMemo(() => {
    const safe = (v) => (v ?? '').toString().toLowerCase();
    const terms = q.trim().toLowerCase().split(/\s+/).filter(Boolean);

    let result = rows;

    // Filter by text search
    if (terms.length > 0) {
      result = result.filter(r => {
        const hay = [
          r.national_id, r.student_id, r.prefix, r.first_name, r.last_name,
          r.grade, r.room, r.status
        ].map(safe).join(' ');
        return terms.every(t => hay.includes(t));
      });
    }

    // Filter by grade
    if (gradeFilter) {
      result = result.filter(r => r.grade === gradeFilter);
    }

    // Filter by room
    if (roomFilter) {
      result = result.filter(r => r.room?.toString() === roomFilter);
    }

    return result;
  }, [q, rows, gradeFilter, roomFilter]);

  // ---------- Pagination ----------
  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filtered.slice(startIndex, endIndex);
  }, [filtered, currentPage, itemsPerPage]);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [q, gradeFilter, roomFilter]);

  // ---------- CRUD ----------
  const create = async (payload) => {
    try {
      const result = await StudentApi.create(payload);
      console.log('Student created:', result); // Debug log
      toast({ title:'สำเร็จ', message:'บันทึกสำเร็จ', variant:'success' });
      setShowForm(false); setEditing(null);
      // Force reload to ensure data is refreshed
      await reload();
    } catch (err) {
      console.error('Create student error:', err); // Debug log
      const msg = err?.payload?.error || err?.message || 'บันทึกข้อมูลไม่สำเร็จ';
      toast({ title:'ผิดพลาด', message: msg, variant:'error' });
    }
  };

  const update = async (payload) => {
    try {
      await StudentApi.update(editing.id, payload);
      toast({ title:'สำเร็จ', message:'บันทึกสำเร็จ', variant:'success' });
      setShowForm(false); setEditing(null);
      await reload();
    } catch (err) {
      const msg = err?.payload?.error || err?.message || 'บันทึกข้อมูลไม่สำเร็จ';
      toast({ title:'ผิดพลาด', message: msg, variant:'error' });
    }
  };

  const remove = async (id) => {
    if (!confirm('ยืนยันลบข้อมูล?')) return;
    try {
      await StudentApi.remove(id);
      toast({ title:'สำเร็จ', message:'ลบข้อมูลแล้ว', variant:'success' });
      await reload();
    } catch (err) {
      const msg = err?.payload?.error || err?.message || 'ลบไม่สำเร็จ';
      toast({ title:'ผิดพลาด', message: msg, variant:'error' });
    }
  };

  // ---------- ดาวน์โหลดเทมเพลต Excel ----------
  const downloadTemplate = async () => {
    try {
      // Import XLSX dynamically
      const XLSX = await import('xlsx');

      // สร้างข้อมูลตัวอย่างที่สอดคล้องกับแบบฟอร์มปัจจุบัน (ปี พ.ศ.)
      const templateData = [
        {
          'NationalId': '1234567890123',
          'StudentId': 'STU001',
          'Prefix': 'เด็กชาย',
          'FirstName': 'สมชาย',
          'LastName': 'ใจดี',
          'BirthDate': '2553-05-15', // ปี พ.ศ. 2553 (เด็กอายุ 14 ปี)
          'EducationStage': 'ประถมศึกษา',
          'Grade': 'ประถม 1',
          'Room': '1',
          'Address': '123/45 หมู่ 5 ตำบลทดสอบ อำเภอเมือง จังหวัดเชียงใหม่ 50200',
          'Phone': '0812345678',
          'Status': 'กำลังศึกษา'
        },
        {
          'NationalId': '2345678901234',
          'StudentId': 'STU002',
          'Prefix': 'เด็กหญิง',
          'FirstName': 'สมใส',
          'LastName': 'รักดี',
          'BirthDate': '2554-07-20', // ปี พ.ศ. 2554 (เด็กอายุ 13 ปี)
          'EducationStage': 'ประถมศึกษา',
          'Grade': 'ประถม 4',
          'Room': '4/2',
          'Address': '99/1 ถนนราชดำเนิน เขตพระนคร กรุงเทพมหานคร 10200',
          'Phone': '0898765432',
          'Status': 'กำลังศึกษา'
        },
        {
          'NationalId': '3456789012345',
          'StudentId': 'STU003',
          'Prefix': 'นาย',
          'FirstName': 'สมศักดิ์',
          'LastName': 'เก่งมาก',
          'BirthDate': '2548-12-10', // ปี พ.ศ. 2548 (นักเรียนอายุ 18 ปี)
          'EducationStage': 'มัธยมศึกษา',
          'Grade': 'มัธยม 1',
          'Room': '1/3',
          'Address': '456/78 ซอยสุขุมวิท 21 แขวงคลองเตยเหนือ เขตวัฒนา กรุงเทพมหานคร 10110',
          'Phone': '0823456789',
          'Status': 'กำลังศึกษา'
        }
      ];

      // สร้าง workbook และ worksheet
      const ws = XLSX.utils.json_to_sheet(templateData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'นักเรียน');

      // เพิ่มเวิร์กชีตคำแนะนำ
      const instructionsData = [
        { field: 'NationalId', description: 'เลขประจำตัวประชาชน 13 หลัก (ตัวเลขเท่านั้น)', example: '1234567890123' },
        { field: 'StudentId', description: 'รหัสนักเรียน (ตัวอักษรและตัวเลข ไม่เกิน 10 ตัว)', example: 'STU001' },
        { field: 'Prefix', description: 'คำนำหน้า', example: 'เด็กชาย, เด็กหญิง, นาย, นาง, นางสาว' },
        { field: 'FirstName', description: 'ชื่อ (ภาษาไทยเท่านั้น)', example: 'สมชาย' },
        { field: 'LastName', description: 'นามสกุล (ภาษาไทยเท่านั้น)', example: 'ใจดี' },
        { field: 'BirthDate', description: 'วันเกิด รูปแบบ: ปี พ.ศ.-เดือน-วัน', example: '2553-05-15' },
        { field: 'EducationStage', description: 'ระดับการศึกษา', example: 'อนุบาลศึกษา, ประถมศึกษา, มัธยมศึกษา' },
        { field: 'Grade', description: 'ระดับชั้น', example: 'อนุบาล 1, ประถม 1-6, มัธยม 1-6' },
        { field: 'Room', description: 'ห้อง (ตัวเลขเท่านั้น)', example: '1, 4/2, 1/3' },
        { field: 'Address', description: 'ที่อยู่ (ภาษาไทย ตัวเลข และเครื่องหมาย)', example: '123/45 หมู่ 5 ตำบลทดสอบ อำเภอเมือง จังหวัดเชียงใหม่ 50200' },
        { field: 'Phone', description: 'เบอร์โทรศัพท์ (ตัวเลข เครื่องหมายขีด และเว้นวรรค)', example: '0812345678' },
        { field: 'Status', description: 'สถานะ', example: 'กำลังศึกษา, พักการเรียน, ย้ายห้องเรียน, จบการศึกษา' }
      ];

      const instructionsWs = XLSX.utils.json_to_sheet(instructionsData);
      XLSX.utils.book_append_sheet(wb, instructionsWs, 'คำแนะนำการกรอกข้อมูล');

      // กำหนดความกว้างคอลัมน์สำหรับแผ่นคำแนะนำ
      const instructionsCols = [
        { wch: 15 }, // field
        { wch: 40 }, // description
        { wch: 35 }  // example
      ];
      instructionsWs['!cols'] = instructionsCols;

      // กำหนดความกว้างคอลัมน์สำหรับข้อมูลนักเรียน
      const wscols = [
        { wch: 15 }, // NationalId
        { wch: 12 }, // StudentId
        { wch: 10 }, // Prefix
        { wch: 15 }, // FirstName
        { wch: 15 }, // LastName
        { wch: 12 }, // BirthDate
        { wch: 15 }, // EducationStage
        { wch: 20 }, // Grade
        { wch: 8 },  // Room
        { wch: 35 }, // Address
        { wch: 12 }, // Phone
        { wch: 12 }  // Status
      ];
      ws['!cols'] = wscols;

      // ดาวน์โหลดไฟล์
      XLSX.writeFile(wb, 'student_import_template.xlsx');

      toast({
        title: 'สำเร็จ',
        message: 'ดาวน์โหลดเทมเพลตเรียบร้อยแล้ว',
        variant: 'success'
      });

    } catch (err) {
      console.error('Download template error:', err);
      toast({
        title: 'ผิดพลาด',
        message: 'ไม่สามารถดาวน์โหลดเทมเพลตได้',
        variant: 'error'
      });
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
                👨‍🎓 รายชื่อนักเรียน
              </h1>
              <p style={{
                margin: 0,
                color: 'rgba(255, 255, 255, 0.9)',
                fontSize: '16px'
              }}>
                จัดการข้อมูลนักเรียนในระบบ
              </p>
            </div>
            <div style={{ display:'flex', gap:'12px', alignItems:'center' }}>
              <button
                type="button"
                onClick={()=>{ setEditing({}); setShowForm(true); }}
                style={{
                  background: 'rgba(255, 255, 255, 0.15)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: '12px',
                  padding: '12px 20px',
                  color: 'white',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
                }}
              >
                + เพิ่มนักเรียน
              </button>
              <button
                type="button"
                onClick={()=>setShowImport(true)}
                style={{
                  background: 'rgba(255, 255, 255, 0.15)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: '12px',
                  padding: '12px 20px',
                  color: 'white',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
                }}
              >
                นำเข้า
              </button>
              <button
                type="button"
                onClick={downloadTemplate}
                style={{
                  background: 'rgba(255, 255, 255, 0.15)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: '12px',
                  padding: '12px 20px',
                  color: 'white',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
                }}
              >
                📥 ดาวน์โหลดเทมเพลต Excel
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '32px',
        boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
        border: '1px solid rgba(30, 64, 175, 0.1)'
      }}>
        {usingMockData && (
          <div style={{
            background: 'linear-gradient(135deg, #fbbf24, #f59e0b)',
            color: 'white',
            padding: '16px 20px',
            borderRadius: '16px',
            marginBottom: '24px',
            fontSize: '14px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            boxShadow: '0 4px 15px rgba(251, 191, 36, 0.2)'
          }}>
            <span style={{ fontSize: '18px' }}>⚠️</span>
            <span style={{ flex: 1 }}>กำลังแสดงข้อมูลตัวอย่าง เนื่องจากไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้</span>
            <button
              type="button"
              onClick={reload}
              style={{
                background: 'rgba(255, 255, 255, 0.2)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                borderRadius: '8px',
                padding: '6px 12px',
                color: 'white',
                fontSize: '12px',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              ลองเชื่อมต่อใหม่
            </button>
          </div>
        )}

        
        {/* Enhanced Search & Filter Section */}
        <div style={{
          background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
          borderRadius: '16px',
          padding: '24px',
          marginBottom: '24px',
          border: '1px solid rgba(30, 64, 175, 0.08)',
          boxShadow: '0 2px 8px rgba(30, 64, 175, 0.05)'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '16px'
          }}>
            <span style={{ fontSize: '20px' }}>🔍</span>
            <h3 style={{
              margin: 0,
              fontSize: '16px',
              fontWeight: '600',
              color: '#1e40af'
            }}>
              ค้นหาและกรองข้อมูลนักเรียน
            </h3>
          </div>

          {/* Search Row */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr auto',
            gap: '12px',
            marginBottom: '16px',
            alignItems: 'center'
          }}>
            <div style={{ position: 'relative' }}>
              <Input
                placeholder="พิมพ์ชื่อ นามสกุล รหัส เลขบัตรประชาชน หรือข้อมูลอื่นๆ เพื่อค้นหา..."
                value={q}
                onChange={(e)=>setQ(e.target.value)}
                style={{
                  borderRadius: '12px',
                  border: '2px solid rgba(30, 64, 175, 0.1)',
                  padding: '14px 16px 14px 40px',
                  fontSize: '14px',
                  transition: 'all 0.2s ease',
                  background: 'white'
                }}
              />
              <span style={{
                position: 'absolute',
                left: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                fontSize: '16px',
                color: '#6b7280'
              }}>🔍</span>
              {(q || gradeFilter || roomFilter) && (
                <div style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#1e40af',
                  fontSize: '12px',
                  fontWeight: '500',
                  background: 'rgba(30, 64, 175, 0.1)',
                  padding: '4px 8px',
                  borderRadius: '6px'
                }}>
                  {filtered.length} ผลลัพธ์
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={()=>{setQ(''); setGradeFilter(''); setRoomFilter('');}}
              disabled={!q && !gradeFilter && !roomFilter}
              style={{
                background: (q || gradeFilter || roomFilter) ? 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)' : '#e5e7eb',
                color: (q || gradeFilter || roomFilter) ? 'white' : '#9ca3af',
                border: 'none',
                borderRadius: '12px',
                padding: '12px 20px',
                fontSize: '14px',
                fontWeight: '500',
                cursor: (q || gradeFilter || roomFilter) ? 'pointer' : 'not-allowed',
                transition: 'all 0.2s ease',
                minWidth: '100px'
              }}
            >
              ล้างทั้งหมด
            </button>
          </div>

          {/* Filter Row */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr auto',
            gap: '12px',
            alignItems: 'center'
          }}>
            <div>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '4px'
              }}>
                กรองตามชั้นปี:
              </label>
              <select
                value={gradeFilter}
                onChange={(e) => setGradeFilter(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: '8px',
                  border: '1px solid rgba(30, 64, 175, 0.2)',
                  fontSize: '14px',
                  background: 'white',
                  cursor: 'pointer'
                }}
              >
                <option value="">ทุกชั้นปี</option>
                {availableGrades.map(grade => (
                  <option key={grade} value={grade}>{grade}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: '500',
                color: '#374151',
                marginBottom: '4px'
              }}>
                กรองตามห้อง:
              </label>
              <select
                value={roomFilter}
                onChange={(e) => setRoomFilter(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: '8px',
                  border: '1px solid rgba(30, 64, 175, 0.2)',
                  fontSize: '14px',
                  background: 'white',
                  cursor: 'pointer'
                }}
              >
                <option value="">ทุกห้อง</option>
                {availableRooms.map(room => (
                  <option key={room} value={room}>ห้อง {room}</option>
                ))}
              </select>
            </div>

            <div style={{
              fontSize: '12px',
              color: '#6b7280',
              textAlign: 'center',
              padding: '8px',
              marginTop: '16px'
            }}>
              <div>💡 เคล็ดลับ:</div>
              <div>• ค้นหาได้หลายคำ</div>
              <div>• กรองได้หลายเงื่อนไข</div>
            </div>
          </div>
        </div>

        {/* Summary and Pagination Info */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '16px',
          padding: '12px 16px',
          background: 'rgba(30, 64, 175, 0.05)',
          borderRadius: '12px',
          border: '1px solid rgba(30, 64, 175, 0.1)'
        }}>
          <div style={{
            fontSize: '14px',
            color: '#374151',
            fontWeight: '500'
          }}>
            แสดง {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, filtered.length)} จาก {filtered.length} รายการ
            {rows.length !== filtered.length && (
              <span style={{ color: '#6b7280', marginLeft: '8px' }}>
                (กรองจากทั้งหมด {rows.length} คน)
              </span>
            )}
          </div>
          {totalPages > 1 && (
            <div style={{
              fontSize: '14px',
              color: '#6b7280'
            }}>
              หน้า {currentPage} จาก {totalPages}
            </div>
          )}
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr auto', gap:'16px', marginBottom:'24px', alignItems:'center' }}>
          <button
            type="button"
            onClick={()=>setQ('')}
            style={{
              background: q ? 'linear-gradient(135deg, #6b7280, #4b5563)' : 'linear-gradient(135deg, #e5e7eb, #d1d5db)',
              border: 'none',
              borderRadius: '12px',
              padding: '12px 20px',
              color: q ? 'white' : '#6b7280',
              fontSize: '14px',
              fontWeight: '600',
              cursor: q ? 'pointer' : 'not-allowed',
              transition: 'all 0.2s ease',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
            }}
          >
            ล้างค้นหา
          </button>
        </div>

        <div style={{
          background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
          borderRadius: '16px',
          padding: '20px',
          border: '1px solid rgba(148, 163, 184, 0.2)'
        }}>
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
            <StudentTable
              data={paginatedData}
              dense
              onView={(row)=>{ setEditing({ ...row, readonly:true }); setShowForm(true); }}
              onEdit={(row)=>{ setEditing(row); setShowForm(true); }}
              onDelete={remove}
            />
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '8px',
              marginTop: '24px',
              padding: '16px',
              background: 'rgba(30, 64, 175, 0.02)',
              borderRadius: '12px',
              border: '1px solid rgba(30, 64, 175, 0.05)'
            }}>
              <button
                onClick={() => setCurrentPage(1)}
                disabled={currentPage === 1}
                style={{
                  padding: '8px 12px',
                  borderRadius: '8px',
                  border: '1px solid rgba(30, 64, 175, 0.2)',
                  background: currentPage === 1 ? '#f3f4f6' : 'white',
                  color: currentPage === 1 ? '#9ca3af' : '#374151',
                  cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                  fontSize: '14px'
                }}
              >
                หน้าแรก
              </button>

              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                style={{
                  padding: '8px 12px',
                  borderRadius: '8px',
                  border: '1px solid rgba(30, 64, 175, 0.2)',
                  background: currentPage === 1 ? '#f3f4f6' : 'white',
                  color: currentPage === 1 ? '#9ca3af' : '#374151',
                  cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                  fontSize: '14px'
                }}
              >
                ← ก่อนหน้า
              </button>

              {/* Page Numbers */}
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }

                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    style={{
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid rgba(30, 64, 175, 0.2)',
                      background: currentPage === pageNum
                        ? 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)'
                        : 'white',
                      color: currentPage === pageNum ? 'white' : '#374151',
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: currentPage === pageNum ? '600' : '400',
                      minWidth: '40px'
                    }}
                  >
                    {pageNum}
                  </button>
                );
              })}

              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                style={{
                  padding: '8px 12px',
                  borderRadius: '8px',
                  border: '1px solid rgba(30, 64, 175, 0.2)',
                  background: currentPage === totalPages ? '#f3f4f6' : 'white',
                  color: currentPage === totalPages ? '#9ca3af' : '#374151',
                  cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                  fontSize: '14px'
                }}
              >
                ถัดไป →
              </button>

              <button
                onClick={() => setCurrentPage(totalPages)}
                disabled={currentPage === totalPages}
                style={{
                  padding: '8px 12px',
                  borderRadius: '8px',
                  border: '1px solid rgba(30, 64, 175, 0.2)',
                  background: currentPage === totalPages ? '#f3f4f6' : 'white',
                  color: currentPage === totalPages ? '#9ca3af' : '#374151',
                  cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                  fontSize: '14px'
                }}
              >
                หน้าสุดท้าย
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ฟอร์มแบบ Popup */}
      {showForm && (
        <CommonModal
          open={showForm}
          title={
            editing?.readonly ? 'ข้อมูลนักเรียน'
            : editing?.id ? 'แก้ไขนักเรียน'
            : 'เพิ่มนักเรียน'
          }
          onClose={()=>{ setShowForm(false); setEditing(null); }}
          actions={<Button variant="secondary" onClick={()=>{ setShowForm(false); setEditing(null); }}>ปิด</Button>}
        >
          {editing?.readonly ? (
            <div style={{ display:'grid', gridTemplateColumns:'1fr 2fr', gap:8 }}>
              {[
                ['เลขบัตรประชาชน','national_id'],
                ['รหัสนักเรียน','student_id'],
                ['คำนำหน้า','prefix'],
                ['ชื่อ','first_name'],
                ['นามสกุล','last_name'],
                ['วันเกิด','birth_date'],
                ['ระดับการศึกษา','education_stage'],
                ['ชั้น','grade'],
                ['ห้อง','room'],
                ['ที่อยู่','address'],
                ['เบอร์โทร','phone'],
                ['สถานะ','status'],
              ].map(([label,key])=>(
                <React.Fragment key={key}>
                  <div>{label}</div>
                  <div style={{ whiteSpace:key==='address'?'pre-wrap':'normal' }}>
                    {key === 'birth_date' && editing[key]
                      ? formatDateThai(editing[key])
                      : editing[key] ?? '-'
                    }
                  </div>
                </React.Fragment>
              ))}
            </div>
          ) : (
            <StudentForm
              initialValue={editing?.id ? editing : undefined}
              onSaved={editing?.id ? update : create}
              onCancel={()=>{ setShowForm(false); setEditing(null); }}
            />
          )}
        </CommonModal>
      )}

      {showImport && (
        <ImportStudentsDialog
          open={showImport}
          onClose={()=>setShowImport(false)}
          onImported={async (list)=>{
            try {
              for (const r of list) {
                // สร้างทีละรายการ; ถ้าบางแถวพังจะ throw — จะไปเข้า catch ด้านล่าง
                await StudentApi.create(r);
              }
              toast({ title:'สำเร็จ', message:`นำเข้าแล้ว ${list.length} รายการ`, variant:'success' });
              setShowImport(false);
              await reload();
            } catch (err) {
              const msg = err?.payload?.error || err?.message || 'นำเข้าไม่สำเร็จ';
              toast({ title:'ผิดพลาด', message: msg, variant:'error' });
            }
          }}
        />
      )}
    </div>
  );
}