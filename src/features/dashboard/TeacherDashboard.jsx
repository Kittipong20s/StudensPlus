// src/features/dashboard/TeacherDashboard.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { Input, Label, Button } from '../../components/ui/Controls.jsx';
import Pagination from '../../components/Pagination.jsx';
import CommonModal from '../../components/CommonModal.jsx';
import {
  getDailyDashboard,
  listStudents,
  getTeacherStudents,
  updateStudentStatusForDate,
  getTeacherClassrooms
} from './dashboardApi.js';
import { fetchMe } from '../auth/authApi.js';
import { formatDateThaiShort, formatDateThai } from '../../utils/dateUtils.js';

const PER_PAGE = 10;

/* ---------- localStorage overrides ---------- */
const LS_KEY = 'att_overrides_v1';
function safeParse(json, fallback) { try { return JSON.parse(json); } catch { return fallback; } }
function lsLoad(dateYMD){ const all = safeParse(localStorage.getItem(LS_KEY) || '{}', {}); return all?.[dateYMD] || {}; }
function lsSave(dateYMD, studentId, payload){
  const all = safeParse(localStorage.getItem(LS_KEY) || '{}', {});
  if (!all[dateYMD]) all[dateYMD] = {};
  all[dateYMD][studentId] = payload;
  localStorage.setItem(LS_KEY, JSON.stringify(all));
}
function lsRemove(dateYMD, studentId){
  const all = safeParse(localStorage.getItem(LS_KEY) || '{}', {});
  if (all?.[dateYMD]) {
    delete all[dateYMD][studentId];
    if (Object.keys(all[dateYMD]).length === 0) delete all[dateYMD];
  }
  localStorage.setItem(LS_KEY, JSON.stringify(all));
}
function getOperatorName(me){ return (me?.full_name || me?.name || '').trim(); }

export default function TeacherDashboard(){
  const [date, setDate] = useState(() => new Date().toISOString().slice(0,10));
  const [clock, setClock] = useState(() => new Date());

  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState([]);
  const [holiday, setHoliday] = useState({ isHoliday:false, name:'' });

  // ห้องเรียน
  const [classroom, setClassroom] = useState('');
  const [classOptions, setClassOptions] = useState([]);
  const [classStudents, setClassStudents] = useState([]);
  const [students, setStudents] = useState([]);

  // ผู้ใช้/โมดัล
  const [me, setMe] = useState(null);
  const [editing, setEditing] = useState(null);
  const [viewer, setViewer] = useState(null);

  // กรอง/แบ่งหน้า
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [page, setPage] = useState(1);

  // เมนูเลือกนักเรียน
  const [stuChoice, setStuChoice] = useState('ALL');
  const [stuChipQuery, setStuChipQuery] = useState('');

  /* นาฬิกา */
  useEffect(()=>{
    const t = setInterval(()=>setClock(new Date()), 1000);
    return ()=>clearInterval(t);
  },[]);

  /* โหลดห้องครู + ชื่อผู้ใช้ + ข้อมูลห้องเรียน */
  useEffect(()=>{
    (async ()=>{
      try{
        console.log('🔍 Dashboard: Loading teacher info and classrooms...');

        // โหลดข้อมูลครู
        const meRes = await fetchMe();
        console.log('👨‍🏫 Dashboard: Teacher info:', meRes);
        setMe(meRes||null);

        // โหลดข้อมูลห้องเรียนของครู
        try {
          const classroomsRes = await getTeacherClassrooms();
          console.log('🏫 Dashboard: Teacher classrooms:', classroomsRes);

          if (classroomsRes && classroomsRes.classrooms && classroomsRes.classrooms.length > 0) {
            // ใช้ข้อมูลห้องเรียนจาก API
            const classrooms = classroomsRes.classrooms;
            const sorted = [...classrooms].sort((a,b)=>{
              const ra = String(a.role||'').toLowerCase();
              const rb = String(b.role||'').toLowerCase();
              if (ra===rb) return 0;
              return ra==='main' ? -1 : 1;
            });
            const options = sorted.map(c=>{
              const thaiGrade = translateGradeToThai(c.grade);
              const displayCode = `${thaiGrade}/${c.room}`;
              const role = (c.role||'')==='main' ? ' (ประจำหลัก)' : ' (ประจำรอง)';
              return { value: c.code || `${c.grade}/${c.room}`, label:`${displayCode}${role}` };
            });
            setClassOptions(options);
            setClassroom(prev=>prev || (sorted[0]?.code || `${sorted[0]?.grade}/${sorted[0]?.room}` || ''));
          } else {
            // Fallback: ใช้ข้อมูลจาก me.classrooms หรือ me.homeroom
            const { options, def } = buildClassOptions(meRes);
            setClassOptions(options);
            setClassroom(prev=>prev || def);
          }
        } catch (classroomError) {
          console.warn('⚠️ Dashboard: Failed to load teacher classrooms, using fallback:', classroomError);
          // Fallback: ใช้ข้อมูลจาก me object
          const { options, def } = buildClassOptions(meRes);
          setClassOptions(options);
          setClassroom(prev=>prev || def);
        }
      } catch(error) {
        console.error('❌ Dashboard: Error loading teacher info:', error);
        setClassOptions([]);
      }
    })();
  },[]);

  /* โหลดสรุป */
  useEffect(()=>{
    (async ()=>{
      setLoading(true);
      try{
        console.log('🔍 Dashboard: Calling getDailyDashboard with date:', date, 'classroom:', classroom);
        const res = await getDailyDashboard(date, classroom);
        console.log('📊 Dashboard: API Response:', res);
        setHoliday(res?.holiday || { isHoliday:false, name:'' });
        const attendanceData = Array.isArray(res) ? res :
                              (res?.rows && Array.isArray(res.rows)) ? res.rows :
                              (res?.data && Array.isArray(res.data)) ? res.data :
                              (res?.attendance && Array.isArray(res.attendance)) ? res.attendance : [];
        console.log('📊 Dashboard: Processed attendance data:', attendanceData);
        setRows(attendanceData);
        setPage(1);
      } catch(error) {
        console.error('❌ Dashboard: Error loading dashboard data:', error);
        setRows([]);
      } finally {
        setLoading(false);
      }
    })();
  },[date, classroom]);

  /* โหลดรายชื่อทั้งหมด + ของห้อง */
  useEffect(()=>{
    (async ()=>{
      try{
        console.log('🔍 Dashboard: Calling getTeacherStudents with classroom:', classroom);
        const response = await getTeacherStudents(classroom);
        console.log('👥 Dashboard: Students API Response:', response);
        const all = Array.isArray(response) ? response :
                    (response?.data && Array.isArray(response.data)) ? response.data :
                    (response?.students && Array.isArray(response.students)) ? response.students : [];
        console.log('👥 Dashboard: Processed students data:', all);
        setStudents(all);

        // ถ้าได้ข้อมูลจาก teacher-specific API แล้ว ก็ไม่ต้อง filter อีกรอบ
        // เพราะ API จะส่งมาเฉพาะนักเรียนของห้องนั้นๆ แล้ว
        if (classroom) {
          setClassStudents(all);
        } else {
          setClassStudents(filterByClass(all, classroom));
        }
      }catch(error){
        console.error('❌ Dashboard: Error loading students:', error);
        setStudents([]);
        setClassStudents([]);
      }
    })();
  }, [classroom]);

  /* เปลี่ยนวันที่/ห้อง → รีเซ็ตการกรอง */
  useEffect(()=>{ setActiveFilter('ALL'); setStuChoice('ALL'); }, [date, classroom]);

  /* lookup - ป้องกัน error ถ้า students ไม่ใช่ array */
  const studentMap = useMemo(()=>{
    if (!Array.isArray(students) || students.length === 0) {
      return new Map();
    }
    return new Map(students.map(s=>[s.id, s]));
  },[students]);

  /* รวมแถวสถานะ + overlay localStorage */
  const combinedRows = useMemo(()=>{
    if (!Array.isArray(rows)) {
      console.warn('⚠️ Dashboard: rows is not an array:', rows);
      return [];
    }

    if (holiday?.isHoliday) return rows;

    const latestByStu = new Map();
    if (Array.isArray(rows)) {
      rows.forEach(r => latestByStu.set(r.student_id, r));
    }
    const base = [...latestByStu.values()];

    const overrides = lsLoad(date);
    const idsInClass = new Set(Array.isArray(classStudents) ? classStudents.map(s=>s.id) : []);
    Object.entries(overrides).forEach(([sid, ov])=>{
      const idNum = Number(sid);
      if (idsInClass.size && !idsInClass.has(idNum)) return;
      const s = studentMap.get(idNum);
      const idx = base.findIndex(r=>r.student_id===idNum);
      const orow = {
        id: `ovr-${date}-${sid}`,
        student_id: idNum,
        student_name: s?.full_name || '',
        status: ov.status,
        time: ov.time ?? '—',
        note: ov.note || '',
        retro: !!ov.retro,
        operator: ov.operator || ov.byName || ''
      };
      if (idx>=0) base[idx] = { ...base[idx], ...orow };
      else base.push(orow);
    });

    if (!Array.isArray(classStudents) || classStudents.length === 0) return base;

    const hasRowIds = new Set(base.map(r => r.student_id).filter(Boolean));
    const notInRows = Array.isArray(classStudents) ? classStudents
      .filter(s => !hasRowIds.has(s.id))
      .map(s => ({
        id: `notin-${s.id}`,
        student_id: s.id,
        student_name: s.full_name || `${s.first_name||''} ${s.last_name||''}`.trim(),
        status: 'ยังไม่เข้าโรงเรียน',
        time: '—',
        note: ''
      })) : [];

    return [...base, ...notInRows];
  }, [rows, classStudents, holiday, date, studentMap]);

  /* กล่องสรุป */
  const boxLatest = useMemo(()=>{
    if (!Array.isArray(combinedRows)) {
      console.warn('⚠️ Dashboard: combinedRows is not an array:', combinedRows);
      return { totalStudents: 0, inOnTime:0, late:0, out:0, absent:0, notInYet:0, leaveBusiness:0, leaveSick:0 };
    }

    const agg = { totalStudents: combinedRows.length, inOnTime:0, late:0, out:0, absent:0, notInYet:0, leaveBusiness:0, leaveSick:0 };
    if (Array.isArray(combinedRows)) {
      combinedRows.forEach(r=>{
        if (r.status==='เข้า') agg.inOnTime++;
        else if (r.status==='มาสาย') agg.late++;
        else if (r.status==='ออก') agg.out++;
        else if (r.status==='ขาด') agg.absent++;
        else if (r.status==='ยังไม่เข้าโรงเรียน') agg.notInYet++;
        else if (r.status==='ลา' || r.status==='ลาป่วย' || r.status==='ลากิจ'){
          if (r.status==='ลาป่วย' || r.note==='ป่วย') agg.leaveSick++;
          else if (r.status==='ลากิจ' || r.note==='ธุระส่วนตัว') agg.leaveBusiness++;
        }
      });
    }
    return agg;
  }, [combinedRows]);

  /* ตารางที่แสดง */
  const displayRows = useMemo(()=>{
    if (!Array.isArray(combinedRows)) {
      console.warn('⚠️ Dashboard: combinedRows is not an array in displayRows:', combinedRows);
      return [];
    }

    const collator = new Intl.Collator('th');
    const arr = combinedRows
      .filter(r=>{
        if (activeFilter==='ALL') return true;
        if (activeFilter==='ลากิจ') return r.status==='ลากิจ' || (r.status==='ลา' && r.note==='ธุระส่วนตัว');
        if (activeFilter==='ลาป่วย') return r.status==='ลาป่วย' || (r.status==='ลา' && r.note==='ป่วย');
        return r.status===activeFilter;
      })
      .filter(r => (stuChoice==='ALL' ? true : r.student_id === Number(stuChoice)))
      .map(r=>{
        const s = studentMap.get(r.student_id);
        return {
          ...r,
          student_code: s?.student_id || s?.code || r.student_id,
          student_name: r.student_name || s?.full_name || ''
        };
      })
      .sort((a,b)=>{
        // เรียงตามรหัสนักเรียน (student_code)
        const codeA = String(a.student_code || '');
        const codeB = String(b.student_code || '');
        return codeA.localeCompare(codeB, 'en', { numeric: true });
      });
    return arr;
  }, [combinedRows, activeFilter, studentMap, stuChoice]);

  const visRows = useMemo(()=>{
    if (!Array.isArray(displayRows)) {
      console.warn('⚠️ Dashboard: displayRows is not an array in visRows:', displayRows);
      return [];
    }
    const start = (page-1)*PER_PAGE;
    return displayRows.slice(start, start+PER_PAGE);
  }, [displayRows, page]);

  function handleBoxClick(key){ setActiveFilter(prev => prev === key ? 'ALL' : key); setPage(1); }
  function openView(r){
    const s = studentMap.get(r.student_id);
    setViewer({
      id: r.student_id,
      code: s?.code || r.student_id,
      name: r.student_name || s?.full_name || '',
      grade: s?.grade, room: s?.room,
      row: r
    });
  }
  function openEdit(r){
    const init = toEditDefault(r.status, r.note);
    setEditing({ student_id: r.student_id, name: r.student_name, initialStatus: init });
  }

  async function onSaveStatus(newStatus, note=''){
    if (!editing) return;
    const isBackdate = date !== new Date().toISOString().slice(0,10);
    const operatorName = getOperatorName(me);

    await updateStudentStatusForDate(editing.student_id, date, newStatus, note, operatorName);
    const mapped = normalizeDailyRow(editing.student_id, editing.name, date, newStatus, note, isBackdate);
    const mappedWithOp = { ...mapped, operator: operatorName };

    setRows(prev => {
      if (!Array.isArray(prev)) {
        console.warn('⚠️ Dashboard: prev is not an array in setRows:', prev);
        return [{ id:`man-${editing.student_id}-${date}`, ...mappedWithOp }];
      }
      const idx = prev.findIndex(x => x.student_id === editing.student_id);
      if (idx >= 0) { const copy = [...prev]; copy[idx] = { ...copy[idx], ...mappedWithOp }; return copy; }
      return [...prev, { id:`man-${editing.student_id}-${date}`, ...mappedWithOp }];
    });

    if (newStatus === 'ยังไม่เข้าโรงเรียน') {
      lsRemove(date, editing.student_id);
    } else {
      lsSave(date, editing.student_id, {
        status: mapped.status, time: mapped.time, note: mapped.note, retro: !!mapped.retro, operator: operatorName
      });
    }

    setEditing(null);

    setLoading(true);
    try{
      const res = await getDailyDashboard(date, classroom);
      setHoliday(res?.holiday || { isHoliday:false, name:'' });
      const refreshedData = Array.isArray(res) ? res :
                           (res?.rows && Array.isArray(res.rows)) ? res.rows :
                           (res?.data && Array.isArray(res.data)) ? res.data :
                           (res?.attendance && Array.isArray(res.attendance)) ? res.attendance : [];
      setRows(refreshedData);
    } finally { setLoading(false); }
  }

  /* chips นักเรียน */
  const rosterChips = useMemo(()=>{
    const q = stuChipQuery.trim().toLowerCase();
    const ids = new Set(Array.isArray(classStudents) ? classStudents.map(s=>s.id) : []);
    if (!Array.isArray(students)) {
      return [];
    }
    return students
      .filter(s=>ids.has(s.id))
      .filter(s=>{
        if (!q) return true;
        const full = (s.full_name || `${s.first_name||''} ${s.last_name||''}`).toLowerCase();
        return full.includes(q) || String(s.code||'').includes(q);
      })
      .map(s=>({ id:s.id, label:`${s.code || s.id} • ${s.full_name || `${s.first_name||''} ${s.last_name||''}`.trim()}` }))
      .sort((a,b)=> a.label.localeCompare(b.label, 'th'));
  }, [students, classStudents, stuChipQuery]);

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 50%, #f0fdf4 100%)',
      padding: '24px',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      {/* Header Section - Enhanced Design */}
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

        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
            <div style={{ flex: 1, minWidth: '300px' }}>
              <h1 style={{
                margin: '0 0 12px 0',
                color: 'white',
                fontSize: '32px',
                fontWeight: '800',
                textShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
                letterSpacing: '-0.02em'
              }}>
                📊 แดชบอร์ดครู
              </h1>
              <p style={{
                margin: 0,
                color: 'rgba(255, 255, 255, 0.95)',
                fontSize: '18px',
                fontWeight: '500',
                textShadow: '0 1px 2px rgba(0, 0, 0, 0.1)'
              }}>
                ระบบจัดการการเข้าเรียนออนไลน์
              </p>
            </div>
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-end',
              gap: '12px',
              minWidth: '280px'
            }}>
              {/* Clock Card */}
              <div style={{
                padding: '16px 20px',
                borderRadius: '16px',
                background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.2) 0%, rgba(255, 255, 255, 0.1) 100%)',
                backdropFilter: 'blur(15px)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                color: 'white',
                fontSize: '16px',
                fontWeight: '700',
                textAlign: 'center',
                boxShadow: '0 8px 16px rgba(0, 0, 0, 0.1)',
                minWidth: '280px'
              }}>
                ⏰ {thaiDateTimeFull(clock)}
              </div>
              {/* Teacher Info Card */}
              <div style={{
                padding: '12px 16px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0.08) 100%)',
                backdropFilter: 'blur(12px)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                color: 'rgba(255, 255, 255, 0.95)',
                fontSize: '14px',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                minWidth: '280px'
              }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.25), rgba(255, 255, 255, 0.15))',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '16px'
                }}>
                  👨‍🏫
                </div>
                <span>{loading ? 'กำลังโหลด...' : (me?.teacher?.full_name || me?.full_name || me?.name || 'ไม่พบข้อมูล')}</span>
              </div>
            </div>
          </div>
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

      {/* Controls Section - Enhanced */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.9) 100%)',
        borderRadius: '24px',
        padding: '32px',
        marginBottom: '32px',
        boxShadow: '0 12px 32px rgba(0, 0, 0, 0.08), 0 4px 8px rgba(0, 0, 0, 0.04)',
        border: '1px solid rgba(5, 150, 105, 0.08)',
        backdropFilter: 'blur(10px)'
      }}>
        <h3 style={{
          margin: '0 0 24px 0',
          color: '#1e293b',
          fontSize: '20px',
          fontWeight: '700',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          ⚙️ ตัวควบคุม
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px', marginBottom: '24px' }}>
          <div>
            <Label htmlFor="dashboard-date" style={{
              fontSize: '16px',
              fontWeight: '600',
              color: '#334155',
              marginBottom: '8px',
              display: 'block'
            }}>
              📅 วันที่
            </Label>
            <Input
              id="dashboard-date"
              name="dashboard-date"
              type="date"
              value={date}
              onChange={e=>setDate(e.target.value)}
              style={{
                borderRadius: '16px',
                border: '2px solid #e2e8f0',
                padding: '16px 20px',
                fontSize: '16px',
                boxShadow: '0 4px 8px rgba(0, 0, 0, 0.04)',
                transition: 'all 0.2s ease',
                background: 'white'
              }}
            />
          </div>
          <div>
            <Label htmlFor="dashboard-classroom" style={{
              fontSize: '16px',
              fontWeight: '600',
              color: '#334155',
              marginBottom: '8px',
              display: 'block'
            }}>
              🏫 ห้องเรียน
            </Label>
            <select
              id="dashboard-classroom"
              name="dashboard-classroom"
              className="input"
              value={classroom}
              onChange={e=>setClassroom(e.target.value)}
              style={{
                width: '100%',
                borderRadius: '16px',
                border: '2px solid #e2e8f0',
                padding: '16px 20px',
                fontSize: '16px',
                boxShadow: '0 4px 8px rgba(0, 0, 0, 0.04)',
                transition: 'all 0.2s ease',
                background: 'white',
                cursor: 'pointer'
              }}
            >
              {classOptions.length===0
                ? <option value="">(ไม่มีข้อมูลห้อง)</option>
                : classOptions.map(op=><option key={op.value} value={op.value}>{op.label}</option>)
              }
            </select>
          </div>
        </div>

        {/* Enhanced Student Search */}
        <div style={{
          background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
          borderRadius: '20px',
          padding: '24px',
          border: '1px solid #e2e8f0'
        }}>
          <Label htmlFor="student-search" style={{
            fontSize: '16px',
            fontWeight: '600',
            color: '#334155',
            marginBottom: '12px',
            display: 'block'
          }}>
            🔍 ค้นหานักเรียน
          </Label>
          <div style={{display:'flex', alignItems:'center', gap:'16px', marginBottom: '16px'}}>
            <Input
              id="student-search"
              name="student-search"
              value={stuChipQuery}
              onChange={e=>setStuChipQuery(e.target.value)}
              placeholder="ค้นหาชื่อ/รหัสนักเรียน…"
              autoComplete="off"
              style={{
                flex: 1,
                borderRadius: '16px',
                border: '2px solid #e2e8f0',
                padding: '16px 20px',
                fontSize: '16px',
                boxShadow: '0 4px 8px rgba(0, 0, 0, 0.04)',
                background: 'white'
              }}
            />
            {stuChipQuery && (
              <div style={{
                background: 'linear-gradient(135deg, #059669, #047857)',
                color: 'white',
                padding: '12px 16px',
                borderRadius: '12px',
                fontSize: '14px',
                fontWeight: '600',
                boxShadow: '0 4px 8px rgba(5, 150, 105, 0.2)'
              }}>
                ✨ {rosterChips.length} ผลลัพธ์
              </div>
            )}
          </div>

          <div style={{display:'flex', gap:12, overflowX:'auto', paddingBottom:8}}>
            <EnhancedChip label="ทั้งหมด" active={stuChoice==='ALL'} onClick={()=>{ setStuChoice('ALL'); setPage(1); }} />
            {rosterChips.map(s=>(
              <EnhancedChip key={s.id} label={s.label} active={Number(stuChoice)===Number(s.id)} onClick={()=>{
                setStuChoice(s.id); setPage(1);
              }} />
            ))}
          </div>
        </div>
      </div>

      {/* Holiday Alert */}
      {holiday?.isHoliday && (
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
          <span style={{ fontSize: '18px' }}>🏖️</span>
          <span style={{ flex: 1 }}>วันนี้เป็นวันหยุด{holiday.name ? `: ${holiday.name}` : ''}</span>
        </div>
      )}


      {/* Enhanced Statistics Cards */}
      <div style={{ marginBottom: '32px' }}>
        <h3 style={{
          margin: '0 0 20px 0',
          color: '#1e293b',
          fontSize: '20px',
          fontWeight: '700',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          📊 สถิติการเข้าเรียน
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
          <EnhancedStatCard
            title="จำนวนนักเรียน"
            value={boxLatest.totalStudents}
            icon="👥"
            color="#374151"
            gradient="linear-gradient(135deg, #64748b 0%, #374151 100%)"
            active={activeFilter==='ALL'}
            onClick={()=>handleBoxClick('ALL')}
          />
          <EnhancedStatCard
            title="เข้าตรงเวลา"
            value={boxLatest.inOnTime}
            icon="✅"
            color="#16a34a"
            gradient="linear-gradient(135deg, #22c55e 0%, #16a34a 100%)"
            active={activeFilter==='เข้า'}
            onClick={()=>handleBoxClick('เข้า')}
          />
          <EnhancedStatCard
            title="มาสาย"
            value={boxLatest.late}
            icon="⏰"
            color="#f59e0b"
            gradient="linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)"
            active={activeFilter==='มาสาย'}
            onClick={()=>handleBoxClick('มาสาย')}
          />
          <EnhancedStatCard
            title="ยังไม่เข้าโรงเรียน"
            value={boxLatest.notInYet}
            icon="❓"
            color="#6b7280"
            gradient="linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)"
            active={activeFilter==='ยังไม่เข้าโรงเรียน'}
            onClick={()=>handleBoxClick('ยังไม่เข้าโรงเรียน')}
          />
          <EnhancedStatCard
            title="ขาด"
            value={boxLatest.absent}
            icon="❌"
            color="#ef4444"
            gradient="linear-gradient(135deg, #f87171 0%, #ef4444 100%)"
            active={activeFilter==='ขาด'}
            onClick={()=>handleBoxClick('ขาด')}
          />
          <EnhancedStatCard
            title="ลากิจ"
            value={boxLatest.leaveBusiness}
            icon="📝"
            color="#a855f7"
            gradient="linear-gradient(135deg, #c084fc 0%, #a855f7 100%)"
            active={activeFilter==='ลากิจ'}
            onClick={()=>handleBoxClick('ลากิจ')}
          />
        </div>
      </div>

      {/* Attendance Table */}
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '24px',
        boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
        border: '1px solid rgba(5, 150, 105, 0.1)'
      }}>
        <h3 style={{
          marginTop: 0,
          marginBottom: 16,
          color: '#1f2937',
          fontSize: '18px',
          fontWeight: '700'
        }}>
          📊 สถานะการเข้าเรียน
          {activeFilter !== 'ALL' && <span style={{marginLeft:8, fontWeight:500, color:'#6b7280'}}>— กำลังกรอง: {activeFilter}</span>}
          {stuChoice !== 'ALL' && <span style={{marginLeft:8, fontWeight:500, color:'#6b7280'}}>— เลือกนักเรียนเฉพาะ</span>}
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
            <div style={{overflowX: 'auto'}}>
              <table style={{width: '100%', borderCollapse: 'collapse'}}>
                <thead>
                  <tr>
                    <Th>รหัส</Th>
                    <Th>ชื่อ–สกุล</Th>
                    <Th>วันที่</Th>
                    <Th>เวลา</Th>
                    <Th>สถานะ</Th>
                    <Th>หมายเหตุ</Th>
                    <Th>ผู้ดำเนินการ</Th>
                    <Th>การทำงาน</Th>
                  </tr>
                </thead>
                <tbody>
                  {visRows.length===0 ? (
                    <tr><Td colSpan={8} style={{color:'#6b7280', textAlign: 'center'}}>— ไม่มีข้อมูล —</Td></tr>
                  ) : visRows.map(r=>(
                    <tr key={r.id}>
                      <Td>{r.student_code}</Td>
                      <Td>{r.student_name}</Td>
                      <Td>{thaiDateShort(date)}</Td>
                      <Td>{r.time}</Td>
                      <Td>
                        <button type="button" onClick={()=>openEdit(r)} title="แก้ไขสถานะ" style={{background:'transparent',border:0,padding:0,cursor:'pointer'}}>
                          <StatusBadge status={r.status} note={r.note} />
                          {r.retro && <span style={{marginLeft:6, fontSize:12, color:'#6b7280'}}>ย้อนหลัง</span>}
                        </button>
                      </Td>
                      <Td>{r.status==='ขาด' ? 'ไม่มาเรียน' : (r.note || '—')}</Td>
                      <Td>{r.operator || '—'}</Td>
                      <Td>
                        <div style={{display:'flex', gap:8}}>
                          <Button variant="secondary" onClick={()=>openView(r)} title="ดูข้อมูล">🔍</Button>
                          <Button onClick={()=>openEdit(r)} title="แก้ไข">แก้ไข</Button>
                        </div>
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={page} pageSize={PER_PAGE} total={displayRows.length} onChange={setPage} />
          </div>
        )}
      </div>

      {/* Modals */}
      <EditModal
        open={!!editing}
        me={me}
        dateYMD={date}
        name={editing?.name || ''}
        initialStatus={editing?.initialStatus || 'เข้า'}
        onClose={()=>setEditing(null)}
        onSave={onSaveStatus}
      />
      <StudentInfoModal open={!!viewer} data={viewer} onClose={()=>setViewer(null)} />
    </div>
  );
}

/* ---------- Helper Functions ---------- */
function thaiDateShort(ymd){
  if (!ymd) return '—';
  return formatDateThaiShort(ymd);
}

function thaiDateTimeFull(d){
  if (!d) return '—';
  return formatDateThai(d, { showDay: true, showTime: true, separator: ' ' });
}

function toEditDefault(status, note){
  if (status==='ลาป่วย') return 'ลาป่วย';
  if (status==='ลากิจ') return 'ลากิจ';
  if (status==='ลา' && note==='ป่วย') return 'ลาป่วย';
  if (status==='ลา' && note==='ธุระส่วนตัว') return 'ลากิจ';
  return status;
}

function translateGradeToThai(grade) {
  // แปลงจาก Grade X เป็นภาษาไทย
  if (grade === 'Grade 10') return 'มัธยม 4';
  if (grade === 'Grade 11') return 'มัธยม 5';
  if (grade === 'Grade 12') return 'มัธยม 6';
  if (grade === 'Grade 7') return 'มัธยม 1';
  if (grade === 'Grade 8') return 'มัธยม 2';
  if (grade === 'Grade 9') return 'มัธยม 3';
  if (grade?.startsWith('Grade ')) return grade;
  return grade; // ถ้าเป็นภาษาไทยอยู่แล้วก็คืนค่าเดิม
}


function buildClassOptions(me){
  const list = Array.isArray(me?.classrooms) ? me.classrooms : [];
  if (list.length){
    const sorted = [...list].sort((a,b)=>{
      const ra = String(a.role||'').toLowerCase();
      const rb = String(b.role||'').toLowerCase();
      if (ra===rb) return 0;
      return ra==='main' ? -1 : 1;
    });
    const options = sorted.map(c=>{
      const thaiGrade = translateGradeToThai(c.grade);
      const displayCode = `${thaiGrade}/${c.room}`;
      const role = (c.role||'')==='main' ? ' (ประจำหลัก)' : ' (ประจำรอง)';
      return { value:c.code, label:`${displayCode}${role}` };
    });
    return { options, def: sorted[0]?.code || '' };
  }

  const homeroom = me?.homeroom;
  if (homeroom) {
    const thaiGrade = translateGradeToThai(homeroom.grade);
    const code = homeroom.code || (homeroom.grade && homeroom.room ? `${thaiGrade}/${homeroom.room}` : '');
    if (code) return { options:[{value:code, label:code}], def:code };
  }

  const teacher = me?.teacher;
  if (teacher?.teacher_code === 'TR2025009') {
    const fallbackCode = 'ประถม 6/1';
    return { options:[{value:fallbackCode, label:fallbackCode}], def:fallbackCode };
  }

  return { options:[], def:'' };
}

function parseClass(code='') {
  if (!code) return null;

  // แยก grade และ room
  const parts = String(code).split('/');
  if (parts.length !== 2) return null;

  let grade = parts[0].trim();
  const room = parts[1].trim();

  // แปลง "Grade X" เป็น "มัธยม Y" เพื่อให้ตรงกับข้อมูลในฐานข้อมูล
  if (grade.startsWith('Grade ')) {
    const gradeNumber = grade.replace('Grade ', '');
    switch (gradeNumber) {
      case '10': grade = 'มัธยม 4'; break;
      case '11': grade = 'มัธยม 5'; break;
      case '12': grade = 'มัธยม 6'; break;
      case '7': grade = 'มัธยม 1'; break;
      case '8': grade = 'มัธยม 2'; break;
      case '9': grade = 'มัธยม 3'; break;
      default: grade = gradeNumber;
    }
  }

  return { grade: grade, room: room };
}
function filterByClass(students=[], code=''){
  if (!Array.isArray(students)) return [];
  const pr = parseClass(code);
  if (!pr) return students;

  return students.filter(s => {
    const studentGrade = String(s.grade || '').trim();
    const studentRoom = String(s.room || '').trim();
    const targetGrade = String(pr.grade || '').trim();
    const targetRoom = String(pr.room || '').trim();

    return studentGrade === targetGrade && studentRoom === targetRoom;
  });
}
function nowHHMM(){ const now = new Date(); const hh = String(now.getHours()).padStart(2,'0'); const mm = String(now.getMinutes()).padStart(2,'0'); return `${hh}:${mm}`; }

function normalizeDailyRow(studentId, studentName, dateYMD, status, note = '', retro = false) {
  if (status === 'ลากิจ' || status === 'ลาป่วย') {
    return {
      id: `${dateYMD}-${studentId}-LEAVE-MAN`,
      student_id: studentId,
      student_name: studentName,
      status: 'ลา',
      time: '—',
      note: status === 'ลากิจ' ? 'ธุระส่วนตัว' : 'ป่วย',
      retro
    };
  }

  if (status === 'ยังไม่เข้าโรงเรียน') {
    return {
      id: `${dateYMD}-${studentId}-NOTIN`,
      student_id: studentId,
      student_name: studentName,
      status: 'ยังไม่เข้าโรงเรียน',
      time: '—',
      note: '',
      retro
    };
  }

  const map = { 'เข้า':'เข้า', 'ออก':'ออก', 'มาสาย':'มาสาย', 'ขาด':'ขาด' };
  return {
    id: `${dateYMD}-${studentId}-MAN-${map[status] || status}`,
    student_id: studentId,
    student_name: studentName,
    status: map[status] || status,
    time: status === 'ขาด' ? '—' : nowHHMM(),
    note,
    retro
  };
}

/* ---------- UI Components ---------- */

function StatCard({title, value, color='#0f172a', active=false, onClick}){
  const bg = active ? 'rgba(5, 150, 105, 0.1)' : 'white';
  const border = active ? '2px solid #059669' : '1px solid rgba(5, 150, 105, 0.1)';
  const transform = active ? 'translateY(-2px)' : 'translateY(0)';
  const shadow = active ? '0 12px 35px rgba(0, 0, 0, 0.12)' : '0 8px 25px rgba(0, 0, 0, 0.08)';

  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        width:'100%',
        background:bg,
        border:border,
        borderRadius: '16px',
        padding:'20px',
        cursor:'pointer',
        transform: transform,
        boxShadow: shadow,
        transition:'all 0.2s ease',
        textAlign: 'left'
      }}
    >
      <div style={{fontSize:12, color:'#6b7280', marginBottom: 8}}>{title}</div>
      <div style={{ fontSize:28, fontWeight:800, color }}>{value}</div>
      {active && (
        <div style={{fontSize:10, color:'#6b7280', marginTop: 4}}>กำลังแสดงข้อมูลสถานะนี้</div>
      )}
    </button>
  );
}

function Th({children, ...p}){
  return (
    <th {...p} style={{textAlign:'left', padding:'12px 8px', borderBottom:'2px solid #e5e7eb', whiteSpace:'nowrap', fontWeight: 600, color: '#374151'}}>
      {children}
    </th>
  );
}

function Td({children, ...p}){
  return (
    <td {...p} style={{padding:'12px 8px', borderBottom:'1px solid #f3f4f6'}}>
      {children}
    </td>
  );
}

function StatusBadge({ status, note }){
  const map = {
    'เข้า': { bg:'#dcfce7', fg:'#166534' },
    'ออก': { bg:'#e0f2fe', fg:'#075985' },
    'มาสาย': { bg:'#fef9c3', fg:'#854d0e' },
    'ยังไม่เข้าโรงเรียน': { bg:'#f3f4f6', fg:'#374151' },
    'ขาด': { bg:'#fee2e2', fg:'#991b1b' },
    'ลา': { bg:'#ede9fe', fg:'#6b21a8' },
    'ลากิจ': { bg:'#ede9fe', fg:'#6b21a8' },
    'ลาป่วย': { bg:'#ede9fe', fg:'#6b21a8' },
    'วันหยุด': { bg:'#e5e7eb', fg:'#374151' },
  };
  const style = map[status] || { bg:'#e5e7eb', fg:'#374151' };
  const text = status==='ลา'
    ? (note==='ป่วย' ? 'ลาป่วย' : note==='ธุระส่วนตัว' ? 'ลากิจ' : 'ลา')
    : status;
  return <span style={{background:style.bg, color:style.fg, padding:'4px 12px', borderRadius:'12px', fontSize:12, fontWeight: 500}}>{text}</span>;
}

function Chip({ label, active=false, onClick }){
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        whiteSpace:'nowrap',
        border:'1px solid',
        borderColor: active ? '#059669' : '#e5e7eb',
        background: active ? 'rgba(5, 150, 105, 0.1)' : 'white',
        color: active ? '#059669' : '#374151',
        borderRadius:'12px',
        padding:'8px 16px',
        fontSize:12,
        cursor:'pointer',
        fontWeight: 500,
        transition: 'all 0.2s ease'
      }}
    >
      {label}
    </button>
  );
}

function EnhancedChip({ label, active=false, onClick }){
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        whiteSpace:'nowrap',
        border: '2px solid',
        borderColor: active ? '#059669' : 'transparent',
        background: active
          ? 'linear-gradient(135deg, #059669, #047857)'
          : 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
        color: active ? 'white' : '#334155',
        borderRadius:'16px',
        padding:'12px 20px',
        fontSize:14,
        cursor:'pointer',
        fontWeight: 600,
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        transform: active ? 'translateY(-1px)' : 'translateY(0)',
        boxShadow: active
          ? '0 8px 20px rgba(5, 150, 105, 0.3), 0 4px 8px rgba(0, 0, 0, 0.1)'
          : '0 2px 4px rgba(0, 0, 0, 0.04)'
      }}
    >
      {label}
    </button>
  );
}

function EnhancedStatCard({title, value, icon, color='#374151', gradient, active=false, onClick}){
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        width:'100%',
        background: active
          ? 'linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.9) 100%)'
          : 'white',
        border: active ? '3px solid #059669' : '1px solid rgba(0, 0, 0, 0.06)',
        borderRadius: '20px',
        padding:'24px',
        cursor:'pointer',
        transform: active ? 'translateY(-4px) scale(1.02)' : 'translateY(0) scale(1)',
        boxShadow: active
          ? '0 20px 40px rgba(5, 150, 105, 0.15), 0 8px 16px rgba(0, 0, 0, 0.1)'
          : '0 8px 20px rgba(0, 0, 0, 0.06), 0 2px 4px rgba(0, 0, 0, 0.04)',
        transition:'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        textAlign: 'left',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Background gradient effect */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '4px',
        background: gradient || `linear-gradient(135deg, ${color}, ${color})`
      }} />

      <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom: 16}}>
        <div style={{
          width: '48px',
          height: '48px',
          borderRadius: '16px',
          background: `linear-gradient(135deg, ${color}15, ${color}08)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '20px'
        }}>
          {icon}
        </div>
        {active && (
          <div style={{
            background: gradient || color,
            color: 'white',
            borderRadius: '8px',
            padding: '4px 8px',
            fontSize: '12px',
            fontWeight: '600'
          }}>
            กำลังแสดง
          </div>
        )}
      </div>

      <div style={{fontSize:14, color:'#64748b', marginBottom: 8, fontWeight: 500}}>{title}</div>
      <div style={{
        fontSize:36,
        fontWeight:800,
        background: gradient || color,
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text'
      }}>
        {value}
      </div>
    </button>
  );
}

/* ---------- Modals ---------- */
function EditModal({ open, name, me, dateYMD, initialStatus='เข้า', onClose, onSave }){
  const [status, setStatus] = useState(initialStatus);
  const [note, setNote] = useState('');
  const isBackdate = dateYMD !== new Date().toISOString().slice(0,10);
  useEffect(()=>{ if(open){ setStatus(initialStatus||'เข้า'); setNote(''); } },[open, initialStatus]);

  const handleSave = ()=>{
    if (isBackdate && !note.trim()){
      alert('การแก้ไขย้อนหลังต้องระบุหมายเหตุ');
      return;
    }
    onSave(status, note);
  };

  return (
    <CommonModal
      open={open}
      onClose={onClose}
      title={`แก้ไขสถานะ — ${name || ''}`}
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>ยกเลิก</Button>
          <Button onClick={handleSave}>บันทึก</Button>
        </>
      }
    >
      <div style={{display:'grid', gap:16}}>
        <div style={{fontSize:14, color:'#6b7280'}}>ผู้ดำเนินการ: <b>{me?.full_name || me?.name || '-'}</b></div>

        <div>
          <Label>สถานะ</Label>
          <div style={{display:'grid', gridTemplateColumns:'repeat(2, minmax(0,1fr))', gap:8}}>
            {['เข้า','ออก','มาสาย','ยังไม่เข้าโรงเรียน','ขาด','ลากิจ','ลาป่วย'].map(s=>(
              <label key={s} style={{ display:'flex', gap:8, alignItems:'center' }}>
                <input type="radio" name="st" checked={status===s} onChange={()=>setStatus(s)} />{s}
              </label>
            ))}
          </div>
        </div>

        <div>
          <Label htmlFor="edit-note">หมายเหตุ {isBackdate && <span style={{color:'#ef4444'}}>(จำเป็นสำหรับย้อนหลัง)</span>}</Label>
          <Input
            id="edit-note"
            name="edit-note"
            value={note}
            onChange={e=>setNote(e.target.value)}
            placeholder={isBackdate ? 'ระบุเหตุผลการแก้ไขย้อนหลัง' : 'เช่น ทัศนศึกษา / อนุมัติโดยผู้ปกครอง ฯลฯ'}
            autoComplete="off"
          />
        </div>

        {isBackdate && <div style={{fontSize: 12, color: '#6b7280'}}>บันทึกนี้จะติดป้าย "ย้อนหลัง" ในตาราง</div>}
      </div>
    </CommonModal>
  );
}

function StudentInfoModal({ open, data, onClose }){
  return (
    <CommonModal
      open={open}
      onClose={onClose}
      title={data ? `ข้อมูลนักเรียน — ${data.name}` : 'ข้อมูลนักเรียน'}
      actions={<Button variant="secondary" onClick={onClose}>ปิด</Button>}
    >
      {data ? (
        <div style={{display:'grid', gap:8}}>
          <div><b>รหัส:</b> {data.code}</div>
          <div><b>ชั้น/ห้อง:</b> {data.grade ?? '-'} / {data.room ?? '-'}</div>
          <div><b>สถานะวันนี้:</b> <StatusBadge status={data.row?.status} note={data.row?.note} /> {data.row?.retro && <span style={{marginLeft:6, fontSize:12, color:'#6b7280'}}>ย้อนหลัง</span>}</div>
          <div><b>เวลา:</b> {data.row?.time || '—'}</div>
          <div><b>หมายเหตุ:</b> {data.row?.note || '—'}</div>
          <div><b>ผู้ดำเนินการ:</b> {data.row?.operator || '—'}</div>
        </div>
      ) : null}
    </CommonModal>
  );
}