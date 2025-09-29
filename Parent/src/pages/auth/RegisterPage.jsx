import React, { useState } from "react";

export default function RegisterPage() {
  const [form, setForm] = useState({
    contact: "", // อีเมลหรือเบอร์โทร
    password: "",
    firstName: "",
    lastName: "",
    phone: ""
  });

  const onChange = e => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const onSubmit = e => {
    e.preventDefault();
    // TODO: authApi.register(form) แล้วพาไป /otp
    alert("ลงทะเบียน (mock): " + JSON.stringify(form));
  };

  return (
    <div className="page auth-register">
      <h1>สมัครสมาชิกผู้ปกครอง</h1>
      <form onSubmit={onSubmit}>
        <label>
          อีเมล หรือ เบอร์โทร
          <input name="contact" value={form.contact} onChange={onChange} />
        </label>
        <label>
          รหัสผ่าน
          <input name="password" type="password" value={form.password} onChange={onChange} />
        </label>
        <label>
          ชื่อ
          <input name="firstName" value={form.firstName} onChange={onChange} />
        </label>
        <label>
          นามสกุล
          <input name="lastName" value={form.lastName} onChange={onChange} />
        </label>
        <label>
          เบอร์โทรศัพท์
          <input name="phone" value={form.phone} onChange={onChange} />
        </label>
        <button type="submit" className="btn btn-primary">ลงทะเบียน</button>
      </form>
    </div>
  );
}