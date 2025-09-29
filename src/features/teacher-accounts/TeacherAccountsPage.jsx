// src/features/teacher-accounts/TeacherAccountsPage.jsx
import { useEffect, useMemo, useState } from 'react';

import Page from '../../components/ui/Page';
import Card from '../../components/ui/Card';
import CommonModal from '../../components/CommonModal';
import { Button, Input, Label } from '../../components/ui/Controls';
import { toast } from '../../hooks/useToast';
import { withApiErrorHandling } from '../../utils/apiHelpers';

// ✅ ใช้ named imports เท่านั้น
import {
  getPasswordLengthHint,
  listTeachers,
  listAccounts,
  createAccount,
  resetPassword,
  setForcePasswordChange,
  toggleEnabled,
  deleteAccount,
} from './teacherAccountsApi';

function randomPassword(len = 8) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz0123456789';
  const n = Math.max(8, Number(len) || 8);
  let out = '';
  for (let i = 0; i < n; i += 1) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return out;
}

export default function TeacherAccountsPage() {
  // ====== สถานะ/ข้อมูลหลัก ======
  const [teachers, setTeachers] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [teacherDigits, setTeacherDigits] = useState(8); // ใช้แนะนำความยาวรหัส

  // ฟอร์มสร้างบัญชี
  const [search, setSearch] = useState('');
  const [selTeacherId, setSelTeacherId] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [creating, setCreating] = useState(false);

  // Modal โชว์ credential ครั้งเดียว
  const [reveal, setReveal] = useState(null); // { teacher_name, username, password }

  // Modal confirm delete
  const [deleteConfirm, setDeleteConfirm] = useState(null); // account object to delete

  // ====== โหลดข้อมูลตั้งต้น ======
  useEffect(() => {
    (async () => {
      try {
        const hint = await getPasswordLengthHint();
        setTeacherDigits(hint);
      } catch (err) {
        console.warn('Failed to load password hint:', err);
        setTeacherDigits(8); // fallback
      }
    })();
  }, []);

  const loadTeachers = async () => {
    const result = await withApiErrorHandling(
      () => listTeachers(),
      'TeacherAccountsPage.loadTeachers',
      { fallback: [], showError: true }
    );
    setTeachers(result.data);
  };

  const loadAccounts = async () => {
    const result = await withApiErrorHandling(
      () => listAccounts(),
      'TeacherAccountsPage.loadAccounts',
      { fallback: [], showError: false }
    );
    setAccounts(result.data);
  };

  useEffect(() => {
    loadTeachers();
    loadAccounts();
  }, []);

  // ครูที่ยังไม่มีบัญชี
  const occupiedIds = useMemo(() => new Set(accounts.map((a) => String(a.teacher_id))), [accounts]);

  // filter ครูจากกล่องค้นหา และ exclude คนที่มีบัญชีแล้ว
  const filteredTeachers = useMemo(() => {
    const q = (search || '').toLowerCase().trim();
    const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
    return teachers
      .filter((t) => !occupiedIds.has(String(t.id ?? t.teacher_id)))
      .filter((t) => {
        if (!tokens.length) return true;
        const code = String(t.teacher_code || t.id || t.teacher_id || '').toLowerCase();
        const name = (t.full_name || [t.prefix, t.first_name, t.last_name].filter(Boolean).join(' ')).toLowerCase();
        return tokens.every((kw) => code.includes(kw) || name.includes(kw));
      });
  }, [teachers, occupiedIds, search]);

  // เลือกครูแล้วเติม username อัตโนมัติ (แก้ไขได้)
  useEffect(() => {
    if (!selTeacherId) {
      setUsername('');
      return;
    }
    const t = teachers.find((x) => String(x.id ?? x.teacher_id) === String(selTeacherId));
    const code = t?.teacher_code || t?.email || String(t?.id ?? t?.teacher_id ?? '');
    setUsername(code);
  }, [selTeacherId, teachers]);

  // ====== Action ======
  const onGenerate = () => setPassword(randomPassword(teacherDigits));

  const onCreateAccount = async () => {
    if (!selTeacherId) {
      toast({ title: 'ยังไม่เลือกครู', message: 'กรุณาเลือกรายชื่อคุณครู', variant: 'error' });
      return;
    }
    if (!username.trim()) {
      toast({ title: 'ยังไม่มี Username', message: 'กรุณากรอกรหัสประจำตัว (Username)', variant: 'error' });
      return;
    }
    if (!password || password.length < 8) {
      toast({ title: 'รหัสผ่านสั้นเกินไป', message: 'รหัสผ่านต้องอย่างน้อย 8 ตัวอักษร', variant: 'error' });
      return;
    }

    setCreating(true);
    try {
      const created = await createAccount({
        teacher_id: Number(selTeacherId),
        username: username.trim(),
        password,
      });

      toast({ title: 'สำเร็จ', message: 'สร้างบัญชีคุณครูแล้ว', variant: 'success' });

      const t = teachers.find((tt) => String(tt.id ?? tt.teacher_id) === String(selTeacherId));
      const teacher_name =
        t?.full_name || [t?.prefix, t?.first_name, t?.last_name].filter(Boolean).join(' ') || '—';

      setReveal({
        teacher_name,
        username: created?.username || username.trim(),
        password, // โชว์เฉพาะครั้งนี้
      });

      // refresh
      setPassword('');
      setUsername('');
      setSelTeacherId('');
      await loadAccounts();
    } catch (err) {
      const msg = err?.payload?.error || 'สร้างบัญชีไม่สำเร็จ';
      toast({ title: 'ผิดพลาด', message: msg, variant: 'error' });
    } finally {
      setCreating(false);
    }
  };

  const onResetPassword = async (acc) => {
    try {
      const res = await resetPassword({ accountId: acc.id, length: Math.max(8, Number(teacherDigits) || 8) });
      const t = teachers.find((tt) => String(tt.id ?? tt.teacher_id) === String(acc.teacher_id));
      const teacher_name =
        t?.full_name || [t?.prefix, t?.first_name, t?.last_name].filter(Boolean).join(' ') || '—';
      setReveal({
        teacher_name,
        username: acc.username,
        password: res?.one_time_password || '(one-time)********',
      });
      toast({ title: 'สำเร็จ', message: 'รีเซ็ตรหัสผ่านแล้ว (แสดงครั้งเดียว)', variant: 'success' });
    } catch (err) {
      toast({ title: 'ผิดพลาด', message: err?.payload?.error || 'รีเซ็ตรหัสผ่านไม่สำเร็จ', variant: 'error' });
    }
  };

  const onForceChange = async (acc, value = true) => {
    try {
      const updated = await setForcePasswordChange(acc.id, !!value);
      setAccounts((prev) => prev.map((a) => (a.id === acc.id ? { ...a, ...updated } : a)));
      toast({
        title: 'สำเร็จ',
        message: value ? 'บังคับเปลี่ยนรหัสในการล็อกอินครั้งถัดไป' : 'ยกเลิกบังคับเปลี่ยนรหัส',
        variant: 'success',
      });
    } catch (err) {
      toast({ title: 'ผิดพลาด', message: err?.payload?.error || 'อัปเดตไม่สำเร็จ', variant: 'error' });
    }
  };

  const onToggleEnabled = async (acc) => {
    try {
      const updated = await toggleEnabled(acc.id, !acc.enabled);
      setAccounts((prev) => prev.map((a) => (a.id === acc.id ? { ...a, ...updated } : a)));
      toast({
        title: 'สำเร็จ',
        message: updated.enabled ? 'เปิดใช้งานบัญชีแล้ว' : 'ปิดใช้งานบัญชีแล้ว',
        variant: 'success',
      });
    } catch (err) {
      toast({ title: 'ผิดพลาด', message: err?.payload?.error || 'เปลี่ยนสถานะบัญชีไม่สำเร็จ', variant: 'error' });
    }
  };

  const onDeleteAccount = async () => {
    if (!deleteConfirm) return;

    try {
      await deleteAccount(deleteConfirm.id);
      setAccounts((prev) => prev.filter((a) => a.id !== deleteConfirm.id));
      toast({
        title: 'สำเร็จ',
        message: 'ลบบัญชีแล้ว',
        variant: 'success',
      });
      setDeleteConfirm(null);
    } catch (err) {
      toast({ title: 'ผิดพลาด', message: err?.payload?.error || 'ลบบัญชีไม่สำเร็จ', variant: 'error' });
    }
  };

  const teacherNameOf = (acc) => {
    const t = teachers.find((tt) => String(tt.id ?? tt.teacher_id) === String(acc.teacher_id));
    return t?.full_name || [t?.prefix, t?.first_name, t?.last_name].filter(Boolean).join(' ') || `#${acc.teacher_id}`;
  };

  // ====== UI ======
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)'
    }}>
      {/* Header Section with Glassmorphism */}
      <div style={{
        background: 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)',
        borderRadius: '20px',
        margin: '24px',
        padding: '32px',
        color: 'white',
        boxShadow: '0 10px 25px rgba(30, 64, 175, 0.15)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Decorative Elements */}
        <div style={{
          position: 'absolute',
          top: '-50px',
          right: '-50px',
          width: '150px',
          height: '150px',
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: '50%',
          filter: 'blur(40px)'
        }} />
        <div style={{
          position: 'absolute',
          bottom: '-30px',
          left: '-30px',
          width: '100px',
          height: '100px',
          background: 'rgba(255, 255, 255, 0.05)',
          borderRadius: '50%',
          filter: 'blur(30px)'
        }} />

        <h1 style={{
          margin: '0 0 8px 0',
          fontSize: '28px',
          fontWeight: '700',
          position: 'relative',
          zIndex: 1
        }}>การตั้งค่า: สร้างบัญชีคุณครู</h1>
        <p style={{
          margin: 0,
          fontSize: '16px',
          opacity: 0.9,
          position: 'relative',
          zIndex: 1
        }}>จัดการบัญชีเข้าสู่ระบบสำหรับคุณครู</p>
      </div>

      <div style={{ padding: '0 24px 24px' }}>
        {/* Create Account Form Card */}
        <div style={{
          background: 'white',
          borderRadius: '20px',
          padding: '32px',
          marginBottom: '24px',
          boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
          border: '1px solid rgba(30, 64, 175, 0.1)',
          transition: 'all 0.2s ease'
        }}>
          <h3 style={{
            margin: '0 0 24px 0',
            fontSize: '20px',
            fontWeight: '600',
            color: '#1e40af'
          }}>สร้างบัญชีเข้าสู่ระบบสำหรับครู</h3>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '20px',
            alignItems: 'end'
          }}>
            {/* ค้นหา */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <Label>ค้นหาครู (รหัส/ชื่อ)</Label>
              <Input
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: '1px solid rgba(30, 64, 175, 0.2)',
                  borderRadius: '12px',
                  fontSize: '14px',
                  transition: 'all 0.2s ease',
                  background: 'white'
                }}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="เช่น 100234 หรือ ชื่อ-สกุล"
                onFocus={(e) => {
                  e.target.style.borderColor = '#1e40af';
                  e.target.style.boxShadow = '0 0 0 3px rgba(30, 64, 175, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'rgba(30, 64, 175, 0.2)';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>

            {/* เลือกครู */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <Label>เลือกคุณครู</Label>
              <select
                value={selTeacherId}
                onChange={(e) => setSelTeacherId(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: '1px solid rgba(30, 64, 175, 0.2)',
                  borderRadius: '12px',
                  fontSize: '14px',
                  background: 'white',
                  transition: 'all 0.2s ease'
                }}
                title="เลือกครูที่ยังไม่มีบัญชี"
                onFocus={(e) => {
                  e.target.style.borderColor = '#1e40af';
                  e.target.style.boxShadow = '0 0 0 3px rgba(30, 64, 175, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'rgba(30, 64, 175, 0.2)';
                  e.target.style.boxShadow = 'none';
                }}
              >
                <option value="">— เลือก —</option>
                {filteredTeachers.map((t) => {
                  const id = t.id ?? t.teacher_id;
                  const code = t.teacher_code || id;
                  const name = t.full_name || [t.prefix, t.first_name, t.last_name].filter(Boolean).join(' ') || `#${id}`;
                  return (
                    <option key={id} value={id}>
                      {`${code} — ${name}`}
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Username */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <Label>
                รหัสประจำตัวคุณครู (Username)
                <span style={{
                  display: 'inline-block',
                  width: '16px',
                  height: '16px',
                  background: '#1e40af',
                  color: 'white',
                  borderRadius: '50%',
                  textAlign: 'center',
                  lineHeight: '16px',
                  fontSize: '12px',
                  marginLeft: '4px',
                  cursor: 'help'
                }} title="ใช้เป็นชื่อผู้ใช้ในการเข้าสู่ระบบ">i</span>
              </Label>
              <Input
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: '1px solid rgba(30, 64, 175, 0.2)',
                  borderRadius: '12px',
                  fontSize: '14px',
                  transition: 'all 0.2s ease',
                  background: 'white'
                }}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="ดึงอัตโนมัติจากข้อมูลครู (แก้ได้)"
                title="ใช้เป็นชื่อผู้ใช้ในการเข้าสู่ระบบ"
                onFocus={(e) => {
                  e.target.style.borderColor = '#1e40af';
                  e.target.style.boxShadow = '0 0 0 3px rgba(30, 64, 175, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'rgba(30, 64, 175, 0.2)';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>

            {/* Password */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              gridColumn: '1 / -1'
            }}>
              <Label>
                รหัสผ่าน
                <span style={{
                  display: 'inline-block',
                  width: '16px',
                  height: '16px',
                  background: '#1e40af',
                  color: 'white',
                  borderRadius: '50%',
                  textAlign: 'center',
                  lineHeight: '16px',
                  fontSize: '12px',
                  marginLeft: '4px',
                  cursor: 'help'
                }} title="แนะนำให้สุ่ม แล้วให้ครูเปลี่ยนรหัสหลังเข้าระบบครั้งแรก">i</span>
              </Label>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <Input
                  type={showPass ? 'text' : 'password'}
                  style={{
                    flex: 1,
                    padding: '12px 16px',
                    border: '1px solid rgba(30, 64, 175, 0.2)',
                    borderRadius: '12px',
                    fontSize: '14px',
                    transition: 'all 0.2s ease',
                    background: 'white'
                  }}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={`≥ ${Math.max(8, Number(teacherDigits) || 8)} ตัวอักษร`}
                  title="อย่างน้อย 8 ตัวอักษร ผสมตัวอักษรและตัวเลข"
                  onFocus={(e) => {
                    e.target.style.borderColor = '#1e40af';
                    e.target.style.boxShadow = '0 0 0 3px rgba(30, 64, 175, 0.1)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = 'rgba(30, 64, 175, 0.2)';
                    e.target.style.boxShadow = 'none';
                  }}
                />
                <Button
                  type="button"
                  variant="secondary"
                  style={{
                    padding: '8px 12px',
                    fontSize: '12px',
                    borderRadius: '8px',
                    background: '#f1f5f9',
                    border: '1px solid rgba(30, 64, 175, 0.2)',
                    color: '#1e40af',
                    transition: 'all 0.2s ease'
                  }}
                  onClick={() => setShowPass((s) => !s)}
                  onMouseEnter={(e) => {
                    e.target.style.background = '#e2e8f0';
                    e.target.style.transform = 'translateY(-1px)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.background = '#f1f5f9';
                    e.target.style.transform = 'translateY(0)';
                  }}
                >
                  {showPass ? 'ซ่อน' : 'แสดง'}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  style={{
                    padding: '8px 12px',
                    fontSize: '12px',
                    borderRadius: '8px',
                    background: '#f1f5f9',
                    border: '1px solid rgba(30, 64, 175, 0.2)',
                    color: '#1e40af',
                    transition: 'all 0.2s ease'
                  }}
                  onClick={onGenerate}
                  onMouseEnter={(e) => {
                    e.target.style.background = '#e2e8f0';
                    e.target.style.transform = 'translateY(-1px)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.background = '#f1f5f9';
                    e.target.style.transform = 'translateY(0)';
                  }}
                >
                  สุ่มรหัส
                </Button>
              </div>
            </div>

            {/* Action */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              gridColumn: '1 / -1',
              marginTop: '16px'
            }}>
              <Button
                style={{
                  width: '100%',
                  padding: '14px 24px',
                  background: creating || !selTeacherId ? '#9ca3af' : 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: creating || !selTeacherId ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s ease',
                  boxShadow: '0 4px 12px rgba(30, 64, 175, 0.2)'
                }}
                onClick={onCreateAccount}
                disabled={creating || !selTeacherId}
                onMouseEnter={(e) => {
                  if (!creating && selTeacherId) {
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 6px 20px rgba(30, 64, 175, 0.3)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!creating && selTeacherId) {
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 4px 12px rgba(30, 64, 175, 0.2)';
                  }
                }}
              >
                {creating ? 'กำลังสร้าง...' : 'สร้างบัญชี'}
              </Button>
            </div>
          </div>
        </div>

        {/* Accounts List Card */}
        <div style={{
          background: 'white',
          borderRadius: '20px',
          padding: '32px',
          boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
          border: '1px solid rgba(30, 64, 175, 0.1)',
          transition: 'all 0.2s ease'
        }}>
          <h3 style={{
            marginTop: 0,
            marginBottom: '24px',
            fontSize: '20px',
            fontWeight: '600',
            color: '#1e40af'
          }}>บัญชีครูที่สร้างแล้ว</h3>
          {accounts.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '60px 20px',
              color: '#6b7280',
              fontSize: '16px',
              background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
              borderRadius: '16px',
              border: '2px dashed rgba(30, 64, 175, 0.1)'
            }}>ยังไม่มีบัญชีที่สร้าง</div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '14px'
              }}>
                <thead>
                  <tr>
                    <th style={{
                      textAlign: 'left',
                      borderBottom: '2px solid rgba(30, 64, 175, 0.1)',
                      padding: '16px 12px',
                      fontWeight: '600',
                      background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
                      color: '#1e40af',
                      fontSize: '13px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>ครู</th>
                    <th style={{
                      textAlign: 'left',
                      borderBottom: '2px solid rgba(30, 64, 175, 0.1)',
                      padding: '16px 12px',
                      fontWeight: '600',
                      background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
                      color: '#1e40af',
                      fontSize: '13px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>Username</th>
                    <th style={{
                      textAlign: 'left',
                      borderBottom: '2px solid rgba(30, 64, 175, 0.1)',
                      padding: '16px 12px',
                      fontWeight: '600',
                      background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
                      color: '#1e40af',
                      fontSize: '13px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>สถานะ</th>
                    <th style={{
                      textAlign: 'left',
                      borderBottom: '2px solid rgba(30, 64, 175, 0.1)',
                      padding: '16px 12px',
                      fontWeight: '600',
                      background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
                      color: '#1e40af',
                      fontSize: '13px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>บังคับเปลี่ยนรหัส</th>
                    <th style={{
                      textAlign: 'left',
                      borderBottom: '2px solid rgba(30, 64, 175, 0.1)',
                      padding: '16px 12px',
                      fontWeight: '600',
                      background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
                      color: '#1e40af',
                      fontSize: '13px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>ปรับปรุงล่าสุด</th>
                    <th style={{
                      textAlign: 'left',
                      borderBottom: '2px solid rgba(30, 64, 175, 0.1)',
                      padding: '16px 12px',
                      fontWeight: '600',
                      background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
                      color: '#1e40af',
                      fontSize: '13px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>การทำงาน</th>
                  </tr>
                </thead>
                <tbody>
                  {accounts.map((acc) => (
                    <tr key={acc.id} style={{
                      transition: 'all 0.2s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'linear-gradient(135deg, #f8fafc, #f1f5f9)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'transparent';
                    }}>
                      <td style={{
                        borderBottom: '1px solid rgba(30, 64, 175, 0.05)',
                        padding: '16px 12px',
                        verticalAlign: 'top',
                        fontWeight: '500'
                      }}>{teacherNameOf(acc)}</td>
                      <td style={{
                        borderBottom: '1px solid rgba(30, 64, 175, 0.05)',
                        padding: '16px 12px',
                        verticalAlign: 'top',
                        fontFamily: 'monospace',
                        color: '#1e40af'
                      }}>{acc.username || '—'}</td>
                      <td style={{
                        borderBottom: '1px solid rgba(30, 64, 175, 0.05)',
                        padding: '16px 12px',
                        verticalAlign: 'top'
                      }}>
                        <span style={{
                          display: 'inline-block',
                          padding: '4px 12px',
                          borderRadius: '12px',
                          fontSize: '12px',
                          fontWeight: '600',
                          background: acc.enabled !== false ? '#dbeafe' : '#fee2e2',
                          color: acc.enabled !== false ? '#1e40af' : '#dc2626'
                        }}>
                          {acc.enabled !== false ? 'ใช้งาน' : 'ปิดใช้งาน'}
                        </span>
                      </td>
                      <td style={{
                        borderBottom: '1px solid rgba(30, 64, 175, 0.05)',
                        padding: '16px 12px',
                        verticalAlign: 'top'
                      }}>{acc.force_password_change ? 'บังคับ' : 'ไม่บังคับ'}</td>
                      <td style={{
                        borderBottom: '1px solid rgba(30, 64, 175, 0.05)',
                        padding: '16px 12px',
                        verticalAlign: 'top',
                        fontSize: '12px',
                        color: '#6b7280'
                      }}>{acc.updated_at ? new Date(acc.updated_at).toLocaleString() : '—'}</td>
                      <td style={{
                        borderBottom: '1px solid rgba(30, 64, 175, 0.05)',
                        padding: '16px 12px',
                        verticalAlign: 'top'
                      }}>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          <Button
                            variant="secondary"
                            style={{
                              fontSize: '12px',
                              padding: '6px 12px',
                              borderRadius: '8px',
                              background: '#f1f5f9',
                              border: '1px solid rgba(30, 64, 175, 0.2)',
                              color: '#1e40af',
                              transition: 'all 0.2s ease'
                            }}
                            onClick={() => onResetPassword(acc)}
                            onMouseEnter={(e) => {
                              e.target.style.background = '#e2e8f0';
                              e.target.style.transform = 'translateY(-1px)';
                            }}
                            onMouseLeave={(e) => {
                              e.target.style.background = '#f1f5f9';
                              e.target.style.transform = 'translateY(0)';
                            }}
                          >
                            รีเซ็ตรหัส
                          </Button>
                          <Button
                            variant="secondary"
                            style={{
                              fontSize: '12px',
                              padding: '6px 12px',
                              borderRadius: '8px',
                              background: '#f1f5f9',
                              border: '1px solid rgba(30, 64, 175, 0.2)',
                              color: '#1e40af',
                              transition: 'all 0.2s ease'
                            }}
                            onClick={() => onForceChange(acc, !acc.force_password_change)}
                            onMouseEnter={(e) => {
                              e.target.style.background = '#e2e8f0';
                              e.target.style.transform = 'translateY(-1px)';
                            }}
                            onMouseLeave={(e) => {
                              e.target.style.background = '#f1f5f9';
                              e.target.style.transform = 'translateY(0)';
                            }}
                          >
                            {acc.force_password_change ? 'ยกเลิกบังคับ' : 'บังคับเปลี่ยนรหัส'}
                          </Button>
                          <Button
                            variant={acc.enabled !== false ? 'danger' : 'secondary'}
                            style={{
                              fontSize: '12px',
                              padding: '6px 12px',
                              borderRadius: '8px',
                              background: acc.enabled !== false ? '#fee2e2' : '#f1f5f9',
                              border: `1px solid ${acc.enabled !== false ? 'rgba(220, 38, 38, 0.2)' : 'rgba(30, 64, 175, 0.2)'}`,
                              color: acc.enabled !== false ? '#dc2626' : '#1e40af',
                              transition: 'all 0.2s ease'
                            }}
                            onClick={() => onToggleEnabled(acc)}
                            onMouseEnter={(e) => {
                              e.target.style.background = acc.enabled !== false ? '#fecaca' : '#e2e8f0';
                              e.target.style.transform = 'translateY(-1px)';
                            }}
                            onMouseLeave={(e) => {
                              e.target.style.background = acc.enabled !== false ? '#fee2e2' : '#f1f5f9';
                              e.target.style.transform = 'translateY(0)';
                            }}
                          >
                            {acc.enabled !== false ? 'ปิดใช้งาน' : 'เปิดใช้งาน'}
                          </Button>
                          <Button
                            variant="danger"
                            style={{
                              fontSize: '12px',
                              padding: '6px 12px',
                              borderRadius: '8px',
                              background: '#fee2e2',
                              border: '1px solid rgba(220, 38, 38, 0.2)',
                              color: '#dc2626',
                              transition: 'all 0.2s ease'
                            }}
                            onClick={() => setDeleteConfirm(acc)}
                            onMouseEnter={(e) => {
                              e.target.style.background = '#fecaca';
                              e.target.style.transform = 'translateY(-1px)';
                            }}
                            onMouseLeave={(e) => {
                              e.target.style.background = '#fee2e2';
                              e.target.style.transform = 'translateY(0)';
                            }}
                          >
                            ลบบัญชี
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Modal โชว์ credential ครั้งเดียว */}
        <CommonModal
          open={!!reveal}
          title="ข้อมูลเข้าสู่ระบบ (แสดงครั้งเดียว)"
          onClose={() => setReveal(null)}
          actions={
            <Button
              variant="secondary"
              style={{
                padding: '10px 20px',
                borderRadius: '10px',
                background: '#f1f5f9',
                border: '1px solid rgba(30, 64, 175, 0.2)',
                color: '#1e40af',
                transition: 'all 0.2s ease'
              }}
              onClick={() => setReveal(null)}
              onMouseEnter={(e) => {
                e.target.style.background = '#e2e8f0';
                e.target.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = '#f1f5f9';
                e.target.style.transform = 'translateY(0)';
              }}
            >
              ปิด
            </Button>
          }
        >
          {reveal && (
            <div style={{
              display: 'grid',
              gap: '16px',
              background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
              padding: '24px',
              borderRadius: '12px',
              border: '1px solid rgba(30, 64, 175, 0.1)'
            }}>
              <div style={{
                padding: '12px',
                background: 'white',
                borderRadius: '8px',
                border: '1px solid rgba(30, 64, 175, 0.1)'
              }}>
                <strong style={{ color: '#1e40af' }}>คุณครู:</strong>
                <span style={{ marginLeft: '8px' }}>{reveal.teacher_name}</span>
              </div>
              <div style={{
                padding: '12px',
                background: 'white',
                borderRadius: '8px',
                border: '1px solid rgba(30, 64, 175, 0.1)'
              }}>
                <strong style={{ color: '#1e40af' }}>Username:</strong>
                <span style={{ marginLeft: '8px', fontFamily: 'monospace', background: '#eff6ff', padding: '2px 6px', borderRadius: '4px' }}>{reveal.username}</span>
              </div>
              <div style={{
                padding: '12px',
                background: 'white',
                borderRadius: '8px',
                border: '1px solid rgba(30, 64, 175, 0.1)'
              }}>
                <strong style={{ color: '#1e40af' }}>Password (ครั้งเดียว):</strong>
                <span style={{ marginLeft: '8px', fontFamily: 'monospace', background: '#eff6ff', padding: '2px 6px', borderRadius: '4px', fontSize: '14px' }}>{reveal.password}</span>
              </div>
              <div style={{
                fontSize: '12px',
                color: '#6b7280',
                background: '#fef3c7',
                padding: '12px',
                borderRadius: '8px',
                border: '1px solid rgba(245, 158, 11, 0.2)'
              }}>
                ⚠️ กรุณาบันทึก/ส่งมอบอย่างปลอดภัย และควรบังคับให้เปลี่ยนรหัสผ่านหลังเข้าสู่ระบบครั้งแรก
              </div>
            </div>
          )}
        </CommonModal>

        {/* Modal ยืนยันลบบัญชี */}
        <CommonModal
          open={!!deleteConfirm}
          title="ยืนยันลบบัญชี"
          onClose={() => setDeleteConfirm(null)}
          actions={
            <div style={{ display: 'flex', gap: '12px' }}>
              <Button
                variant="secondary"
                style={{
                  padding: '10px 20px',
                  borderRadius: '10px',
                  background: '#f1f5f9',
                  border: '1px solid rgba(30, 64, 175, 0.2)',
                  color: '#1e40af',
                  transition: 'all 0.2s ease'
                }}
                onClick={() => setDeleteConfirm(null)}
                onMouseEnter={(e) => {
                  e.target.style.background = '#e2e8f0';
                  e.target.style.transform = 'translateY(-1px)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = '#f1f5f9';
                  e.target.style.transform = 'translateY(0)';
                }}
              >
                ยกเลิก
              </Button>
              <Button
                variant="danger"
                style={{
                  padding: '10px 20px',
                  borderRadius: '10px',
                  background: '#dc2626',
                  border: 'none',
                  color: 'white',
                  transition: 'all 0.2s ease'
                }}
                onClick={onDeleteAccount}
                onMouseEnter={(e) => {
                  e.target.style.background = '#b91c1c';
                  e.target.style.transform = 'translateY(-1px)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = '#dc2626';
                  e.target.style.transform = 'translateY(0)';
                }}
              >
                ยืนยันลบ
              </Button>
            </div>
          }
        >
          {deleteConfirm && (
            <div style={{
              padding: '16px',
              background: 'linear-gradient(135deg, #fef2f2, #fee2e2)',
              borderRadius: '12px',
              border: '1px solid rgba(220, 38, 38, 0.1)'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                marginBottom: '16px'
              }}>
                <div style={{
                  width: '24px',
                  height: '24px',
                  background: '#dc2626',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: '14px',
                  fontWeight: 'bold'
                }}>!</div>
                <h4 style={{
                  margin: 0,
                  color: '#dc2626',
                  fontSize: '16px',
                  fontWeight: '600'
                }}>
                  คำเตือน: การลบบัญชีไม่สามารถกู้คืนได้
                </h4>
              </div>
              <p style={{
                margin: '0 0 12px 0',
                color: '#374151',
                lineHeight: '1.5'
              }}>
                คุณต้องการลบบัญชีของ <strong>{teacherNameOf(deleteConfirm)}</strong> ใช่หรือไม่?
              </p>
              <p style={{
                margin: '0 0 12px 0',
                fontSize: '14px',
                color: '#6b7280'
              }}>
                Username: <code style={{
                  background: 'white',
                  padding: '2px 6px',
                  borderRadius: '4px',
                  fontFamily: 'monospace'
                }}>{deleteConfirm.username}</code>
              </p>
              <div style={{
                fontSize: '12px',
                color: '#dc2626',
                background: 'white',
                padding: '8px 12px',
                borderRadius: '6px',
                border: '1px solid rgba(220, 38, 38, 0.2)'
              }}>
                ⚠️ บัญชีที่ลบแล้วจะไม่สามารถเข้าสู่ระบบได้อีก และข้อมูลที่เกี่ยวข้องจะถูกลบออกจากระบบ
              </div>
            </div>
          )}
        </CommonModal>
      </div>
    </div>
  );
}

