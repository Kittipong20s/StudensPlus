import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import { authApi } from "../../api/authApi";
import { useToasts } from "../../app/providers/toastContext";
import { isEmail, isPhone } from "../../utils/validators";

export default function LoginPage() {
  const [form, setForm] = useState({ identifier: "", password: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const setUser = useAuthStore(s => s.setUser);
  const { addToast } = useToasts();

  const onChange = e => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    // Clear errors when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const validate = () => {
    const newErrors = {};
    
    if (!form.identifier.trim()) {
      newErrors.identifier = "กรุณากรอกอีเมล หรือ เบอร์โทร";
    } else if (!isEmail(form.identifier) && !isPhone(form.identifier)) {
      newErrors.identifier = "รูปแบบอีเมล หรือ เบอร์โทรไม่ถูกต้อง";
    }
    
    if (!form.password) {
      newErrors.password = "กรุณากรอกรหัสผ่าน";
    } else if (form.password.length < 4) {
      newErrors.password = "รหัสผ่านต้องมีอย่างน้อย 4 ตัวอักษร";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onSubmit = async e => {
    e.preventDefault();
    
    if (!validate()) return;
    
    setLoading(true);
    try {
      const user = await authApi.login(form);
      setUser(user);
      addToast("เข้าสู่ระบบสำเร็จ", "success");
      navigate("/dashboard", { replace: true });
    } catch (err) {
      addToast(err.message || "เข้าสู่ระบบไม่สำเร็จ", "error");
      // Reset form on login error
      setForm(prev => ({ ...prev, password: "" }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-login">
      <div className="login-card">
        <div className="auth-header">
          <div className="auth-logo">👨‍👩‍👧‍👦</div>
          <h1>เข้าสู่ระบบ</h1>
          <p className="auth-subtitle">เข้าสู่ระบบเพื่อจัดการข้อมูลบุตรหลาน</p>
        </div>
        
        <form onSubmit={onSubmit}>
          <div className="form-field">
            <label htmlFor="identifier">อีเมล หรือ เบอร์โทร</label>
            <input 
              id="identifier"
              name="identifier" 
              type="text"
              value={form.identifier} 
              onChange={onChange}
              disabled={loading}
              className={errors.identifier ? "error" : ""}
              placeholder="ป้อนอีเมลหรือเบอร์โทร"
            />
            {errors.identifier && <span className="error-message">{errors.identifier}</span>}
          </div>
          
          <div className="form-field">
            <label htmlFor="password">รหัสผ่าน</label>
            <input 
              id="password"
              name="password" 
              type="password" 
              value={form.password} 
              onChange={onChange}
              disabled={loading}
              className={errors.password ? "error" : ""}
              placeholder="ป้อนรหัสผ่าน"
            />
            {errors.password && <span className="error-message">{errors.password}</span>}
          </div>
          
          <button 
            type="submit" 
            disabled={loading}
            className={`btn btn-primary ${loading ? "loading" : ""}`}
          >
            {loading ? (
              <>
                <span className="spinner"></span>
                กำลังเข้าสู่ระบบ...
              </>
            ) : (
              "เข้าสู่ระบบ"
            )}
          </button>
        </form>
        
        <div className="test-credentials">
          <p>ทดสอบได้ด้วย:</p>
          <code>อีเมล: test@test.com</code>
          <code>รหัสผ่าน: 1234</code>
        </div>
      </div>
    </div>
  );
}