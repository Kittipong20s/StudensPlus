import React, { useState } from "react";

export default function ChildrenListPage() {
  const [items] = useState([
    { id: "STU001", name: "ด.ช. ตัวอย่าง หนึ่ง", grade: "ป.5/1", status: "กำลังเรียน" },
    { id: "STU002", name: "ด.ญ. ตัวอย่าง สอง", grade: "ม.1/2", status: "กำลังเรียน" }
  ]);

  return (
    <div className="page children-list">
      <div className="page-header">
        <h1>รายการบุตรหลาน</h1>
        <p className="page-subtitle">ดูข้อมูลและจัดการบุตรหลานของคุณ</p>
      </div>

      <div className="card">
        <div className="children-list">
          {items.map(item => (
            <div key={item.id} className="list-item">
              <div className="list-item-content">
                <div className="list-item-title">{item.name}</div>
                <div className="list-item-meta">รหัส: {item.id} • ชั้น: {item.grade}</div>
              </div>
              <div className="list-item-actions">
                <span className="badge badge-success">{item.status}</span>
              </div>
            </div>
          ))}
        </div>
        
        {items.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--gray)' }}>
            ยังไม่มีบุตรหลานที่เชื่อมต่อ
          </div>
        )}
      </div>
    </div>
  );
}