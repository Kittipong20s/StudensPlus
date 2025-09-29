// src/features/move-students/MoveEditDialog.jsx
import React, { useEffect, useState } from 'react';
import CommonModal from '../../components/CommonModal';
import { Label, Select, Input, Textarea, Button } from '../../components/ui/Controls';
import MoveApi from './movestudentsApi';
import StudentApi from '../students/StudentApi';

const GRADE_LIST = [
  'อนุบาล 1','อนุบาล 2','อนุบาล 3',
  'ประถม 1','ประถม 2','ประถม 3','ประถม 4','ประถม 5','ประถม 6',
  'มัธยม 1','มัธยม 2','มัธยม 3','มัธยม 4','มัธยม 5','มัธยม 6'
];

export default function MoveEditDialog({ item, onClose, onSaved }) {
  const [students, setStudents] = useState([]);
  const [newGrade, setNewGrade] = useState(item?.toGrade || '');
  const [newRoom, setNewRoom]   = useState(item?.toRoom || '');
  const [moveDate, setMoveDate] = useState(item?.moveDate || '');
  const [note, setNote]         = useState(item?.note || '');
  const [saving, setSaving]     = useState(false);

  // ⭐ เติมรายชื่อนักเรียนให้ครบเมื่อเปิด modal
  useEffect(() => {
    let mounted = true;
    async function hydrate() {
      // 1) ใช้ของเดิมก่อน
      let list = Array.isArray(item?.students) ? item.students : [];

      // 2) ถ้าไม่มีเลย ลองเรียก /moves/:id
      if ((!list || list.length === 0) && item?.id) {
        const detail = await MoveApi.detail(item.id).catch(() => null);
        if (detail?.students) list = detail.students;
      }

      // 3) ถ้าเป็น id-only → เติมรายละเอียดจาก StudentApi.list()
      const needLookup = list && list.length > 0 &&
        (typeof list[0] !== 'object' || (!list[0].first_name && !list[0].last_name));
      if (needLookup) {
        const all = await StudentApi.list().catch(() => []);
        const arr = Array.isArray(all) ? all : (all?.data || []);
        const byId = new Map(arr.map(s => [s.id, s]));
        list = list.map(s => {
          const id = typeof s === 'object' ? s.id : s;
          return byId.get(id) || { id };
        });
      }

      if (mounted) setStudents(Array.isArray(list) ? list.filter(Boolean) : []);
    }
    hydrate();
    return () => { mounted = false; };
  }, [item]);

  const canSave =
    moveDate && /^\d{4}-\d{2}-\d{2}$/.test(moveDate) &&
    /^[0-9]{1,3}$/.test(String(newRoom || '').trim());

  async function submit() {
    if (!canSave) return;
    setSaving(true);
    const patch = {
      moveDate,
      toGrade: newGrade || item?.toGrade || item?.fromGrade || '',
      toRoom: String(newRoom).trim(),
      note: note || '',
    };
    try {
      await MoveApi.update(item.id, patch);
      onSaved?.(patch);
    } catch (error) {
      // Handle API errors gracefully
      console.error('Error updating move record:', error);
      const errorMessage = error?.payload?.message || error?.payload?.error || 'เกิดข้อผิดพลาดในการบันทึกข้อมูล';
      alert(errorMessage);
    } finally {
      setSaving(false);
    }
  }

  return (
    <CommonModal
      open
      title="แก้ไขข้อมูลการย้าย"
      onClose={onClose}
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>ยกเลิก</Button>
          <Button onClick={submit} disabled={!canSave || saving}>บันทึก</Button>
        </>
      }
    >
      <div style={{ display:'grid', gap:12 }}>
        <div>
          <div style={{ fontWeight:600, marginBottom:6 }}>รายชื่อนักเรียน</div>
          {students.length === 0 ? (
            <div>— ไม่มีข้อมูลนักเรียน —</div>
          ) : (
            <ul style={{ margin:0, paddingLeft:18, maxHeight:160, overflow:'auto' }}>
              {students.map(s => (
                <li key={s.id}>
                  {s.student_id ? `[${s.student_id}] ` : ''}
                  {`${s.first_name || ''} ${s.last_name || ''}`.trim()}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:12 }}>
          <div>
            <Label>ชั้นใหม่</Label>
            <Select value={newGrade} onChange={e => setNewGrade(e.target.value)}>
              <option value="">— เลือก —</option>
              {GRADE_LIST.map(g => <option key={g} value={g}>{g}</option>)}
            </Select>
          </div>
          <div>
            <Label>ห้องใหม่</Label>
            <Input value={newRoom} onChange={e => setNewRoom(e.target.value)} placeholder="เลขห้อง (≤3 หลัก)" />
          </div>
          <div>
            <Label>วันที่ย้าย</Label>
            <Input type="date" value={moveDate} onChange={e => setMoveDate(e.target.value)} />
          </div>
        </div>

        <div>
          <Label>หมายเหตุ</Label>
          <Textarea rows={2} value={note} onChange={e => setNote(e.target.value)} placeholder="(ถ้ามี)" />
        </div>
      </div>
    </CommonModal>
  );
}