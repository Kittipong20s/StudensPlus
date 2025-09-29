import React, { useEffect, useMemo, useState } from 'react';
import { Label, Input, Select, Button, Textarea } from '../../components/ui/Controls';
import { toast } from '../../hooks/useToast';
import StudentApi from '../students/StudentApi';
import MoveApi from './movestudentsApi';
import DatePicker from '../../components/forms/DatePicker';

const GRADE_LIST = [
  'อนุบาล 1','อนุบาล 2','อนุบาล 3',
  'ประถม 1','ประถม 2','ประถม 3','ประถม 4','ประถม 5','ประถม 6',
  'มัธยม 1','มัธยม 2','มัธยม 3','มัธยม 4','มัธยม 5','มัธยม 6'
];

export default function MoveBulkForm({ onMoved, initialValue }) {
  const [students, setStudents] = useState([]);
  const [fromGrade, setFromGrade] = useState('');
  const [fromRoom, setFromRoom] = useState('');
  const [newGrade, setNewGrade] = useState(''); // ✅ เพิ่มชั้นใหม่
  const [newRoom, setNewRoom] = useState('');
  const [moveDate, setMoveDate] = useState('');
  const [note, setNote] = useState('');
  const [selected, setSelected] = useState([]);

  useEffect(() => { (async () => {
    const all = await StudentApi.list();
    setStudents(Array.isArray(all) ? all : (all?.data || []));
  })(); }, []);

  useEffect(() => {
    if (!initialValue) return;
    setFromGrade(initialValue.fromGrade || '');
    setFromRoom(String(initialValue.fromRoom || ''));
    setNewGrade(initialValue.toGrade || '');
    setNewRoom(String(initialValue.toRoom || ''));
    setMoveDate(initialValue.moveDate || '');
    setNote(initialValue.note || '');
    setSelected((initialValue.students || []).map(s => s.id));
  }, [initialValue]);

  const baseFiltered = useMemo(() => {
    if (!fromGrade || !fromRoom) return [];
    return students.filter(s => s.grade === fromGrade && String(s.room) === String(fromRoom));
  }, [students, fromGrade, fromRoom]);

  const allIds = baseFiltered.map(s => s.id);
  const allSelected = allIds.length > 0 && allIds.every(id => selected.includes(id));
  const toggleAll = (checked) => {
    if (checked) setSelected(prev => Array.from(new Set([...prev, ...allIds])));
    else setSelected(prev => prev.filter(id => !allIds.includes(id)));
  };
  const toggleRow = (id, checked) => {
    setSelected(prev => checked ? [...prev, id] : prev.filter(x => x !== id));
  };

  const canSubmit = fromGrade && fromRoom && newRoom && moveDate && selected.length > 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) {
      toast({ title:'กรอกไม่ครบ', message:'เลือกชั้น–ห้องเดิม / ห้องใหม่ / วันที่ และนักเรียน', variant:'error' });
      return;
    }
    if (!/^[0-9]{1,3}$/.test(String(newRoom).trim())) {
      toast({ title:'ห้องใหม่ไม่ถูกต้อง', message:'เลขห้องเป็นตัวเลข ≤ 3 หลัก', variant:'error' });
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(moveDate)) {
      toast({ title:'วันที่ย้ายไม่ถูกต้อง', message:'ใช้รูปแบบ YYYY-MM-DD', variant:'error' });
      return;
    }

    const thaiYear = String(new Date().getFullYear() + 543);
    const chosen = students.filter(s => selected.includes(s.id));
    const payload = {
      type: 'bulk',
      moveDate,
      fromYear: thaiYear,
      fromGrade,
      fromRoom: String(fromRoom),
      toYear: thaiYear,
      toGrade: newGrade || fromGrade,   // ✅ ใช้ชั้นใหม่ ถ้าเลือกไว้
      toRoom: String(newRoom).trim(),
      students: chosen.map(s => ({ id: s.id })), // ส่ง id (PK) เท่านั้น
      count: chosen.length, // ไม่แสดงผลในตารางแล้ว แต่ให้ BE ตรวจได้
      note: note || '',
    };

    try {
      await MoveApi.create(payload);
      toast({ title:'สำเร็จ', message:'ย้ายห้องเรียบร้อย', variant:'success' });
      onMoved?.();
    } catch {
      toast({ title:'ย้ายไม่สำเร็จ', message: 'ERROR', variant:'error' });
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display:'grid', gap:12 }}>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr 1fr', gap:12 }}>
        <div>
          <Label>ชั้น–ห้อง (เดิม)</Label>
          <div style={{ display:'flex', gap:8 }}>
            <Select value={fromGrade} onChange={(e)=>{ setFromGrade(e.target.value); setSelected([]); }}>
              <option value="">— ชั้น —</option>
              {GRADE_LIST.map(g=><option key={g} value={g}>{g}</option>)}
            </Select>
            <Input placeholder="ห้อง" value={fromRoom} onChange={(e)=>{ setFromRoom(e.target.value); setSelected([]); }} />
          </div>
        </div>
        <div>
          <Label>ชั้นใหม่ (ถ้าเลื่อนชั้น)</Label>
          <Select value={newGrade} onChange={(e)=>setNewGrade(e.target.value)}>
            <option value="">— เลือก —</option>
            {GRADE_LIST.map(g=><option key={g} value={g}>{g}</option>)}
          </Select>
        </div>
        <div>
          <Label>ห้องใหม่</Label>
          <Input placeholder="เลขห้อง (≤ 3 หลัก)" value={newRoom} onChange={(e)=>setNewRoom(e.target.value)} />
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

      <div style={{
        border: '1px solid rgba(5, 150, 105, 0.2)',
        borderRadius: '12px',
        overflow: 'hidden',
        background: 'white'
      }}>
        <div style={{
          maxHeight: '400px',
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
                  width: '60px'
                }}>
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={(e) => toggleAll(e.target.checked)}
                    disabled={baseFiltered.length === 0}
                    style={{
                      width: '16px',
                      height: '16px',
                      accentColor: '#059669',
                      cursor: baseFiltered.length === 0 ? 'not-allowed' : 'pointer'
                    }}
                  />
                </th>
                <th style={{
                  padding: '12px',
                  fontWeight: '600',
                  color: '#374151',
                  borderBottom: '2px solid #e5e7eb',
                  textAlign: 'left',
                  minWidth: '120px'
                }}>รหัสนักเรียน</th>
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
              {(!fromGrade || !fromRoom) ? (
                <tr>
                  <td colSpan={5} style={{
                    textAlign: 'center',
                    padding: '32px 16px',
                    color: '#9ca3af',
                    fontSize: '16px',
                    fontStyle: 'italic'
                  }}>— โปรดเลือก "ชั้น–ห้องเดิม" ก่อน —</td>
                </tr>
              ) : baseFiltered.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{
                    textAlign: 'center',
                    padding: '32px 16px',
                    color: '#6b7280',
                    fontSize: '16px',
                    fontStyle: 'italic'
                  }}>— ไม่พบนักเรียนในชั้นและห้องนี้ —</td>
                </tr>
              ) : baseFiltered.map((s, index) => {
                const checked = selected.includes(s.id);
                return (
                  <tr key={s.id} style={{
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
                  onClick={() => toggleRow(s.id, !checked)}>
                    <td style={{
                      padding: '12px 8px',
                      textAlign: 'center',
                      borderBottom: '1px solid #e5e7eb'
                    }}>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => {
                          e.stopPropagation();
                          toggleRow(s.id, e.target.checked);
                        }}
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
                    }}>{s.student_id}</td>
                    <td style={{
                      padding: '12px',
                      color: '#374151',
                      borderBottom: '1px solid #e5e7eb'
                    }}>{`${s.first_name} ${s.last_name}`}</td>
                    <td style={{
                      padding: '12px',
                      color: '#374151',
                      borderBottom: '1px solid #e5e7eb'
                    }}>{s.grade}</td>
                    <td style={{
                      padding: '12px',
                      color: '#374151',
                      borderBottom: '1px solid #e5e7eb'
                    }}>{s.room}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {baseFiltered.length > 0 && (
          <div style={{
            padding: '12px',
            backgroundColor: '#f8fafc',
            borderTop: '1px solid #e5e7eb',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '14px',
            color: '#374151'
          }}>
            <span>ทั้งหมด: {baseFiltered.length} คน</span>
            <span>เลือกแล้ว: {selected.length} คน</span>
          </div>
        )}
      </div>

      <div>
        <Label>หมายเหตุ</Label>
        <Textarea rows={2} value={note} onChange={(e)=>setNote(e.target.value)} placeholder="(ถ้ามี)" />
      </div>

      <div style={{ display:'flex', gap:8 }}>
        <Button type="submit" disabled={!canSubmit}>ย้าย</Button>
      </div>
    </form>
  );
}