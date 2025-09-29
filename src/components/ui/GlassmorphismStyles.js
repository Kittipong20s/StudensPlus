// src/components/ui/GlassmorphismStyles.js
// Common glassmorphism design patterns for consistent styling across admin/teacher portals

export const pageStyles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%)',
    padding: '20px'
  }
};

export const headerStyles = {
  container: {
    background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
    borderRadius: '20px',
    padding: '32px',
    marginBottom: '32px',
    boxShadow: '0 10px 25px rgba(5, 150, 105, 0.15)',
    position: 'relative',
    overflow: 'hidden'
  },
  decorativeElement1: {
    position: 'absolute',
    top: '-50px',
    right: '-50px',
    width: '150px',
    height: '150px',
    borderRadius: '50%',
    background: 'rgba(255, 255, 255, 0.1)',
    backdropFilter: 'blur(10px)'
  },
  decorativeElement2: {
    position: 'absolute',
    bottom: '-30px',
    left: '-30px',
    width: '100px',
    height: '100px',
    borderRadius: '50%',
    background: 'rgba(255, 255, 255, 0.05)',
    backdropFilter: 'blur(8px)'
  },
  content: {
    position: 'relative',
    zIndex: 1
  },
  title: {
    margin: '0 0 8px 0',
    color: 'white',
    fontSize: '28px',
    fontWeight: '700'
  },
  subtitle: {
    margin: '0 0 16px 0',
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: '16px'
  },
  date: {
    margin: 0,
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: '14px'
  }
};

export const cardStyles = {
  white: {
    background: 'white',
    borderRadius: '20px',
    padding: '32px',
    boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
    border: '1px solid rgba(5, 150, 105, 0.1)'
  },
  gray: {
    background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)',
    borderRadius: '16px',
    padding: '20px',
    border: '1px solid rgba(148, 163, 184, 0.2)'
  }
};

export const buttonStyles = {
  glassmorphism: {
    background: 'rgba(255, 255, 255, 0.15)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    borderRadius: '12px',
    padding: '12px 20px',
    color: 'white',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
  },
  primary: (gradient) => ({
    background: gradient || 'linear-gradient(135deg, #059669 0%, #047857 100%)',
    border: 'none',
    borderRadius: '12px',
    color: 'white',
    fontSize: '14px',
    fontWeight: '600',
    padding: '12px 24px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
  }),
  secondary: {
    background: 'linear-gradient(135deg, #e5e7eb, #d1d5db)',
    border: 'none',
    borderRadius: '12px',
    color: '#6b7280',
    fontSize: '14px',
    fontWeight: '600',
    padding: '12px 20px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
  }
};

export const alertStyles = {
  warning: {
    background: 'linear-gradient(135deg, #fbbf24, #f59e0b)',
    color: 'white',
    padding: '16px 20px',
    borderRadius: '16px',
    marginBottom: '24px',
    fontSize: '14px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    boxShadow: '0 4px 15px rgba(251, 191, 36, 0.2)'
  },
  success: {
    background: 'linear-gradient(135deg, #10b981, #059669)',
    color: 'white',
    padding: '16px 20px',
    borderRadius: '16px',
    marginBottom: '24px',
    fontSize: '14px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    boxShadow: '0 4px 15px rgba(16, 185, 129, 0.2)'
  },
  error: {
    background: 'linear-gradient(135deg, #ef4444, #dc2626)',
    color: 'white',
    padding: '16px 20px',
    borderRadius: '16px',
    marginBottom: '24px',
    fontSize: '14px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    boxShadow: '0 4px 15px rgba(239, 68, 68, 0.2)'
  }
};

export const inputStyles = {
  primary: {
    borderRadius: '12px',
    border: '2px solid rgba(5, 150, 105, 0.1)',
    padding: '12px 16px',
    fontSize: '14px',
    transition: 'all 0.2s ease',
    ':focus': {
      borderColor: '#059669',
      boxShadow: '0 0 0 3px rgba(5, 150, 105, 0.1)'
    }
  }
};

export const loadingStyles = {
  container: {
    padding: '40px',
    textAlign: 'center',
    color: '#6b7280',
    fontSize: '16px'
  },
  icon: {
    fontSize: '32px',
    marginBottom: '12px'
  }
};