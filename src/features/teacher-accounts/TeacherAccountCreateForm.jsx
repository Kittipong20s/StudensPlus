// src/features/settings/teacher-accounts/TeacherAccountCreateForm.jsx
import React, { useEffect, useMemo, useState } from 'react';
import CommonModal from '../../../components/CommonModal';
import { Button, Input, Label } from '../../../components/ui/Controls';
import { toast } from '../../../hooks/useToast';

const passOk = (s) => /^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(s);
const randomPassword = (len=12) => {
  const a = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz0123456789';
  return Array.from({length: Math.max(8, len)}, ()=>a[Math.floor(Math.random()*a.length)]).join('');
};

export default function TeacherAccountCreateForm({ teachers=[], accounts=[], onCreate }) {
  const occupied = useMemo(()=> new Set(accounts.map(a => String(a.teacher_id))), [accounts]);
  const selectable = useMemo(()=> teachers.filter(t => !occupied.has(String(t.id ?? t.teacher_id))), [teachers, occupied]);

  const [teacherSearch, setTeacherSearch] = useState('');
  const filtered = useMemo(() => {
    const q = teacherSearch.trim().toLowerCase();
    if (!q) return selectable;
    return selectable.filter(t => {
      const code = String(t.teacher_code ?? t.code ?? '').toLowerCase();
      const name = (t.full_name || [t.prefix, t.first_name, t.last_name].filter(Boolean).join(' ')).toLowerCase();
      return code.includes(q) || name.includes(q);
    });
  }, [selectable, teacherSearch]);

  const [selTeacherId, setSelTeacherId] = useState('');
  const [username, setUsername] = useState(''); // teacher_code
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [reveal, setReveal] = useState(null);

  useEffect(() => {
    const t = teachers.find(tt => String(tt.id ?? tt.teacher_id) === String(selTeacherId));
    setUsername(t?.teacher_code ?? t?.code ?? '');
  }, [selTeacherId, teachers]);

  const submit = async () => {
    if (!selTeacherId) return toast({ title:'ยังไม่เลือกครู', message:'กรุณาเลือกรายชื่อคุณครู', variant:'error' });
    if (!username.trim()) return toast({ title:'ยังไม่มีรหัสประจำตัว', message:'กรุณากรอก username', variant:'error' });
    if (!passOk(password)) return toast({ title:'รหัสผ่านไม่ผ่าน', message:'อย่างน้อย 8 ตัว และมีตัวอักษร+ตัวเลข', variant:'error' });

    const t = teachers.find(tt => String(tt.id ?? tt.teacher_id) === String(selTeacherId));
    const teacher_name = t?.full_name || [t?.prefix, t?.first_name, t?.last_name].filter(Boolean).join(' ') || '—';

    const created = await onCreate({ teacher_id:Number(selTeacherId), username: username.trim(), password });
    setReveal({ teacher_name, username: created?.username || username.trim(), password });
    setSelTeacherId(''); setUsername(''); setPassword('');
    toast({ title:'สำเร็จ', message:'สร้างบัญชีคุณครูแล้ว', variant:'success' });
  };

  return (
    <>
      <div style={{ display:'grid', gridTemplateColumns:'2fr 2fr 2fr 1fr 1fr', gap:12, alignItems:'end' }}>
        <div>
          <Label>ค้นหาครู (รหัส/ชื่อ)</Label>
          <Input value={teacherSearch} onChange={(e)=>setTeacherSearch(e.target.value)} placeholder="เช่น 100234 หรือ ชื่อ-สกุล" />
        </div>

        <div>
          <Label>เลือกคุณครู</Label>
          <select value={selTeacherId} onChange={(e)=>setSelTeacherId(e.target.value)}
                  style={{ width:'100%', height:36, border:'1px solid #d1d5db', borderRadius:6, padding:'0 8px' }}>
            <option value="">— เลือก —</option>
            {filtered.map(t => {
              const id = t.id ?? t.teacher_id;
              const name = t.full_name || [t.prefix, t.first_name, t.last_name].filter(Boolean).join(' ') || `#${id}`;
              const code = t.teacher_code ?? t.code ?? '';
              return <option key={id} value={id}>{code ? `[${code}] ` : ''}{name}</option>;
            })}
          </select>
        </div>

        <div>
          <Label>รหัสประจำตัวคุณครู (Username)</Label>
          <Input value={username} onChange={(e)=>setUsername(e.target.value)} placeholder="ดึงอัตโนมัติจากข้อมูลครู (แก้ได้)" />
        </div>

        <div>
          <Label>รหัสผ่าน</Label>
          <div style={{ display:'grid', gridTemplateColumns:'1fr auto', gap:8 }}>
            <Input type={showPass ? 'text' : 'password'} value={password} onChange={(e)=>setPassword(e.target.value)} placeholder="≥ 8 ตัว (ตัวอักษร+ตัวเลข)" />
            <Button type="button" variant="secondary" onClick={()=>setShowPass(s=>!s)}>{showPass ? 'ซ่อน' : 'แสดง'}</Button>
          </div>
          <div style={{ fontSize:12, color:'#6b7280', marginTop:4 }}>แนะนำสุ่มรหัสแล้วให้ครูเปลี่ยนภายหลัง</div>
        </div>

        <div>
          <Label style={{ visibility:'hidden' }}>สุ่ม</Label>
          <Button type="button" variant="secondary" onClick={()=>setPassword(randomPassword(12))}>สุ่มรหัส</Button>
        </div>

        <div>
          <Label style={{ visibility:'hidden' }}>สร้าง</Label>
          <Button onClick={submit} disabled={!selTeacherId || !username.trim() || !passOk(password)}>สร้างบัญชี</Button>
        </div>
      </div>

      <CommonModal
        open={!!reveal}
        title="ข้อมูลเข้าสู่ระบบ (แสดงครั้งเดียว)"
        onClose={()=>setReveal(null)}
        actions={<Button variant="secondary" onClick={()=>setReveal(null)}>ปิด</Button>}
      >
        {reveal && (
          <div style={{ display:'grid', gap:8 }}>
            <div><b>คุณครู:</b> {reveal.teacher_name}</div>
            <div><b>Username:</b> {reveal.username}</div>
            <div><b>Password (ครั้งเดียว):</b> <span style={{ fontFamily:'monospace' }}>{reveal.password}</span></div>
          </div>
        )}
      </CommonModal>
    </>
  );
}