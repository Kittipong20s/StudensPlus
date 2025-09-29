// Theme colors for different user roles
export const THEME_COLORS = {
  admin: {
    name: 'น้ำเงิน',
    primary: '#1e40af',
    primaryHover: '#1e3a8a',
    secondary: '#3b82f6',
    secondaryHover: '#2563eb',
    gradient: 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)',
    lightGradient: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
    background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
    shadow: 'rgba(30, 64, 175, 0.15)',
    border: 'rgba(30, 64, 175, 0.1)',
    text: '#1e40af',
    lightText: '#3b82f6'
  },
  teacher: {
    name: 'ฟ้า',
    primary: '#0ea5e9',
    primaryHover: '#0284c7',
    secondary: '#38bdf8',
    secondaryHover: '#0ea5e9',
    gradient: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
    lightGradient: 'linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%)',
    background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)',
    shadow: 'rgba(14, 165, 233, 0.15)',
    border: 'rgba(14, 165, 233, 0.1)',
    text: '#0ea5e9',
    lightText: '#38bdf8'
  },
  parent: {
    name: 'ชมพู',
    primary: '#ec4899',
    primaryHover: '#db2777',
    secondary: '#f472b6',
    secondaryHover: '#ec4899',
    gradient: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
    lightGradient: 'linear-gradient(135deg, #fce7f3 0%, #fbcfe8 100%)',
    background: 'linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%)',
    shadow: 'rgba(236, 72, 153, 0.15)',
    border: 'rgba(236, 72, 153, 0.1)',
    text: '#ec4899',
    lightText: '#f472b6'
  },
  // Fallback theme (green - current default)
  default: {
    name: 'เขียว',
    primary: '#059669',
    primaryHover: '#047857',
    secondary: '#10b981',
    secondaryHover: '#059669',
    gradient: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
    lightGradient: 'linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%)',
    background: 'linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%)',
    shadow: 'rgba(5, 150, 105, 0.15)',
    border: 'rgba(5, 150, 105, 0.1)',
    text: '#059669',
    lightText: '#10b981'
  }
};

// Get theme colors based on user role
export const getThemeColors = (userRole) => {
  return THEME_COLORS[userRole] || THEME_COLORS.default;
};

// Create themed styles object
export const createThemedStyles = (userRole) => {
  const colors = getThemeColors(userRole);

  return {
    // Common UI components
    button: {
      primary: {
        background: colors.gradient,
        color: 'white',
        border: 'none',
        boxShadow: `0 4px 12px ${colors.shadow}`,
      },
      secondary: {
        background: colors.lightGradient,
        color: colors.text,
        border: `1px solid ${colors.border}`,
        boxShadow: `0 2px 8px ${colors.shadow}`,
      }
    },

    // Cards and containers
    card: {
      background: 'white',
      border: `1px solid ${colors.border}`,
      boxShadow: `0 8px 25px rgba(0, 0, 0, 0.08)`,
      borderRadius: '20px'
    },

    // Page backgrounds
    pageBackground: {
      background: colors.background,
      minHeight: '100vh'
    },

    // Headers
    header: {
      background: colors.gradient,
      color: 'white',
      boxShadow: `0 10px 25px ${colors.shadow}`
    },

    // Forms
    input: {
      focus: {
        borderColor: colors.primary,
        boxShadow: `0 0 0 3px ${colors.border}`
      }
    },

    // Status indicators
    status: {
      success: {
        background: colors.lightGradient,
        color: colors.text,
        border: `1px solid ${colors.border}`
      }
    },

    // Hover effects
    hover: {
      background: colors.border,
      transform: 'translateY(-2px)',
      boxShadow: `0 8px 25px ${colors.shadow}`
    }
  };
};

// Hook to get current user theme
export const useUserTheme = () => {
  // In a real app, this would get the user role from context or auth
  // For now, we'll use a simple approach
  const getUserRole = () => {
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      return user.role || 'default';
    } catch {
      return 'default';
    }
  };

  const userRole = getUserRole();
  const colors = getThemeColors(userRole);
  const styles = createThemedStyles(userRole);

  return {
    role: userRole,
    colors,
    styles,
    themeName: colors.name
  };
};

// CSS Custom Properties generator for dynamic theming
export const generateThemeCSS = (userRole) => {
  const colors = getThemeColors(userRole);

  return `
    :root {
      --theme-primary: ${colors.primary};
      --theme-primary-hover: ${colors.primaryHover};
      --theme-secondary: ${colors.secondary};
      --theme-secondary-hover: ${colors.secondaryHover};
      --theme-gradient: ${colors.gradient};
      --theme-light-gradient: ${colors.lightGradient};
      --theme-background: ${colors.background};
      --theme-shadow: ${colors.shadow};
      --theme-border: ${colors.border};
      --theme-text: ${colors.text};
      --theme-light-text: ${colors.lightText};
    }
  `;
};