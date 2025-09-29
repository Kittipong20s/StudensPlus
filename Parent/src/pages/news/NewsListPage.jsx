import React, { useState } from "react";

export default function NewsListPage() {
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [items] = useState([
    { 
      id: "n1", 
      title: "ปฐมนิเทศภาคเรียนที่ 1/2568", 
      date: "2025-01-15",
      summary: "กำหนดการปฐมนิเทศนักเรียนใหม่และผู้ปกครองสำหรับภาคเรียนที่ 1",
      pinned: true 
    },
    { 
      id: "n2", 
      title: "ขอความร่วมมือส่งแบบฟอร์มสุขภาพ", 
      date: "2025-01-10",
      summary: "กรุณาส่งแบบฟอร์มตรวจสุขภาพประจำปีการศึกษา 2568 ภายในวันที่ 31 มกราคม 2568",
      pinned: false 
    },
    { 
      id: "n3", 
      title: "ประกาศปิดเรียนวันหยุดพิเศษ", 
      date: "2025-01-05",
      summary: "ประกาศปิดการเรียนการสอนในวันที่ 31 มกราคม 2568 เนื่องจากวันหยุดพิเศษ",
      pinned: false 
    }
  ]);

  const search = e => {
    e.preventDefault();
    setLoading(true);
    
    setTimeout(() => {
      setLoading(false);
    }, 800);
  };

  const filteredItems = items.filter(item => 
    item.title.toLowerCase().includes(q.toLowerCase()) ||
    item.summary.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="page news-list">
      <div className="page-header">
        <h1>ข่าวสารและประกาศ</h1>
        <p className="page-subtitle">ติดตามข่าวสารและประกาศสำคัญจากโรงเรียน</p>
      </div>

      <div className="card">
        <form onSubmit={search}>
          <div className="form-row">
            <div className="form-field" style={{ flex: '1' }}>
              <input 
                placeholder="ค้นหาข่าวสาร..." 
                value={q} 
                onChange={e => setQ(e.target.value)}
                disabled={loading}
              />
            </div>
            <button 
              type="submit" 
              className={`btn btn-primary ${loading ? 'loading' : ''}`}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner"></span>
                  ค้นหา...
                </>
              ) : (
                "ค้นหา"
              )}
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <h2 style={{ marginBottom: '16px', fontSize: '18px' }}>รายการข่าวสาร</h2>
        
        {filteredItems.length > 0 ? (
          <div className="news-list">
            {filteredItems.map(item => (
              <div key={item.id} className="list-item" style={{ cursor: 'pointer' }}>
                <div className="list-item-content">
                  <div className="list-item-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {item.pinned && <span style={{ color: '#f59e0b' }}>📌</span>}
                    {item.title}
                  </div>
                  <div className="list-item-meta">
                    {item.summary}
                  </div>
                </div>
                <div className="list-item-actions">
                  <div style={{ textAlign: 'right', fontSize: '12px', color: 'var(--gray)' }}>
                    {new Date(item.date).toLocaleDateString('th-TH', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--gray)' }}>
            {q ? `ไม่พบข่าวสารที่ตรงกับ "${q}"` : 'ไม่มีข่าวสารในขณะนี้'}
          </div>
        )}
      </div>

      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '16px', margin: 0 }}>ข้อมูลเพิ่มเติม</h3>
        </div>
        
        <div style={{ padding: '16px', background: 'var(--light-gray)', borderRadius: '6px', fontSize: '14px', color: 'var(--gray)' }}>
          <p style={{ marginBottom: '8px' }}>📢 <strong>เกี่ยวกับข่าวสาร:</strong></p>
          <ul style={{ paddingLeft: '16px', lineHeight: '1.6' }}>
            <li>📌 ข่าวที่มีหมุดคือข่าวสำคัญที่ต้องติดตาม</li>
            <li>🔍 สามารถค้นหาข่าวสารได้โดยพิมพ์คำที่ต้องการ</li>
            <li>🔔 เปิดการแจ้งเตือนเพื่อไม่พลาดข่าวสำคัญ</li>
          </ul>
        </div>
      </div>
    </div>
  );
}