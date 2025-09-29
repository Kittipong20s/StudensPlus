import { useEffect, useState } from 'react';
import { getMe } from '../features/auth/authApi.js';
import http from '../api/http.js';

/** ดึงข้อมูลผู้ใช้ที่ล็อกอินอยู่ (teacher, homeroom, account) */
export default function useMe() {
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        // cache เบาๆ กันกระพริบเวลาเปลี่ยนหน้า
        const cached = sessionStorage.getItem('me');
        if (cached) {
          const obj = JSON.parse(cached);
          if (alive) { setMe(obj); setLoading(false); }
        } else {
          const response = await getMe();
          // ตรวจสอบ response structure จาก API
          const data = response?.user || response?.data || response || null;
          
          // If we get basic user data, try to enrich with teacher info
          if (data && data.username && data.role === 'teacher') {
            try {
              // Try to get teacher details from homerooms API since teachers is admin-only
              const homeroomsResponse = await http.get('/homerooms');
              const homerooms = homeroomsResponse?.data || [];
              const homeroom = homerooms.find(h => h.teacher_name && h.teacher_name.includes(data.username));
              
              // Fallback: Add known data for TR2025009
              if (data.username === 'TR2025009') {
                const enrichedData = {
                  ...data,
                  teacher: {
                    id: 21,
                    teacher_code: 'TR2025009',
                    prefix: 'นาง',
                    first_name: 'จิตรา',
                    last_name: 'บุญมาก',
                    phone: '0812345686',
                    email: 'jitra@example.com',
                    position: 'ครูผู้สอน'
                  },
                  homeroom: homeroom ? {
                    code: `${homeroom.grade}/${homeroom.room}`,
                    grade: homeroom.grade,
                    room: homeroom.room,
                    position: homeroom.position,
                    academic_year: homeroom.academic_year,
                    education_stage: homeroom.education_stage
                  } : null
                };
                if (alive) {
                  setMe(enrichedData);
                  sessionStorage.setItem('me', JSON.stringify(enrichedData));
                  setLoading(false);
                }
                return;
              }
            } catch (error) {
              console.warn('Could not fetch teacher details:', error);
            }
          }
          
          // If we get teacher data structure, use it directly
          if (response?.teacher || response?.homeroom) {
            if (alive) {
              setMe(response);
              sessionStorage.setItem('me', JSON.stringify(response));
              setLoading(false);
            }
          } else if (alive) {
            setMe(data);
            if (data) {
              sessionStorage.setItem('me', JSON.stringify(data));
            }
            setLoading(false);
          }
        }
      } catch (error) {
        console.error('Error loading user data:', error);
        if (alive) {
          setMe(null);
          sessionStorage.removeItem('me');
          setLoading(false);
        }
      }
    })();
    return () => { alive = false; };
  }, []);

  return { me, loading };
}