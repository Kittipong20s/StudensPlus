// src/hooks/useUserChange.js
import { useEffect, useState } from 'react';

/**
 * Hook ที่ตรวจจับการเปลี่ยนแปลงผู้ใช้
 * ใช้สำหรับล้าง state และ reload ข้อมูลเมื่อมีการ logout/login ใหม่
 */
export function useUserChange(callback) {
  const [userChangeKey, setUserChangeKey] = useState(0);

  useEffect(() => {
    const handleUserChange = (event) => {
      console.log('[UserChange] User changed detected:', event.detail);
      setUserChangeKey(prev => prev + 1);

      if (callback) {
        callback(event.detail);
      }
    };

    // ฟัง event ที่ส่งจาก cacheManager
    window.addEventListener('userChanged', handleUserChange);

    return () => {
      window.removeEventListener('userChanged', handleUserChange);
    };
  }, [callback]);

  return userChangeKey;
}

/**
 * Hook ที่ reload component เมื่อผู้ใช้เปลี่ยน
 */
export function useUserChangeReload() {
  const [reloadKey, setReloadKey] = useState(0);

  useUserChange(() => {
    // รอสักครู่เพื่อให้ localStorage ได้ล้างเสร็จ
    setTimeout(() => {
      setReloadKey(prev => prev + 1);
    }, 100);
  });

  return reloadKey;
}