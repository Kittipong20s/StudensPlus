import React from 'react';
import { useNotifications } from '../../contexts/NotificationContext';

export default function NotificationIcon() {
  const { unreadCount, toggleNotifications, showNotifications } = useNotifications();

  const handleClick = (e) => {
    console.log('🔔 Notification button clicked!');
    console.log('Current showNotifications state:', showNotifications);
    console.log('Unread count:', unreadCount);

    e.preventDefault();
    e.stopPropagation();

    // Visual feedback
    e.target.style.transform = 'scale(0.95)';
    setTimeout(() => {
      e.target.style.transform = 'scale(1)';
    }, 150);

    toggleNotifications();

    console.log('toggleNotifications called');

    // Force check after a short delay
    setTimeout(() => {
      console.log('After 100ms - showNotifications:', showNotifications);
    }, 100);
  };

  return (
    <button
      onClick={handleClick}
      style={{
        position: 'relative',
        background: 'transparent',
        border: 'none',
        padding: '8px',
        borderRadius: '12px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'all 0.2s ease',
        width: 48,
        height: 48,
      }}
      onMouseEnter={(e) => {
        e.target.style.background = 'rgba(255, 255, 255, 0.1)';
      }}
      onMouseLeave={(e) => {
        e.target.style.background = 'transparent';
      }}
    >
      <span style={{ fontSize: 24 }}>🔔</span>

      {unreadCount > 0 && (
        <div style={{
          position: 'absolute',
          top: 2,
          right: 2,
          background: 'linear-gradient(135deg, #ef4444, #dc2626)',
          color: 'white',
          borderRadius: '50%',
          width: 20,
          height: 20,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 11,
          fontWeight: 700,
          border: '2px solid white',
          boxShadow: '0 2px 8px rgba(239, 68, 68, 0.4)',
          animation: unreadCount > 0 ? 'notificationBounce 0.6s ease' : 'none',
        }}>
          {unreadCount > 99 ? '99+' : unreadCount}
        </div>
      )}

      <style>{`
        @keyframes notificationBounce {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.2); }
        }
      `}</style>
    </button>
  );
}