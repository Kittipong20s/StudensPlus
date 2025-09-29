import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './app/App';

// Debug tools for development
if (import.meta.env.DEV) {
  import('./utils/debugAuth.js');
}

// ตั้งชื่อแท็บ
if (typeof document !== 'undefined') {
  document.title = 'StudentPlus';
}

// สร้าง #root ถ้ายังไม่มี (กัน edge case)
let rootEl = document.getElementById('root');
if (!rootEl) {
  rootEl = document.createElement('div');
  rootEl.id = 'root';
  document.body.appendChild(rootEl);
}

ReactDOM.createRoot(rootEl).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);