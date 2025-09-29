import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { childrenApi } from "../../api/childrenApi";
import { leaveApi } from "../../api/leaveApi";
import TextField from "../../components/forms/TextField";
import DatePicker from "../../components/forms/DatePicker";
import TimePicker from "../../components/forms/TimePicker";
import { useToasts } from "../../app/providers/toastContext";

export default function LeaveRequestPage() {
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  const preChildId = params.get("childId") || "";

  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const { addToast } = useToasts();

  const [form, setForm] = useState({
    childId: preChildId,
    leaveType: "ลากิจ",
    dateFrom: "",
    dateTo: "",
    halfDay: false,
    timeFrom: "",
    timeTo: "",
    note: "",
  });

  useEffect(() => {
    childrenApi.list().then(setChildren).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    // ถ้ามีพารามิเตอร์ childId เข้ามาให้ตั้งค่าอัตโนมัติ
    if (preChildId) setForm(f => ({ ...f, childId: preChildId }));
  }, [preChildId]);

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (!form.childId) throw new Error("กรุณาเลือกบุตรหลาน");
      await leaveApi.create(form);
      addToast("ส่งคำร้องลาเรียบร้อย", "success");
      setForm((f) => ({ ...f, dateFrom: "", dateTo: "", note: "", timeFrom: "", timeTo: "", halfDay: false }));
    } catch (err) {
      addToast(err.message || "ส่งคำร้องไม่สำเร็จ", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <div className="loading-text">กำลังโหลดข้อมูลบุตรหลาน...</div>
      </div>
    );
  }

  return (
    <div className="leave-request-page">
      <div className="page-header">
        <div className="header-content">
          <h1 className="page-title">📝 ส่งคำร้องลา</h1>
          <p className="page-subtitle">กรอกรายละเอียดการลาของบุตรหลาน</p>
        </div>
      </div>

      <div className="leave-form-container">
        <form onSubmit={submit} className="leave-form">
          {/* Child Selection */}
          <div className="form-section">
            <h3 className="section-title">👨‍👩‍👧‍👦 ข้อมูลบุตรหลาน</h3>
            <div className="form-field">
              <label className="form-label">เลือกบุตรหลาน *</label>
              <select 
                name="childId" 
                value={form.childId} 
                onChange={onChange}
                className="form-select"
                required
              >
                <option value="">— เลือกบุตรหลาน —</option>
                {children.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} (ชั้น {c.grade})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Leave Details */}
          <div className="form-section">
            <h3 className="section-title">📅 รายละเอียดการลา</h3>
            
            <div className="form-field">
              <label className="form-label">ประเภทการลา *</label>
              <div className="leave-type-options">
                <label className="radio-option">
                  <input 
                    type="radio" 
                    name="leaveType" 
                    value="ลากิจ"
                    checked={form.leaveType === "ลากิจ"}
                    onChange={onChange}
                  />
                  <span className="radio-custom">
                    <span className="radio-dot"></span>
                  </span>
                  <span className="radio-text">🏠 ลากิจ</span>
                </label>
                <label className="radio-option">
                  <input 
                    type="radio" 
                    name="leaveType" 
                    value="ลาป่วย"
                    checked={form.leaveType === "ลาป่วย"}
                    onChange={onChange}
                  />
                  <span className="radio-custom">
                    <span className="radio-dot"></span>
                  </span>
                  <span className="radio-text">🏥 ลาป่วย</span>
                </label>
              </div>
            </div>

            <div className="form-row">
              <div className="form-field">
                <DatePicker 
                  label="วันที่เริ่ม *" 
                  name="dateFrom" 
                  value={form.dateFrom} 
                  onChange={onChange}
                  required
                />
              </div>
              <div className="form-field">
                <DatePicker 
                  label="วันที่สิ้นสุด *" 
                  name="dateTo" 
                  value={form.dateTo} 
                  onChange={onChange}
                  required
                />
              </div>
            </div>

            <div className="form-field">
              <label className="checkbox-option">
                <input 
                  type="checkbox" 
                  name="halfDay" 
                  checked={form.halfDay} 
                  onChange={onChange}
                />
                <span className="checkbox-custom">
                  <span className="checkbox-check">✓</span>
                </span>
                <span className="checkbox-text">⏰ ลาครึ่งวัน</span>
              </label>
            </div>

            {form.halfDay && (
              <div className="half-day-section">
                <div className="form-row">
                  <div className="form-field">
                    <TimePicker 
                      label="เวลาเริ่ม" 
                      name="timeFrom" 
                      value={form.timeFrom} 
                      onChange={onChange}
                    />
                  </div>
                  <div className="form-field">
                    <TimePicker 
                      label="เวลาสิ้นสุด" 
                      name="timeTo" 
                      value={form.timeTo} 
                      onChange={onChange}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Additional Notes */}
          <div className="form-section">
            <h3 className="section-title">📋 หมายเหตุเพิ่มเติม</h3>
            <div className="form-field">
              <TextField 
                label="เหตุผลการลา / หมายเหตุ" 
                name="note" 
                value={form.note} 
                onChange={onChange}
                placeholder="ระบุเหตุผลหรือรายละเอียดเพิ่มเติม..."
                multiline
                rows={4}
              />
            </div>
          </div>

          {/* Submit Button */}
          <div className="form-actions">
            <button 
              type="submit" 
              className={`btn btn-primary btn-large ${submitting ? 'loading' : ''}`}
              disabled={submitting || !form.childId || !form.dateFrom || !form.dateTo}
            >
              {submitting ? (
                <>
                  <div className="btn-spinner"></div>
                  กำลังส่งคำร้อง...
                </>
              ) : (
                <>
                  📤 ส่งคำร้องลา
                </>
              )}
            </button>
          </div>
        </form>

        {/* Help Section */}
        <div className="help-section">
          <h4 className="help-title">💡 คำแนะนำ</h4>
          <ul className="help-list">
            <li>กรุณาส่งคำร้องลาล่วงหน้าอย่างน้อย 1 วัน</li>
            <li>ใส่เหตุผลการลาให้ชัดเจนเพื่อความรวดเร็วในการอนุมัติ</li>
            <li>สำหรับการลาป่วยควรแนบใบรับรองแพทย์ (ถ้ามี)</li>
            <li>คำร้องจะถูกส่งไปยังครูประจำชั้นเพื่อพิจารณาอนุมัติ</li>
          </ul>
        </div>
      </div>
    </div>
  );
}