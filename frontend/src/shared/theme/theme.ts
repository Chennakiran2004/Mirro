export const theme = {
  colors: {
    ink: '#111111',
    paper: '#FFFFFF',
    accent: '#FF5A1F',
    onAccent: '#111111',
    onInk: '#FFFFFF',
    mutedOnInk: '#B8B8B8',
    borderOnInk: '#666666',
    muted: '#444444',
    grid: '#EBEBEB',
    surfaceHover: '#F3F3F3',
    inkHover: '#2A2A2A',
    success: '#1E7B46',
    danger: '#C2261D',
    cursors: ['#C2385F', '#0B7A6C', '#2456C9', '#8A3FC4', '#B3530B', '#1E7B46'],
    sticky: {
      yellow: '#FFD60A',
      pink: '#FF8FAB',
      blue: '#74C0FC',
      green: '#8CE99A',
    },
  },
  fonts: {
    body: "'Space Grotesk', system-ui, sans-serif",
  },
  fontSizes: {
    xs: '12px',
    sm: '13px',
    md: '14px',
    lg: '16px',
    xl: '24px',
    display: '48px',
  },
  fontWeights: {
    regular: 400,
    medium: 500,
    semibold: 600,
  },
  space: {
    xs: '4px',
    sm: '8px',
    md: '12px',
    lg: '16px',
    xl: '24px',
    xxl: '48px',
  },
  radii: {
    sm: '2px',
    md: '4px',
    pill: '999px',
  },
  borders: {
    ink: '1.5px solid #111111',
  },
  shadows: {
    hard: '3px 3px 0 #111111',
  },
  media: {
    phone: '@media (max-width: 720px)',
  },
  sizes: {
    topBar: '56px',
    control: '44px',
    gridCell: 32,
  },
} as const

export type AppTheme = typeof theme
