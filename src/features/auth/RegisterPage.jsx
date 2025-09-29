// src/features/auth/RegisterPage.jsx
import React, { useMemo, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import './LoginPage.css';                 // ใช้สไตล์ .auth-* ร่วมกับหน้า Login
import CommonModal from '../../components/CommonModal';
import { toast } from '../../hooks/useToast';
import { registerParent, checkEmailExists } from './authApi';
import { ROUTES } from '../../app/routes';


/** ====== Utils ====== */
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function cleanPhone(v) {
  return (v || '').replace(/[^\d]/g, '').slice(0, 10);
}
function formatPhone(v) {
  const d = cleanPhone(v);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0,3)}-${d.slice(3)}`;
  return `${d.slice(0,3)}-${d.slice(3,6)}-${d.slice(6)}`;
}
function passChecks(pw) {
  const hasLetter = /[A-Za-z]/.test(pw);
  const hasDigit  = /\d/.test(pw);
  const lenOK     = pw.length >= 8;
  const score     = (hasLetter ? 1 : 0) + (hasDigit ? 1 : 0) + (lenOK ? 1 : 0) + (pw.length >= 12 ? 1 : 0);
  return { hasLetter, hasDigit, lenOK, score: Math.min(score, 4) };
}

/** ====== Component ====== */
export default function RegisterPage() {
  const nav = useNavigate();

  // form
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName]   = useState('');
  const [email, setEmail]       = useState('');
  const [phone, setPhone]       = useState('');
  const [pw, setPw]             = useState('');
  const [pw2, setPw2]           = useState('');
  const [agree, setAgree]       = useState(false);

  // ui
  const [showPw, setShowPw]     = useState(false);
  const [showPw2, setShowPw2]   = useState(false);
  const [loading, setLoading]   = useState(false);
  const [errors, setErrors]     = useState({});
  const [reviewOpen, setReviewOpen] = useState(false);

  // email duplicate check (เบื้องต้น)
  const [mailBusy, setMailBusy] = useState(false);
  const [mailDup,  setMailDup]  = useState(false);

  const c = useMemo(()=>passChecks(pw), [pw]);
  const phoneClean = cleanPhone(phone);

  async function checkEmailDuplicate(value) {
    const v = (value || '').trim();
    setMailDup(false);
    if (!emailRe.test(v)) return;        // ไม่เช็คถ้ารูปแบบยังไม่ถูก
    try {
      setMailBusy(true);
      const res = await checkEmailExists(v);
      // สมมติ BE ตอบ { exists: boolean }
      setMailDup(!!res?.exists);
    } catch {
      // ถ้าไม่มี endpoint นี้ก็ข้ามได้
      setMailDup(false);
    } finally {
      setMailBusy(false);
    }
  }

  function validate() {
    const err = {};
    if (!firstName.trim()) err.firstName = 'กรุณากรอกชื่อ';
    if (!lastName.trim()) err.lastName = 'กรุณากรอกนามสกุล';
    if (!emailRe.test(email)) err.email = 'กรุณากรอกอีเมลให้ถูกต้อง';
    if (mailDup) err.email = 'อีเมลนี้มีอยู่ในระบบแล้ว';

    if (phoneClean.length !== 10) err.phone = 'กรุณากรอกเบอร์โทรศัพท์ให้ถูกต้อง';
    if (!(c.lenOK && c.hasLetter && c.hasDigit)) {
      err.pw = 'รหัสผ่านต้องมีอย่างน้อย 8 ตัวและมีตัวเลขกับตัวอักษร';
    }
    if (pw2 !== pw) err.pw2 = 'รหัสผ่านไม่ตรงกัน';
    if (!agree) err.agree = 'กรุณายอมรับเงื่อนไข PDPA';
    return err;
  }

  function onSubmit(e) {
    e.preventDefault();
    const err = validate();
    setErrors(err);
    if (Object.keys(err).length) {
      toast({ title: 'สมัครสมาชิกไม่สำเร็จ', message: 'โปรดตรวจสอบข้อมูลที่กรอก', variant: 'error' });
      return;
    }
    setReviewOpen(true);
  }

  async function doRegister() {
    setLoading(true);
    try {
      // payload ที่ส่งจริง
      const payload = {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        phone: phoneClean,
        password: pw,
        agree_pdpa: true,
      };
      await registerParent(payload);

      setReviewOpen(false);
      toast({ title: 'สมัครสมาชิกสำเร็จ', message: 'โปรดเข้าสู่ระบบผู้ปกครอง', variant: 'success' });
      nav('/login/parent', { replace: true });
    } catch (e) {
      // map error จากฝั่ง BE เท่าที่ทราบ
      const msg = e?.message || 'สมัครสมาชิกไม่สำเร็จ';
      toast({ title: 'สมัครสมาชิกไม่สำเร็จ', message: msg, variant: 'error' });

      // ถ้า BE ส่ง code บอก duplicate
      if (msg.includes('อีเมลนี้ถูกใช้งานแล้ว')) {
        setErrors((s)=>({ ...s, email: 'อีเมลนี้มีอยู่ในระบบแล้ว' }));
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-wrap">
        <div className="auth-card auth-card--wide">
          <div className="auth-brand">
            <div className="auth-logo">SP</div>
            <div className="auth-title">สมัครสมาชิกผู้ปกครอง</div>
            <div className="auth-subtitle">เชื่อมข้อมูลบุตรหลานและรับการแจ้งเตือน</div>
          </div>

          <form className="auth-form" onSubmit={onSubmit} noValidate>
            {/* ชื่อ-นามสกุล */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div className="auth-field">
                <label className="auth-label">ชื่อ</label>
                <input
                  className="auth-input"
                  type="text"
                  value={firstName}
                  onChange={(e)=>{ setFirstName(e.target.value); setErrors((s)=>({ ...s, firstName: undefined })); }}
                  placeholder="ชื่อจริง"
                />
                {errors.firstName && <div className="auth-error">{errors.firstName}</div>}
              </div>

              <div className="auth-field">
                <label className="auth-label">นามสกุล</label>
                <input
                  className="auth-input"
                  type="text"
                  value={lastName}
                  onChange={(e)=>{ setLastName(e.target.value); setErrors((s)=>({ ...s, lastName: undefined })); }}
                  placeholder="นามสกุล"
                />
                {errors.lastName && <div className="auth-error">{errors.lastName}</div>}
              </div>
            </div>

            {/* Email */}
            <div className="auth-field">
              <label className="auth-label">อีเมล</label>
              <div style={{ display:'grid', gridTemplateColumns:'1fr auto', gap:8, alignItems:'center' }}>
                <input
                  className="auth-input"
                  type="email"
                  value={email}
                  onChange={(e)=>{ setEmail(e.target.value); setErrors((s)=>({ ...s, email: undefined })); }}
                  onBlur={()=>checkEmailDuplicate(email)}
                  placeholder="example@mail.com"
                />
                <div style={{ fontSize:12, color:'#6b7280', minWidth:96, textAlign:'right' }}>
                  {mailBusy ? 'กำลังตรวจสอบ…' : mailDup ? 'อีเมลซ้ำ' : ''}
                </div>
              </div>
              {errors.email && <div className="auth-error">{errors.email}</div>}
            </div>

            {/* Phone */}
            <div className="auth-field">
              <label className="auth-label">เบอร์โทรศัพท์</label>
              <input
                className="auth-input"
                inputMode="numeric"
                value={phone}
                onChange={(e)=>{ setPhone(formatPhone(e.target.value)); setErrors((s)=>({ ...s, phone: undefined })); }}
                placeholder="เช่น 099-123-4567"
              />
              <div className="auth-hint">ระบบจะลบขีด/เว้นวรรคให้อัตโนมัติก่อนบันทึก</div>
              {errors.phone && <div className="auth-error">{errors.phone}</div>}
            </div>

            {/* Password */}
            <div className="auth-field">
              <label className="auth-label">รหัสผ่าน</label>
              <div className="auth-input-group">
                <input
                  className="auth-input"
                  type={showPw ? 'text' : 'password'}
                  value={pw}
                  onChange={(e)=>{ setPw(e.target.value); setErrors((s)=>({ ...s, pw: undefined })); }}
                  placeholder="อย่างน้อย 8 ตัว (ตัวอักษร+ตัวเลข)"
                />
                <button type="button" className="auth-eye" onClick={()=>setShowPw(s=>!s)}>
                  {showPw ? 'ซ่อน' : 'แสดง'}
                </button>
              </div>

              {/* Strength meter + checklist */}
              <div style={{ display:'grid', gap:6, marginTop:8 }}>
                <div style={{ height:6, background:'#e5e7eb', borderRadius:999 }}>
                  <div
                    style={{
                      height:'100%',
                      width: `${(c.score/4)*100}%`,
                      background: c.score >=3 ? '#10b981' : c.score ===2 ? '#f59e0b' : '#ef4444',
                      borderRadius:999,
                      transition:'width .2s',
                    }}
                  />
                </div>
                <div style={{ display:'flex', gap:12, flexWrap:'wrap', fontSize:12 }}>
                  <Check ok={c.lenOK} text="≥ 8 ตัวอักษร" />
                  <Check ok={c.hasLetter} text="มีตัวอักษร" />
                  <Check ok={c.hasDigit} text="มีตัวเลข" />
                </div>
              </div>

              {errors.pw && <div className="auth-error">{errors.pw}</div>}
            </div>

            {/* Confirm */}
            <div className="auth-field">
              <label className="auth-label">ยืนยันรหัสผ่าน</label>
              <div className="auth-input-group">
                <input
                  className="auth-input"
                  type={showPw2 ? 'text' : 'password'}
                  value={pw2}
                  onChange={(e)=>{ setPw2(e.target.value); setErrors((s)=>({ ...s, pw2: undefined })); }}
                  placeholder="พิมพ์รหัสผ่านซ้ำอีกครั้ง"
                />
                <button type="button" className="auth-eye" onClick={()=>setShowPw2(s=>!s)}>
                  {showPw2 ? 'ซ่อน' : 'แสดง'}
                </button>
              </div>
              {errors.pw2 && <div className="auth-error">{errors.pw2}</div>}
            </div>

            {/* PDPA */}
            <div className="auth-field" style={{ marginTop:4 }}>
              <label className="auth-label" style={{ display:'flex', gap:10, alignItems:'center', fontWeight:400 }}>
                <input type="checkbox" checked={agree} onChange={(e)=>{ setAgree(e.target.checked); setErrors((s)=>({ ...s, agree: undefined })); }} />
                <span>ข้าพเจ้ายอมรับการประมวลผลข้อมูลส่วนบุคคล (PDPA)</span>
              </label>
              {errors.agree && <div className="auth-error">{errors.agree}</div>}
            </div>

            {/* Actions */}
            <button className="auth-btn" type="submit" disabled={loading}>
              {loading ? 'กำลังบันทึก…' : 'บันทึกข้อมูล'}
            </button>

            <div className="auth-hint">
              มีบัญชีแล้ว? <Link to={ROUTES.LOGIN} style={{ color:'#4f46e5' }}>เข้าสู่ระบบ</Link>
            </div>
          </form>
        </div>
      </div>

      {/* Modal สรุปก่อนสมัคร */}
      <CommonModal
        open={reviewOpen}
        title="ยืนยันการสมัครสมาชิก"
        onClose={()=>setReviewOpen(false)}
        actions={
          <>
            <button className="btn secondary" onClick={()=>setReviewOpen(false)}>ยกเลิก</button>
            <button className="btn" onClick={doRegister} disabled={loading}>บันทึก</button>
          </>
        }
      >
        <div style={{ display:'grid', gap:8 }}>
          <Row label="ชื่อ" value={firstName || '—'} />
          <Row label="นามสกุล" value={lastName || '—'} />
          <Row label="อีเมล" value={email || '—'} />
          <Row label="เบอร์โทรศัพท์" value={phoneClean || '—'} />
          <Row label="เงื่อนไข PDPA" value={agree ? 'ยอมรับ' : 'ไม่ได้ยอมรับ'} />
          <div className="auth-hint">* ระบบจะบันทึกเฉพาะเบอร์ตัวเลข (ลบขีด/เว้นวรรคให้) และจะให้ยืนยัน PDPA ในขั้นตอนถัดไปเมื่อใช้งานจริง</div>
        </div>
      </CommonModal>
    </div>
  );
}

/* ---------- small presentational helpers ---------- */
function Check({ ok, text }) {
  return (
    <span style={{ display:'inline-flex', alignItems:'center', gap:6, color: ok ? '#10b981' : '#6b7280' }}>
      <span
        style={{
          width:12, height:12,
          borderRadius:2,
          border:`2px solid ${ok ? '#10b981' : '#9ca3af'}`,
          display:'inline-block',
          position:'relative',
          background: ok ? '#10b98122' : 'transparent'
        }}
      />
      {text}
    </span>
  );
}
function Row({ label, value }) {
  return (
    <div style={{ display:'grid', gridTemplateColumns:'140px 1fr', gap:12 }}>
      <div style={{ color:'#6b7280' }}>{label}</div>
      <div>{value}</div>
    </div>
  );
}