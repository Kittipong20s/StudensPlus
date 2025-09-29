import React, { useState } from "react";

export default function OtpVerifyPage() {
  const [otp, setOtp] = useState("");

  const onSubmit = e => {
    e.preventDefault();
    // TODO: authApi.verifyOtp(otp)
    alert("ยืนยัน OTP (mock): " + otp);
  };

  return (
    <div className="page auth-otp">
      <h1>ยืนยันรหัส OTP</h1>
      <form onSubmit={onSubmit}>
        <label>
          กรอกรหัส 6 หลัก
          <input value={otp} onChange={e => setOtp(e.target.value)} maxLength={6} />
        </label>
        <button type="submit" className="btn btn-primary">ยืนยัน</button>
      </form>
    </div>
  );
}