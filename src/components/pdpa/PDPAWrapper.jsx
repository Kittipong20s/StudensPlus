import React from 'react';
import { usePDPA } from '../../contexts/PDPAContext';
import PDPAModal from './PDPAModal';

export default function PDPAWrapper({ children }) {
  const { showPDPA, userType, acceptPDPA, declinePDPA } = usePDPA();

  return (
    <>
      {children}
      <PDPAModal
        isOpen={showPDPA}
        userType={userType}
        onAccept={acceptPDPA}
        onDecline={declinePDPA}
      />
    </>
  );
}