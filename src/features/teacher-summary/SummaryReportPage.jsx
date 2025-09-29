// src/features/summary/SummaryReportPage.jsx
import React, { useEffect, useMemo, useState } from 'react';
import Page from '../../components/ui/Page.jsx';
import Card from '../../components/ui/Card.jsx';
import { Input, Label, Button } from '../../components/ui/Controls.jsx';
import { getSummary } from './summaryApi.js';
import { fetchMe } from '../auth/authApi.js';
import { listStudents } from '../dashboard/dashboardApi.js';

/* -------------------- helpers -------------------- */
function parseClass(code = '') {
  const m = String(code).match(/(\d+)\s*\/\s*(\d+)/);
  if (!m) return null;
  return { grade: Number(m[1]), room: Number(m[2]) };
}
function filterByClass(list = [], code = '') {
  const pr = parseClass(code);
  if (!pr) return list;
  return list.filter(s => Number(s.grade) === pr.grade && Number(s.room) === pr.room);
}
/* dd/mm/yyyy (เลี่ยง monthsShort ที่ไม่ใช้) */
function thaiDateShort(ymd) {
  if (!ymd) return '—';
  const d = new Date(ymd + 'T00:00:00');
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export default function SummaryReportPage() {
  // ผู้ใช้ + ห้องเรียน
  const [classroom, setClassroom] = useState('');
  const [classOptions, setClassOptions] = useState([]);

  // รายชื่อนักเรียน (ไว้ใช้กรองตอนส่งออก)
  const [students, setStudents] = useState([]);
  const [classStudents, setClassStudents] = useState([]);

  // ฟิลเตอร์
  const [query, setQuery] = useState('');
  const [datePivot, setDatePivot] = useState(() => new Date().toISOString().slice(0, 10));
  const [studentId, setStudentId] = useState('ALL');
  const [checked, setChecked] = useState({
    'เข้า': true,
    'ออก': true,
    'มาสาย': true,
    'ขาด': true,
    'ลากิจ': true,
    'ลาป่วย': true,
  });

  // โหลดข้อมูลเริ่มต้น
  useEffect(() => {
    (async () => {
      const meRes = await fetchMe();
      const list = Array.isArray(meRes?.classrooms) ? meRes.classrooms : [];
      if (list.length) {
        // ✅ ใช้ comparator ที่อ้างทั้ง a และ b เพื่อลด warning no-unused-vars
        const roleWeight = (r) => (String(r.role || '').toLowerCase() === 'main' ? 0 : 1);
        const sorted = [...list].sort((a, b) => roleWeight(a) - roleWeight(b));
        const opts = sorted.map(c => ({
          value: c.code,
          label: `${c.code}${(c.role || '') === 'main' ? ' (ประจำหลัก)' : ' (ประจำรอง)'}`
        }));
        setClassOptions(opts);
        setClassroom(prev => prev || (sorted[0]?.code || ''));
      } else {
        const code = meRes?.homeroom?.code || '';
        setClassOptions(code ? [{ value: code, label: code }] : []);
        setClassroom(code);
      }
    })();
  }, []);

  // โหลดรายชื่อนักเรียนเมื่อเปลี่ยนห้อง
  useEffect(() => {
    (async () => {
      try {
        console.log('🔍 Summary: Calling listStudents');
        const response = await listStudents();
        console.log('👥 Summary: Students API Response:', response);
        // ตรวจสอบ response structure และแปลงให้เป็น array
        const all = Array.isArray(response) ? response : 
                    (response?.data && Array.isArray(response.data)) ? response.data :
                    (response?.students && Array.isArray(response.students)) ? response.students : [];
        console.log('👥 Summary: Processed students data:', all);
        setStudents(all);
        setClassStudents(filterByClass(all, classroom));
        setStudentId('ALL');
      } catch (error) {
        console.error('❌ Summary: Error loading students:', error);
        setStudents([]);
        setClassStudents([]);
      }
    })();
  }, [classroom]);

  // ช่วงวันที่ (รายวันอิง datePivot)
  const range = useMemo(() => ({ start: datePivot, end: datePivot }), [datePivot]);

  // รวมพารามิเตอร์ส่งออก
  const buildParams = () => {
    const idsInClass = new Set(Array.isArray(classStudents) ? classStudents.map(s => s.id) : []);
    const statuses = Object.entries(checked).filter(([, v]) => v).map(([k]) => k);
    return {
      start: range.start,
      end: range.end,
      statuses,
      studentId: studentId === 'ALL' ? undefined : Number(studentId),
      classIds: idsInClass,
      q: query,
    };
  };

  // เตรียมข้อมูลใช้ส่งออก (ไม่แสดงตัวอย่าง)
  async function queryDataForExport() {
    const params = buildParams();
    console.log('🔍 Summary: Calling getSummary with params:', {
      date_from: params.start,
      date_to: params.end,
      student_id: params.studentId,
      statuses: params.statuses,
      q: params.q,
    });
    const logs = await getSummary({
      date_from: params.start,
      date_to: params.end,
      student_id: params.studentId,
      statuses: params.statuses,
      q: params.q,
    });
    console.log('📊 Summary: getSummary API Response:', logs);

    const ids = params.classIds;
    const filtered = Array.isArray(logs) ? logs.filter(l => ids.has(l.student_id)) : [];

    const smap = new Map(Array.isArray(students) ? students.map(s => [s.id, s]) : []);
    return Array.isArray(filtered) ? filtered.map(r => {
      const s = smap.get(r.student_id);
      return {
        code: s?.code || r.student_id,
        student: s?.full_name || `${s?.first_name || ''} ${s?.last_name || ''}`.trim(),
        classroom: s ? `${s.grade}/${s.room}` : '',
        date: thaiDateShort(r.date),
        time: r.time,
        status: r.status,
        note: r.status === 'ขาด' ? 'ไม่มาเรียน' : (r.note || ''),
        operator: r.operator || r.byName || '',
      };
    }) : [];
  }

  // ส่งออก CSV
  async function handleExportCSV() {
    const rows = await queryDataForExport();
    const header = ['รหัส', 'ชื่อ–สกุล', 'ห้องเรียน', 'วันที่', 'เวลา', 'สถานะ', 'หมายเหตุ', 'ผู้ดำเนินการ'];
    const csv = [
      '\ufeff' + header.join(','),
      ...rows.map(r =>
        [r.code, r.student, r.classroom, r.date, r.time, r.status, (r.note || '').replace(/,/g, ' '), (r.operator || '').replace(/,/g, ' ')].join(',')
      ),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `รายงานการมาเรียน_${classroom || 'ทุกห้อง'}_${range.start}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // ส่งออก XLSX แบบง่าย (CSV → .xlsx)
  async function handleExportXLSX() {
    const rows = await queryDataForExport();
    const header = ['รหัส', 'ชื่อ–สกุล', 'ห้องเรียน', 'วันที่', 'เวลา', 'สถานะ', 'หมายเหตุ', 'ผู้ดำเนินการ'];
    const csv = [
      '\ufeff' + header.join(','),
      ...rows.map(r =>
        [r.code, r.student, r.classroom, r.date, r.time, r.status, (r.note || '').replace(/,/g, ' '), (r.operator || '').replace(/,/g, ' ')].join(',')
      ),
    ].join('\n');

    const blob = new Blob([csv], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `รายงานการมาเรียน_${classroom || 'ทุกห้อง'}_${range.start}.xlsx`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const studentOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    const ids = new Set(Array.isArray(classStudents) ? classStudents.map(s => s.id) : []);
    
    if (!Array.isArray(students)) {
      return [];
    }
    
    return students
      .filter(s => ids.has(s.id))
      .filter(s => {
        if (!q) return true;
        const full = (s.full_name || `${s.first_name || ''} ${s.last_name || ''}`).toLowerCase();
        return full.includes(q) || String(s.code || '').includes(q);
      })
      .map(s => ({
        value: String(s.id),
        label: `${s.code || s.id} • ${s.full_name || `${s.first_name || ''} ${s.last_name || ''}`.trim()}`
      }));
  }, [students, classStudents, query]);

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
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>📊</div>
          <h1 style={{
            margin: '0 0 12px 0',
            color: 'white',
            fontSize: '32px',
            fontWeight: '800',
            textShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
            letterSpacing: '-0.02em'
          }}>
            สรุปรายงาน
          </h1>
          <p style={{
            margin: 0,
            color: 'rgba(255, 255, 255, 0.95)',
            fontSize: '18px',
            fontWeight: '500',
            textShadow: '0 1px 2px rgba(0, 0, 0, 0.1)'
          }}>
            ส่งออกข้อมูลการเข้าเรียนของนักเรียน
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

      {/* Enhanced Filter Form - Teacher Theme */}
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
          เงื่อนไขการส่งออกข้อมูล
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginBottom: '20px' }}>
          <div style={{ gridColumn: '1 / -1' }}>
            <Label htmlFor="summary-search">ค้นหา (รหัสนักเรียน / ชื่อ–สกุล)</Label>
            <Input
              id="summary-search"
              name="summary-search"
              placeholder="เช่น 10023, เด็กชาย หมายเลข 5"
              value={query}
              onChange={e => setQuery(e.target.value)}
              autoComplete="off"
              style={{
                borderRadius: '12px',
                border: '2px solid rgba(14, 165, 233, 0.15)',
                padding: '12px 16px'
              }}
            />
          </div>

          <div>
            <Label htmlFor="summary-date-pivot">เลือกวันอ้างอิง</Label>
            <Input
              id="summary-date-pivot"
              name="summary-date-pivot"
              type="date"
              value={datePivot}
              onChange={e => setDatePivot(e.target.value)}
              style={{
                borderRadius: '12px',
                border: '2px solid rgba(14, 165, 233, 0.15)',
                padding: '12px 16px'
              }}
            />
            <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
              ช่วงอัตโนมัติ: {range.start} → {range.end} ({thaiDateShort(range.start)})
            </div>
          </div>

          <div>
            <Label htmlFor="summary-classroom">ห้องเรียน</Label>
            <select
              id="summary-classroom"
              name="summary-classroom"
              className="input"
              value={classroom}
              onChange={e => setClassroom(e.target.value)}
              style={{
                width: '100%',
                borderRadius: '12px',
                border: '2px solid rgba(14, 165, 233, 0.15)',
                padding: '12px 16px',
                fontSize: '14px'
              }}
            >
              {classOptions.length === 0
                ? <option value="">— ไม่มีข้อมูลห้อง —</option>
                : classOptions.map(op => <option key={op.value} value={op.value}>{op.label}</option>)
              }
            </select>
            <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
              รองรับห้องหลัก/ห้องรอง หากมี
            </div>
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <Label htmlFor="summary-student">นักเรียน</Label>
            <select
              id="summary-student"
              name="summary-student"
              className="input"
              value={studentId}
              onChange={e => setStudentId(e.target.value)}
              style={{
                width: '100%',
                borderRadius: '12px',
                border: '2px solid rgba(14, 165, 233, 0.15)',
                padding: '12px 16px',
                fontSize: '14px'
              }}
            >
              <option value="ALL">— ทั้งหมด —</option>
              {!Array.isArray(students) || students.length === 0 ? (
                <option disabled>
                  {Array.isArray(students) && students.length === 0 ? 'ไม่พบรายชื่อนักเรียน' : 'กำลังโหลดรายชื่อนักเรียน...'}
                </option>
              ) : (
                studentOptions.map(op => <option key={op.value} value={op.value}>{op.label}</option>)
              )}
            </select>
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <Label>สถานะ</Label>
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: '8px' }}>
              {Object.keys(checked).map(k => (
                <label key={k} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 12px',
                  background: checked[k] ? 'rgba(5, 150, 105, 0.1)' : 'rgba(255, 255, 255, 0.8)',
                  borderRadius: '8px',
                  border: `1px solid ${checked[k] ? '#059669' : '#e5e7eb'}`,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}>
                  <input
                    type="checkbox"
                    checked={checked[k]}
                    onChange={e => setChecked(prev => ({ ...prev, [k]: e.target.checked }))}
                    style={{ margin: 0 }}
                  />
                  <span style={{ fontSize: '14px', fontWeight: '500' }}>{k}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Export Actions - Teacher Theme */}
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
          }}>📤</span>
          ส่งออกข้อมูล
        </h3>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: '16px' }}>
          <button
            onClick={handleExportCSV}
            style={{
              background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 25%, #059669 75%, #047857 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              padding: '12px 24px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
              boxShadow: '0 2px 8px rgba(14, 165, 233, 0.2)'
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-2px) scale(1.02)';
              e.target.style.boxShadow = '0 4px 15px rgba(14, 165, 233, 0.3)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0) scale(1)';
              e.target.style.boxShadow = '0 2px 8px rgba(14, 165, 233, 0.2)';
            }}
          >
            <span>📄</span>
            ส่งออก .csv
          </button>

          <button
            onClick={handleExportXLSX}
            style={{
              background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 25%, #059669 75%, #047857 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              padding: '12px 24px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
              boxShadow: '0 2px 8px rgba(14, 165, 233, 0.2)'
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-2px) scale(1.02)';
              e.target.style.boxShadow = '0 4px 15px rgba(14, 165, 233, 0.3)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0) scale(1)';
              e.target.style.boxShadow = '0 2px 8px rgba(14, 165, 233, 0.2)';
            }}
          >
            <span>📊</span>
            ส่งออก .xlsx
          </button>
        </div>

        <div style={{
          background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
          borderRadius: '12px',
          padding: '16px',
          border: '1px solid rgba(148, 163, 184, 0.2)',
          fontSize: '14px',
          color: '#6b7280'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span style={{ fontSize: '16px' }}>💡</span>
            <span style={{ fontWeight: '600' }}>หมายเหตุ:</span>
          </div>
          ระบบจะส่งออกข้อมูลตามเงื่อนไขด้านบนโดยไม่แสดงตัวอย่างบนหน้าเว็บ
        </div>
      </div>
    </div>
  );
}