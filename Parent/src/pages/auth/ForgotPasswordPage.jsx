import React, { useState } from "react";

export default function ForgotPasswordPage() {
  const [identifier, setIdentifier] = useState("");

  const onSubmit = e => {
    e.preventDefault();
    // TODO: authApi.requestReset(identifier)
    alert("ขอรีเซ็ตรหัสผ่าน (mock): " + identifier);
  };

  return (
    <div className="page auth-forgot">
      <h1>ลืมรหัสผ่าน</h1>
      <form onSubmit={onSubmit}>
        <label>
          อีเมล หรือ เบอร์โทร
          <input value={identifier} onChange={e => setIdentifier(e.target.value)} />
        </label>
        <button type="submit" className="btn btn-primary">ส่งลิงก์รีเซ็ต</button>
      </form>
    </div>
  );
}