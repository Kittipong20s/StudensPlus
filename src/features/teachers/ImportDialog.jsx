// src/features/teachers/ImportDialog.jsx
import React, { useMemo, useState } from 'react';
import CommonModal from '../../components/CommonModal';
import { Input, Button } from '../../components/ui/Controls';
import * as XLSX from 'xlsx';
import { validateTeacher, normalizeTeacher } from './teacherSchema';
import TeacherApi from './TeacherApi';

// ====== โครงคอลัมน์ + alias ที่ยอมรับ ======
const COLS = [
  { label: 'teacher_code', th: 'รหัสครู',  width: 140, aliases: ['ID', 'teacher_code'] },
  { label: 'prefix',       th: 'คำนำหน้า', width: 90,  aliases: ['Prefix', 'prefix'] },
  { label: 'first_name',   th: 'ชื่อ',      width: 140, aliases: ['FirstName', 'first_name'] },
  { label: 'last_name',    th: 'นามสกุล',  width: 160, aliases: ['LastName', 'last_name'] },
  { label: 'phone',        th: 'เบอร์โทร', width: 140, aliases: ['Phone', 'phone'] },
  { label: 'email',        th: 'อีเมล',     width: 220, aliases: ['Email', 'email'] },
  { label: 'position',     th: 'ตำแหน่ง',  width: 140, aliases: ['Role', 'position'] },
];
const REQUIRED_HEADERS_NOTE = COLS.map(c => c.aliases.join('/')).join(', ');

export default function ImportDialog({ onClose, onImported }) {
  const [rows, setRows] = useState([]); // [{raw:{...}, error:{...}}]
  const [error, setError] = useState('');

  // ดึงรายการครูเดิมมาเช็กซ้ำ (รองรับ array หรือ {data:[...]})
  async function getExistingTeachers() {
    try {
      const res = await TeacherApi.list?.();
      if (Array.isArray(res)) return res;
      if (res && Array.isArray(res.data)) return res.data;
      return [];
    } catch {
      return [];
    }
  }

  // รวมเช็ก “ซ้ำในไฟล์” + “ชนข้อมูลเดิม”
  const applyDuplicateChecks = async (parsedRows) => {
    const existed = await getExistingTeachers();
    const existedCode  = new Set(existed.map(t => String(t.teacher_code || '').trim()));
    const existedEmail = new Set(existed.map(t => String(t.email || '').trim().toLowerCase()));

    const countCode = new Map();
    const countEmail = new Map();
    parsedRows.forEach(r => {
      const code  = String(r.raw.teacher_code || '').trim();
      const email = String(r.raw.email || '').trim().toLowerCase();
      if (code)  countCode.set(code,  (countCode.get(code)  || 0) + 1);
      if (email) countEmail.set(email, (countEmail.get(email) || 0) + 1);
    });

    const merged = parsedRows.map(r => {
      const code  = String(r.raw.teacher_code || '').trim();
      const email = String(r.raw.email || '').trim().toLowerCase();
      const e = { ...(r.error || {}) };

      if (code && countCode.get(code) > 1)   e.teacher_code = e.teacher_code || 'รหัสครูซ้ำในไฟล์';
      if (email && countEmail.get(email) > 1) e.email        = e.email        || 'อีเมลซ้ำในไฟล์';

      if (code && existedCode.has(code))     e.teacher_code = e.teacher_code || 'รหัสครูซ้ำกับข้อมูลเดิม';
      if (email && existedEmail.has(email))  e.email        = e.email        || 'อีเมลซ้ำกับข้อมูลเดิม';

      return { raw: r.raw, error: e };
    });

    setRows(merged);
  };

  // ====== โหลดไฟล์ ======
  const handleFile = async (ev) => {
    setError('');
    setRows([]);
    const file = ev.target.files?.[0];
    if (!file) return;

    try {
      if (file.name.toLowerCase().endsWith('.csv')) {
        const text = await file.text();
        const parsed = parseCSV(text);
        await applyDuplicateChecks(parsed);
      } else {
        const buf = await file.arrayBuffer();
        const wb = XLSX.read(buf, { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const json = XLSX.utils.sheet_to_json(ws, { defval: '' });
        const parsed = parseArrayOfObjects(json);
        await applyDuplicateChecks(parsed);
      }
    } catch {
      setError('ไฟล์นำเข้าไม่ถูกต้อง หรืออ่านไม่สำเร็จ');
    }
  };

  // ====== Helpers: header/alias ======
  const stripBOM = (s = '') => s.replace(/^\uFEFF/, '');

  function indexMapFromHeader(header) {
    const clean = header.map(h => stripBOM(String(h || '').trim()));
    const idx = {};
    clean.forEach((h, i) => { idx[h] = i; });
    return idx;
  }

  function ensureHasRequired(header) {
    const headerSet = new Set(header.map(h => stripBOM(String(h || '').trim())));
    const missing = COLS.filter(col => !col.aliases.some(a => headerSet.has(a)));
    if (missing.length) throw new Error('หัวคอลัมน์ไม่ครบ: ' + REQUIRED_HEADERS_NOTE);
  }

  // ====== CSV ======
  const parseCSV = (text) => {
    const lines = text.split(/\r?\n/).map(s => s.trim());
    if (!lines.filter(Boolean).length) return [];

    const header = (lines[0] || '').split(',').map(h => stripBOM(h.trim()));
    ensureHasRequired(header);
    const idx = indexMapFromHeader(header);

    const out = [];
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      if (!line) continue;
      // หมายเหตุ: parser นี้ไม่รองรับค่าแบบมี , ในอัญประกาศ
      const cols = line.split(',').map(c => c.trim());
      const raw = {};
      COLS.forEach(col => {
        const found = col.aliases.find(a => idx[a] != null);
        raw[col.label] = String(cols[idx[found]] ?? '').trim();
      });
      const norm = normalizeTeacher(raw);
      out.push({ raw: norm, error: validateTeacher(norm) || {} });
    }
    return out;
  };

  // ====== XLSX ======
  const parseArrayOfObjects = (arr) => {
    if (!Array.isArray(arr) || arr.length === 0) return [];
    const header = Object.keys(arr[0] || {});
    ensureHasRequired(header);

    return arr.map(obj => {
      const raw = {};
      COLS.forEach(col => {
        const found = col.aliases.find(a => Object.prototype.hasOwnProperty.call(obj, a));
        raw[col.label] = String(obj[found] ?? '').trim();
      });
      const norm = normalizeTeacher(raw);
      return { raw: norm, error: validateTeacher(norm) || {} };
    });
  };

  const hasError = useMemo(
    () => rows.some(r => Object.keys(r.error || {}).length > 0),
    [rows]
  );

  const confirm = () => {
    const passed = rows.filter(r => Object.keys(r.error || {}).length === 0).map(r => r.raw);
    if (passed.length === 0) {
      setError('ไม่มีแถวที่ผ่านการตรวจสอบ กรุณาแก้ไขก่อนยืนยันนำเข้า');
      return;
    }
    onImported && onImported(passed);
  };

  return (
    <CommonModal
      open
      title="นำเข้าคุณครู (.xlsx / .csv)"
      onClose={onClose}
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>ยกเลิก</Button>
          <Button onClick={confirm} disabled={rows.length === 0 || hasError}>ยืนยันนำเข้า</Button>
        </>
      }
    >
      <div className="table-container" style={{ display:'grid', gap:8 }}>
        <Input type="file" accept=".xlsx,.csv" onChange={handleFile} />
        <div style={{ fontSize:12, color:'var(--muted)' }}>
          รูปแบบหัวคอลัมน์ที่ยอมรับ (อย่างใดอย่างหนึ่งต่อคอลัมน์): {REQUIRED_HEADERS_NOTE}
        </div>
        {error && <div style={{ color:'red' }}>{error}</div>}

        <table className="table--preview">
          <colgroup>
            <col style={{ width:52 }} />
            {COLS.map((c, i) => (<col key={i} style={{ width:c.width }} />))}
            <col style={{ width:220 }} />
          </colgroup>
          <thead>
            <tr>
              <th>#</th>
              {COLS.map(c => <th key={c.label} title={c.aliases.join(' / ')}>{c.th}</th>)}
              <th>สถานะการตรวจสอบ</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={COLS.length + 2} style={{ textAlign:'center', padding:16 }}>
                  — ยังไม่มีข้อมูลพรีวิว —
                </td>
              </tr>
            ) : rows.map((r, i) => {
              const errs = r.error || {};
              const notPass = Object.keys(errs).length > 0;
              const firstKey = Object.keys(errs)[0];
              const firstMsg = firstKey ? `${firstKey}: ${errs[firstKey]}` : '';
              return (
                <tr key={i} style={{ background: notPass ? '#fff7f7' : '#f0fff7' }}>
                  <td>{i+1}</td>
                  {COLS.map(col => {
                    const bad = Object.prototype.hasOwnProperty.call(errs, col.label);
                    return (
                      <td
                        key={col.label}
                        title={String(r.raw[col.label] ?? '')}
                        style={bad ? { outline:'2px solid #fca5a5' } : undefined}
                      >
                        {r.raw[col.label] ?? ''}
                      </td>
                    );
                  })}
                  <td style={{ color: notPass ? '#c00' : 'inherit' }}>
                    {notPass ? `ไม่ผ่าน: ${firstMsg}` : 'ผ่าน'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div style={{ fontSize:12, color:'#6b7280' }}>
          ถ้าแถวขึ้นสีชมพู ให้เลื่อนดู—ช่องที่ผิด/ซ้ำจะมีกรอบแดง
        </div>
      </div>
    </CommonModal>
  );
}