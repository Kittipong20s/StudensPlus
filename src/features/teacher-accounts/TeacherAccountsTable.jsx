// src/features/settings/teacher-accounts/TeacherAccountsTable.jsx
import React from 'react';
import { Button } from '../../../components/ui/Controls';

const Th = ({children}) => <th style={{ textAlign:'left', borderBottom:'1px solid #e5e7eb', padding:'8px 6px', fontWeight:600, fontSize:14 }}>{children}</th>;
const Td = ({children}) => <td style={{ borderBottom:'1px solid #f3f4f6', padding:'8px 6px', fontSize:14 }}>{children}</td>;

export default function TeacherAccountsTable({ teachers=[], accounts=[], onResetPassword, onToggle, onForceChange }) {
  const nameOf = (acc) => {
    const t = teachers.find(tt => String(tt.id ?? tt.teacher_id) === String(acc.teacher_id));
    return t?.full_name || [t?.prefix, t?.first_name, t?.last_name].filter(Boolean).join(' ') || `#${acc.teacher_id}`;
  };

  if (accounts.length === 0) return <div style={{ color:'#6b7280' }}>ยังไม่มีบัญชีที่สร้าง</div>;

  return (
    <div style={{ overflowX:'auto' }}>
      <h3 style={{ marginTop:0 }}>บัญชีครูที่สร้างแล้ว</h3>
      <table style={{ width:'100%', borderCollapse:'collapse' }}>
        <thead>
          <tr>
            <Th>ครู</Th><Th>Username</Th><Th>สถานะ</Th><Th>บังคับเปลี่ยนรหัส</Th><Th>อัปเดต</Th><Th>การทำงาน</Th>
          </tr>
        </thead>
        <tbody>
          {accounts.map(acc => (
            <tr key={acc.id}>
              <Td>{nameOf(acc)}</Td>
              <Td>{acc.username || '—'}</Td>
              <Td>
                <span style={{ padding:'2px 8px', borderRadius:999, background: acc.enabled !== false ? '#e0f2fe' : '#fee2e2', color: acc.enabled !== false ? '#075985' : '#991b1b' }}>
                  {acc.enabled !== false ? 'ใช้งาน' : 'ปิดใช้งาน'}
                </span>
              </Td>
              <Td>{acc.force_password_change ? 'บังคับ' : 'ไม่บังคับ'}</Td>
              <Td>{acc.updated_at ? new Date(acc.updated_at).toLocaleString() : (acc.created_at ? new Date(acc.created_at).toLocaleString() : '—')}</Td>
              <Td>
                <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                  <Button variant="secondary" onClick={() => onResetPassword(acc)}>รีเซ็ตรหัส</Button>
                  <Button variant="secondary" onClick={() => onForceChange(acc)}>{acc.force_password_change ? 'ยกเลิกบังคับ' : 'บังคับเปลี่ยนรหัส'}</Button>
                  <Button variant={acc.enabled !== false ? 'danger' : 'secondary'} onClick={() => onToggle(acc)}>{acc.enabled !== false ? 'ปิดใช้งาน' : 'เปิดใช้งาน'}</Button>
                </div>
              </Td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}