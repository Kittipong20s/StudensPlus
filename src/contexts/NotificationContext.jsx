import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  getNotifications,
  getUnreadCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  convertNotificationFormat
} from '../api/notificationsApi';

const NotificationContext = createContext();

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [loading, setLoading] = useState(false);

  // Load notifications from API
  const loadNotifications = useCallback(async () => {
    try {
      setLoading(true);
      console.log('🔄 [NotificationContext] Loading notifications...');

      const result = await getNotifications({ limit: 50 });

      if (result.success) {
        // Convert backend format to frontend format
        const formattedNotifications = result.notifications.map(convertNotificationFormat);
        setNotifications(formattedNotifications);
        console.log('✅ [NotificationContext] Loaded notifications from API:', formattedNotifications.length);
      } else {
        console.log('⚠️ [NotificationContext] Using fallback notifications');
        setNotifications(result.notifications);
      }
    } catch (error) {
      console.error('❌ [NotificationContext] Error loading notifications:', error);
      // Keep existing notifications on error
    } finally {
      setLoading(false);
    }
  }, []);

  // Load unread count from API
  const loadUnreadCount = useCallback(async () => {
    try {
      console.log('🔄 [NotificationContext] Loading unread count...');

      const result = await getUnreadCount();

      if (result.success) {
        setUnreadCount(result.unreadCount);
        console.log('✅ [NotificationContext] Loaded unread count from API:', result.unreadCount);
      } else {
        console.log('⚠️ [NotificationContext] Using fallback unread count');
        setUnreadCount(result.unreadCount);
      }
    } catch (error) {
      console.error('❌ [NotificationContext] Error loading unread count:', error);
    }
  }, []);

  // Initial load
  useEffect(() => {
    console.log('🚀 [NotificationContext] Initializing...');
    loadNotifications();
    loadUnreadCount();
  }, [loadNotifications, loadUnreadCount]);

  const markAsRead = useCallback(async (notificationId) => {
    try {
      console.log('📖 [NotificationContext] Marking as read:', notificationId);

      // Optimistic update
      setNotifications(prev =>
        prev.map(notification =>
          notification.id === notificationId
            ? { ...notification, read: true, is_read: true }
            : notification
        )
      );
      setUnreadCount(prev => Math.max(0, prev - 1));

      // API call
      const result = await markNotificationAsRead(notificationId);
      if (!result.success) {
        console.error('❌ [NotificationContext] Failed to mark as read:', result.error);
        // Revert optimistic update
        setNotifications(prev =>
          prev.map(notification =>
            notification.id === notificationId
              ? { ...notification, read: false, is_read: false }
              : notification
          )
        );
        setUnreadCount(prev => prev + 1);
      }
    } catch (error) {
      console.error('❌ [NotificationContext] Error marking as read:', error);
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    try {
      console.log('📖 [NotificationContext] Marking all as read...');

      // Count current unread notifications
      const unreadNotifications = notifications.filter(n => !n.read);

      // Optimistic update
      setNotifications(prev =>
        prev.map(notification => ({ ...notification, read: true, is_read: true }))
      );
      setUnreadCount(0);

      // API call
      const result = await markAllNotificationsAsRead();
      if (!result.success) {
        console.error('❌ [NotificationContext] Failed to mark all as read:', result.error);
        // Revert optimistic update
        setNotifications(prev =>
          prev.map(notification => {
            const wasUnread = unreadNotifications.find(n => n.id === notification.id);
            return wasUnread ? { ...notification, read: false, is_read: false } : notification;
          })
        );
        setUnreadCount(unreadNotifications.length);
      }
    } catch (error) {
      console.error('❌ [NotificationContext] Error marking all as read:', error);
    }
  }, [notifications]);

  const addNotification = (newNotification) => {
    const notification = {
      id: Date.now(),
      timestamp: new Date(),
      read: false,
      ...newNotification
    };

    setNotifications(prev => [notification, ...prev]);
    setUnreadCount(prev => prev + 1);
  };

  const removeNotification = useCallback(async (notificationId) => {
    try {
      console.log('🗑️ [NotificationContext] Removing notification:', notificationId);

      // Store notification for potential revert
      const notificationToRemove = notifications.find(n => n.id === notificationId);

      // Optimistic update
      setNotifications(prev => prev.filter(n => n.id !== notificationId));
      if (notificationToRemove && !notificationToRemove.read) {
        setUnreadCount(count => Math.max(0, count - 1));
      }

      // API call
      const result = await deleteNotification(notificationId);
      if (!result.success) {
        console.error('❌ [NotificationContext] Failed to remove notification:', result.error);
        // Revert optimistic update
        if (notificationToRemove) {
          setNotifications(prev => [...prev, notificationToRemove]);
          if (!notificationToRemove.read) {
            setUnreadCount(count => count + 1);
          }
        }
      }
    } catch (error) {
      console.error('❌ [NotificationContext] Error removing notification:', error);
    }
  }, [notifications]);

  const toggleNotifications = useCallback(() => {
    console.log('📱 toggleNotifications called');
    setShowNotifications(prev => {
      const newValue = !prev;
      console.log('Previous showNotifications:', prev);
      console.log('New showNotifications:', newValue);

      // Force immediate logging of the change
      setTimeout(() => {
        console.log('📱 State update confirmed, showNotifications should now be:', newValue);
      }, 0);

      return newValue;
    });
  }, []);

  const closeNotifications = useCallback(() => {
    console.log('🔒 closeNotifications called');
    setShowNotifications(false);
  }, []);

  const value = {
    notifications,
    unreadCount,
    showNotifications,
    loading,
    markAsRead,
    markAllAsRead,
    addNotification,
    removeNotification,
    toggleNotifications,
    closeNotifications,
    loadNotifications,
    loadUnreadCount
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};