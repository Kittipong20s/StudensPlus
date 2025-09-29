import React, { useEffect, useMemo, useState } from 'react';
import { Label, Input, Select, Button, Textarea } from '../../components/ui/Controls';
import { toast } from '../../hooks/useToast';
import StudentApi from '../students/StudentApi';
import http from '../../api/http';
import DatePicker from '../../components/forms/DatePicker';

const GRADE_LIST = [
  'อนุบาล 1','อนุบาล 2','อนุบาล 3',
  'ประถม 1','ประถม 2','ประถม 3','ประถม 4','ประถม 5','ประถม 6',
  'มัธยม 1','มัธยม 2','มัธยม 3','มัธยม 4','มัธยม 5','มัธยม 6'
];

export default function MoveSingleForm({ onMoved }) {
  // ค้นหา
  const [qRaw, setQRaw] = useState('');
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const [selectedId, setSelectedId] = useState(null);

  // ฟิลด์ย้าย
  const [newGrade, setNewGrade] = useState('');
  const [newRoom, setNewRoom] = useState('');
  const [moveDate, setMoveDate] = useState('');
  const [note, setNote] = useState('');

  // debounce 300ms
  useEffect(() => {
    const t = setTimeout(() => setQ(qRaw.trim()), 300);
    return () => clearTimeout(t);
  }, [qRaw]);

  // ยิงค้นหา
  useEffect(() => {
    if (!q) { setResults([]); setSelectedId(null); return; }
    (async () => {
      try {
        const data = await StudentApi.search(q);
        setResults(Array.isArray(data) ? data : (data?.data || []));
      } catch {
        setResults([]);
      }
    })();
  }, [q]);

  const student = useMemo(() => results.find(r => r.id === selectedId) || null, [results, selectedId]);

  const canSubmit = !!(student &&
                       moveDate && /^\d{4}-\d{2}-\d{2}$/.test(moveDate) &&
                       /^[0-9]{1,3}$/.test(String(newRoom || '').trim()));

  async function handleSubmit(ev) {
    ev.preventDefault();
    if (!student) { toast({ title:'ยังไม่ได้เลือกนักเรียน', variant:'error' }); return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(moveDate)) {
      toast({ title:'วันที่ย้ายไม่ถูกต้อง', message:'ใช้รูปแบบ YYYY-MM-DD', variant:'error' }); return;
    }
    if (!/^[0-9]{1,3}$/.test(String(newRoom || '').trim())) {
      toast({ title:'ห้องใหม่ไม่ถูกต้อง', message:'เลขห้องเป็นตัวเลข ≤ 3 หลัก', variant:'error' }); return;
    }

    const thaiYear = String(new Date().getFullYear() + 543);
    const toGrade = newGrade || student.grade;
    const payload = {
      type: 'single',
      moveDate,
      fromYear: thaiYear,
      fromGrade: student.grade,
      fromRoom: String(student.room ?? ''),
      toYear: thaiYear,
      toGrade,
      toRoom: String(newRoom).trim(),
      students: [{ id: student.id }],
      count: 1,           // ไม่ใช้แสดงผลแล้ว แต่อาจต้องการให้ BE ตรวจ
      note: note || '',
    };

    try {
      await http.post('/moves', payload);
      toast({ title:'สำเร็จ', message:'ย้ายห้องเรียบร้อย', variant:'success' });
      onMoved?.();
      setNote('');
    } catch (error) {
      const errorMsg = error?.payload?.error || error?.message || 'เกิดข้อผิดพลาดไม่ทราบสาเหตุ';
      toast({ title:'ย้ายไม่สำเร็จ', message: errorMsg, variant:'error' });
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display:'grid', gap:16 }}>
      {/* ช่องค้นหาอยู่ในฟอร์ม */}
      <div>
        <Label>ค้นหา (รหัส/ชื่อ)</Label>
        <Input
          placeholder="พิมพ์รหัสนักเรียน หรือชื่อ เช่น STU0001 / สมชาย"
          value={qRaw}
          onChange={(e)=>setQRaw(e.target.value)}
        />
      </div>

      {/* ผลลัพธ์ + เลือก 1 คน */}
      <div style={{
        border: '1px solid rgba(5, 150, 105, 0.2)',
        borderRadius: '12px',
        overflow: 'hidden',
        background: 'white'
      }}>
        <div style={{
          maxHeight: '300px',
          overflowY: 'auto',
          overflowX: 'auto'
        }}>
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '14px'
          }}>
            <thead style={{ position: 'sticky', top: 0, zIndex: 1 }}>
              <tr style={{ backgroundColor: '#f8fafc' }}>
                <th style={{
                  padding: '12px 8px',
                  textAlign: 'center',
                  fontWeight: '600',
                  color: '#374151',
                  borderBottom: '2px solid #e5e7eb',
                  width: '50px'
                }}>เลือก</th>
                <th style={{
                  padding: '12px',
                  fontWeight: '600',
                  color: '#374151',
                  borderBottom: '2px solid #e5e7eb',
                  textAlign: 'left',
                  minWidth: '120px'
                }}>รหัส</th>
                <th style={{
                  padding: '12px',
                  fontWeight: '600',
                  color: '#374151',
                  borderBottom: '2px solid #e5e7eb',
                  textAlign: 'left',
                  minWidth: '200px'
                }}>ชื่อ–นามสกุล</th>
                <th style={{
                  padding: '12px',
                  fontWeight: '600',
                  color: '#374151',
                  borderBottom: '2px solid #e5e7eb',
                  textAlign: 'left',
                  minWidth: '100px'
                }}>ชั้น</th>
                <th style={{
                  padding: '12px',
                  fontWeight: '600',
                  color: '#374151',
                  borderBottom: '2px solid #e5e7eb',
                  textAlign: 'left',
                  minWidth: '80px'
                }}>ห้อง</th>
              </tr>
            </thead>
            <tbody>
              {q && results.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{
                    textAlign: 'center',
                    padding: '32px 16px',
                    color: '#6b7280',
                    fontSize: '16px',
                    fontStyle: 'italic'
                  }}>— ไม่พบนักเรียนที่ค้นหา —</td>
                </tr>
              ) : !q ? (
                <tr>
                  <td colSpan={5} style={{
                    textAlign: 'center',
                    padding: '32px 16px',
                    color: '#9ca3af',
                    fontSize: '14px'
                  }}>กรุณาพิมพ์เพื่อค้นหานักเรียน</td>
                </tr>
              ) : results.map((r, index) => (
                <tr key={r.id} style={{
                  backgroundColor: index % 2 === 0 ? 'white' : '#f9fafb',
                  transition: 'all 0.2s ease',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#f3f4f6';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = index % 2 === 0 ? 'white' : '#f9fafb';
                }}
                onClick={() => setSelectedId(r.id)}>
                  <td style={{
                    padding: '12px 8px',
                    textAlign: 'center',
                    borderBottom: '1px solid #e5e7eb'
                  }}>
                    <input
                      type="radio"
                      name="pick"
                      checked={selectedId === r.id}
                      onChange={() => setSelectedId(r.id)}
                      style={{
                        width: '16px',
                        height: '16px',
                        accentColor: '#059669',
                        cursor: 'pointer'
                      }}
                    />
                  </td>
                  <td style={{
                    padding: '12px',
                    color: '#374151',
                    borderBottom: '1px solid #e5e7eb',
                    fontWeight: '500'
                  }}>{r.student_id}</td>
                  <td style={{
                    padding: '12px',
                    color: '#374151',
                    borderBottom: '1px solid #e5e7eb'
                  }}>{`${r.first_name || ''} ${r.last_name || ''}`.trim()}</td>
                  <td style={{
                    padding: '12px',
                    color: '#374151',
                    borderBottom: '1px solid #e5e7eb'
                  }}>{r.grade}</td>
                  <td style={{
                    padding: '12px',
                    color: '#374151',
                    borderBottom: '1px solid #e5e7eb'
                  }}>{r.room}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {results.length > 5 && (
          <div style={{
            padding: '8px 12px',
            backgroundColor: '#f8fafc',
            borderTop: '1px solid #e5e7eb',
            color: '#6b7280',
            fontSize: '12px',
            textAlign: 'center'
          }}>
            พบ {results.length} คน (เลื่อนเพื่อดูเพิ่มเติม)
          </div>
        )}
      </div>

      {/* ฟอร์มย้าย */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:12 }}>
        <div>
          <Label>ชั้นใหม่ (ถ้าเลื่อนชั้น)</Label>
          <Select value={newGrade} onChange={(e)=>setNewGrade(e.target.value)}>
            <option value="">— เลือก —</option>
            {GRADE_LIST.map(g => <option key={g} value={g}>{g}</option>)}
          </Select>
        </div>
        <div>
          <Label>ห้องใหม่</Label>
          <Input placeholder="เลขห้อง (เช่น 1, 101)" value={newRoom} onChange={(e)=>setNewRoom(e.target.value)} />
        </div>
        <div>
          <Label>วันที่ย้าย (พ.ศ.)</Label>
          <DatePicker
            name="moveDate"
            value={moveDate}
            onChange={(e) => setMoveDate(e.target.value)}
            style={{ width: '100%' }}
          />
        </div>
      </div>

      <div>
        <Label>หมายเหตุ</Label>
        <Textarea rows={2} value={note} onChange={(e)=>setNote(e.target.value)} placeholder="(ถ้ามี)" />
      </div>

      <div><Button type="submit" disabled={!canSubmit}>ย้าย</Button></div>
    </form>
  );
}