import React from "react";
// สมมติใช้ param จาก Router จริง ๆ ให้ไปใช้ useParams() ใน react-router
export default function NewsDetailPage() {
  return (
    <div className="page news-detail">
      <h1>รายละเอียดข่าว</h1>
      <p>นี่คือเนื้อหาข่าว (mock) — TODO: ดึงจาก newsApi.getById(params.id)</p>
    </div>
  );
}