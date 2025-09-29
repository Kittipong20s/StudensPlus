import React, { createContext, useContext, useState, useEffect } from 'react';
import { getUser } from '../features/auth/authStorage';

const PDPAContext = createContext();

export const usePDPA = () => {
  const context = useContext(PDPAContext);
  if (!context) {
    throw new Error('usePDPA must be used within a PDPAProvider');
  }
  return context;
};

export const PDPAProvider = ({ children }) => {
  const [showPDPA, setShowPDPA] = useState(false);
  const [pdpaAccepted, setPdpaAccepted] = useState(null);
  const [userType, setUserType] = useState('parent');

  // Check PDPA acceptance status
  useEffect(() => {
    const user = getUser();
    if (user) {
      setUserType(user.role || 'parent');

      // Check if PDPA was already accepted for this user
      const pdpaKey = `pdpa_accepted_${user.role}_${user.id || 'default'}`;
      const accepted = localStorage.getItem(pdpaKey);

      if (accepted === 'true') {
        setPdpaAccepted(true);
        setShowPDPA(false);
      } else {
        // Show PDPA for new users or users who haven't accepted
        setPdpaAccepted(false);
        setShowPDPA(true);
      }
    }
  }, []);

  const acceptPDPA = async () => {
    try {
      const user = getUser();
      if (user) {
        // Save PDPA acceptance in localStorage
        const pdpaKey = `pdpa_accepted_${user.role}_${user.id || 'default'}`;
        const acceptanceData = {
          accepted: true,
          timestamp: new Date().toISOString(),
          version: '1.0',
          userAgent: navigator.userAgent,
          ip: 'client-side' // In real app, get from server
        };

        localStorage.setItem(pdpaKey, 'true');
        localStorage.setItem(`pdpa_data_${user.role}_${user.id || 'default'}`, JSON.stringify(acceptanceData));

        // In real app, send to API
        // await api.post('/api/pdpa/accept', acceptanceData);

        setPdpaAccepted(true);
        setShowPDPA(false);

        return Promise.resolve();
      }
    } catch (error) {
      console.error('Error accepting PDPA:', error);
      throw error;
    }
  };

  const declinePDPA = () => {
    // Redirect to login or close app
    // In this implementation, we'll just logout the user
    const user = getUser();
    if (user) {
      const pdpaKey = `pdpa_declined_${user.role}_${user.id || 'default'}`;
      localStorage.setItem(pdpaKey, 'true');
    }

    // Clear auth data and redirect to login
    localStorage.clear();
    window.location.href = '/login';
  };

  const resetPDPA = () => {
    // For testing purposes - reset PDPA acceptance
    const user = getUser();
    if (user) {
      const pdpaKey = `pdpa_accepted_${user.role}_${user.id || 'default'}`;
      localStorage.removeItem(pdpaKey);
      localStorage.removeItem(`pdpa_data_${user.role}_${user.id || 'default'}`);
      localStorage.removeItem(`pdpa_declined_${user.role}_${user.id || 'default'}`);

      setPdpaAccepted(false);
      setShowPDPA(true);
    }
  };

  const checkPDPAStatus = () => {
    const user = getUser();
    if (!user) return null;

    const pdpaKey = `pdpa_accepted_${user.role}_${user.id || 'default'}`;
    return localStorage.getItem(pdpaKey) === 'true';
  };

  const value = {
    showPDPA,
    pdpaAccepted,
    userType,
    acceptPDPA,
    declinePDPA,
    resetPDPA,
    checkPDPAStatus
  };

  return (
    <PDPAContext.Provider value={value}>
      {children}
    </PDPAContext.Provider>
  );
};