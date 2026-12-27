/**
 * Semantic design tokens shared across web and Expo mobile app.
 * Upgraded modern Indigo + Emerald + Warm Amber palette.
 */
export const designTokens = {
  colors: {
    primary: '#1E1B4B',
    primaryHover: '#151238',
    secondary: '#475569',
    accent: '#4F46E5',
    accentHover: '#4338CA',
    background: '#FAFBFD',
    surface: '#FFFFFF',
    textMain: '#0F172A',
    textSecondary: '#64748B',
    textMutedAccessible: '#475569',
    success: '#10B981',
    successSurface: '#ECFDF5',
    warning: '#F59E0B',
    warningSurface: '#FFFBEB',
    error: '#EF4444',
    errorSurface: '#FEF2F2',
    border: '#E2E8F0',
    borderStrong: '#CBD5E1',
  },
  radii: {
    sm: '6px',
    md: '10px',
    lg: '14px',
    xl: '20px',
    full: '9999px',
  },
  shadows: {
    xs: '0 1px 2px 0 rgba(30, 27, 75, 0.04)',
    sm: '0 2px 8px -1px rgba(30, 27, 75, 0.07), 0 1px 2px -1px rgba(30, 27, 75, 0.04)',
    md: '0 10px 26px -6px rgba(79, 70, 229, 0.12), 0 2px 8px -2px rgba(30, 27, 75, 0.05)',
    lg: '0 20px 44px -12px rgba(30, 27, 75, 0.18)',
  },
  motion: {
    fast: '150ms',
    base: '200ms',
    slow: '280ms',
    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
  },
} as const;

export type DesignTokens = typeof designTokens;
