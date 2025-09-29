import React, { useEffect, useState } from 'react';
import Page from '../../components/ui/Page.jsx';
import Card from '../../components/ui/Card.jsx';
import { Input, Label } from '../../components/ui/Controls.jsx';
import { listAnnouncements } from './announceApi.js';

export default function AnnouncementsPage(){
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(()=>{
    (async()=>{
      setLoading(true);
      try{ 
        console.log('🔍 Announcements: Calling listAnnouncements with q:', q);
        const response = await listAnnouncements({ q });
        console.log('📢 Announcements: API Response:', response);
        // ตรวจสอบ response structure และแปลงให้เป็น array
        const result = Array.isArray(response) ? response :
                      (response?.data && Array.isArray(response.data)) ? response.data :
                      (response?.announcements && Array.isArray(response.announcements)) ? response.announcements : [];
        console.log('📢 Announcements: Processed data:', result);
        setRows(result);
      } catch(error) {
        console.error('❌ Announcements: Error loading announcements:', error);
        setRows([]); // ตั้งค่า empty array เมื่อเกิด error
      } finally{ 
        setLoading(false); 
      }
    })();
  },[q]);

  const filtered = Array.isArray(rows) ? 
    rows.filter(a => (a.title + ' ' + a.body).toLowerCase().includes(q.trim().toLowerCase())) : 
    [];

  return (
    <Page title="ประกาศ">
      <Card>
        <Label htmlFor="announcement-search">ค้นหาประกาศ</Label>
        <Input 
          id="announcement-search"
          name="announcement-search"
          placeholder="ค้นหาประกาศ" 
          value={q} 
          onChange={e=>setQ(e.target.value)}
          autoComplete="off"
        />
      </Card>
      <div style={{display:'grid', gap:12}}>
        {loading ? <Card>กำลังโหลด…</Card> :
         filtered.length===0 ? (
           <Card style={{color:'#6b7280', textAlign:'center', padding:'20px'}}>
             {!Array.isArray(rows) ? 'เกิดข้อผิดพลาดในการโหลดประกาศ' :
              q.trim() ? `ไม่พบประกาศที่ตรงกับ "${q.trim()}"` :
              'ยังไม่มีประกาศ'}
           </Card>
         ) :
         filtered.map(a=>(
           <Card key={a.id}>
             <div style={{fontSize:18, fontWeight:800}}>{a.title || 'ไม่มีหัวข้อ'}</div>
             <div style={{color:'#6b7280', fontSize:12}}>
               {a.created_at ? new Date(a.created_at).toLocaleString() : 'ไม่ทราบวันที่'}
             </div>
             <div style={{marginTop:6}}>{a.body || '—'}</div>
           </Card>
         ))}
      </div>
    </Page>
  );
}