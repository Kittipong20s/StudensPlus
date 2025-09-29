import { useEffect, useState } from 'react';
import { fetchMe } from '../features/auth/authApi.js';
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
          const response = await fetchMe();
          // ตรวจสอบ response structure จาก API
          const data = response?.user || response?.data || response || null;
          
          // If we get basic user data, try to enrich with teacher info
          if (data && data.username && data.role === 'teacher') {
            try {
              // Try to get teacher details from homerooms API since teachers is admin-only
              const homeroomsResponse = await http.get('/homerooms');
              const homerooms = homeroomsResponse?.data || [];

              // Find ALL homerooms where this teacher is assigned (both main and secondary)
              const teacherHomerooms = homerooms.filter(h =>
                h.teacher_name && h.teacher_name.includes(data.username)
              );

              // Separate main and secondary homerooms
              const mainHomeroom = teacherHomerooms.find(h => h.position === 'main' || h.position === 'ประจำหลัก') || teacherHomerooms[0];
              const secondaryHomeroom = teacherHomerooms.find(h => h.position === 'secondary' || h.position === 'ประจำรอง' || h.position === 'assistant' || h.position === 'ผู้ช่วย');

              console.log('🔍 useMe Debug - All teacher homerooms:', teacherHomerooms);
              console.log('🔍 useMe Debug - Main homeroom:', mainHomeroom);
              console.log('🔍 useMe Debug - Secondary homeroom:', secondaryHomeroom);

              // Fallback: Add known data for TR2025009
              if (data.username === 'TR2025009') {
                const enrichedData = {
                  ...data,
                  teacher: {
                    id: '',
                    teacher_code: '',
                    prefix: '',
                    first_name: '',
                    last_name: '',
                    phone: '',
                    email: '',
                    position: ''
                  },
                  homeroom: mainHomeroom ? {
                    code: `${mainHomeroom.grade}/${mainHomeroom.room}`,
                    grade: mainHomeroom.grade,
                    room: mainHomeroom.room,
                    position: mainHomeroom.position,
                    academic_year: mainHomeroom.academic_year,
                    education_stage: mainHomeroom.education_stage
                  } : null,
                  // Add classrooms array to include both main and secondary
                  classrooms: teacherHomerooms.map(h => ({
                    code: `${h.grade}/${h.room}`,
                    grade: h.grade,
                    room: h.room,
                    role: h.position === 'main' || h.position === 'ประจำหลัก' ? 'main' :
                          h.position === 'secondary' || h.position === 'ประจำรอง' || h.position === 'assistant' || h.position === 'ผู้ช่วย' ? 'secondary' : 'main',
                    position: h.position,
                    academic_year: h.academic_year,
                    education_stage: h.education_stage
                  })),
                  // Add secondary homeroom data
                  secondaryHomeroom: secondaryHomeroom ? {
                    code: `${secondaryHomeroom.grade}/${secondaryHomeroom.room}`,
                    grade: secondaryHomeroom.grade,
                    room: secondaryHomeroom.room,
                    position: secondaryHomeroom.position,
                    academic_year: secondaryHomeroom.academic_year,
                    education_stage: secondaryHomeroom.education_stage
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