import React, { useState } from "react";

export default function AppSettingsPage() {
  const [theme, setTheme] = useState("light");
  const [lang, setLang] = useState("th");

  const onSave = e => {
    e.preventDefault();
    // TODO: settingsApi.updateApp({ theme, lang })
    alert("บันทึกการตั้งค่าแอป (mock): " + JSON.stringify({ theme, lang }));
  };

  return (
    <div className="page settings-app">
      <h1>การตั้งค่าแอป</h1>
      <form onSubmit={onSave}>
        <label>
          ธีม
          <select value={theme} onChange={e => setTheme(e.target.value)}>
            <option value="light">สว่าง</option>
            <option value="dark">มืด</option>
          </select>
        </label>
        <label>
          ภาษา
          <select value={lang} onChange={e => setLang(e.target.value)}>
            <option value="th">ไทย</option>
            <option value="en">English</option>
          </select>
        </label>
        <button type="submit" className="btn btn-primary">บันทึก</button>
      </form>
    </div>
  );
}