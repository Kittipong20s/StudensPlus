import React, { useState } from "react";

export default function ConnectChildPage() {
  const [form, setForm] = useState({
    studentId: "",
    nationalIdLast4: ""
  });
  const [loading, setLoading] = useState(false);

  const onChange = e => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const onSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      alert("เชื่อมบุตรหลานสำเร็จ!");
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="page connect-child">
      <div className="page-header">
        <h1>เชื่อมบุตรหลาน</h1>
        <p className="page-subtitle">เชื่อมบัญชีผู้ปกครองกับบุตรหลานในระบบ</p>
      </div>

      <div className="card">
        <form onSubmit={onSubmit}>
          <div className="form-field">
            <label htmlFor="studentId">รหัสนักเรียน</label>
            <input 
              id="studentId"
              name="studentId" 
              value={form.studentId} 
              onChange={onChange}
              placeholder="กรุณากรอกรหัสนักเรียน"
              required
              disabled={loading}
            />
          </div>
          
          <div className="form-field">
            <label htmlFor="nationalIdLast4">เลขท้ายบัตรประชาชน 4 หลัก</label>
            <input 
              id="nationalIdLast4"
              name="nationalIdLast4" 
              value={form.nationalIdLast4} 
              onChange={onChange} 
              maxLength={4}
              placeholder="X-XXXX-XXXXX-XX-X"
              pattern="[0-9]{4}"
              required
              disabled={loading}
            />
          </div>
          
          <button 
            type="submit" 
            className={`btn btn-primary ${loading ? 'loading' : ''}`}
            disabled={loading || !form.studentId.trim() || form.nationalIdLast4.length !== 4}
          >
            {loading ? (
              <>
                <span className="spinner"></span>
                กำลังเชื่อมต่อ...
              </>
            ) : (
              "เชื่อมบุตรหลาน"
            )}
          </button>
        </form>
        
        <div style={{ marginTop: '24px', padding: '16px', background: 'var(--light-gray)', borderRadius: '6px', fontSize: '14px', color: 'var(--gray)' }}>
          <strong>คำแนะนำ:</strong> กรุณาติดต่อโรงเรียนหรือครูประจำชั้นเพื่อขอรหัสการเชื่อมต่อ
        </div>
      </div>
    </div>
  );
}