export const MATTE_TONES = {
  amber: {
    lightBg: '#fcf7ec', lightBorder: '#eadcc0', lightPanel: '#f5e6c4', lightIcon: '#8a5d10',
    darkBg: 'rgba(120, 86, 30, 0.22)', darkBorder: 'rgba(234, 191, 108, 0.28)', darkPanel: 'rgba(234, 191, 108, 0.20)', darkIcon: '#f3d085',
  },
  sage: {
    lightBg: '#eef6f2', lightBorder: '#cde2d7', lightPanel: '#d8ece2', lightIcon: '#1f644c',
    darkBg: 'rgba(34, 96, 75, 0.24)', darkBorder: 'rgba(125, 206, 177, 0.28)', darkPanel: 'rgba(125, 206, 177, 0.20)', darkIcon: '#93dbc1',
  },
  blue: {
    lightBg: '#eff4fb', lightBorder: '#cedcf0', lightPanel: '#dce8f8', lightIcon: '#255391',
    darkBg: 'rgba(42, 74, 128, 0.26)', darkBorder: 'rgba(138, 178, 236, 0.30)', darkPanel: 'rgba(138, 178, 236, 0.20)', darkIcon: '#a7c8f5',
  },
  coral: {
    lightBg: '#fbf1f1', lightBorder: '#e9cece', lightPanel: '#f4dcdc', lightIcon: '#8f3030',
    darkBg: 'rgba(126, 48, 52, 0.24)', darkBorder: 'rgba(232, 146, 146, 0.28)', darkPanel: 'rgba(232, 146, 146, 0.20)', darkIcon: '#f2b1b1',
  },
  indigo: {
    lightBg: '#f3f1fb', lightBorder: '#d7d1ee', lightPanel: '#e5e0f7', lightIcon: '#4c3a94',
    darkBg: 'rgba(67, 50, 128, 0.28)', darkBorder: 'rgba(167, 152, 232, 0.32)', darkPanel: 'rgba(167, 152, 232, 0.22)', darkIcon: '#c8bcf7',
  },
}

export function getMatteCardStyle(tone, dark) {
  const t = MATTE_TONES[tone] || MATTE_TONES.blue
  return {
    backgroundColor: dark ? t.darkBg : t.lightBg,
    border: `1px solid ${dark ? t.darkBorder : t.lightBorder}`,
    backdropFilter: dark ? 'blur(14px)' : 'none',
    WebkitBackdropFilter: dark ? 'blur(14px)' : 'none',
    boxShadow: dark
      ? 'inset 0 1px 0 rgba(255,255,255,0.14), 0 8px 20px -6px rgba(0,0,0,0.45)'
      : 'inset 0 1px 0 rgba(255,255,255,0.85), 0 4px 14px -4px rgba(15,23,42,0.07)',
  }
}

export function getMattePanelStyle(tone, dark) {
  const t = MATTE_TONES[tone] || MATTE_TONES.blue
  return {
    backgroundColor: dark ? t.darkPanel : t.lightPanel,
    color: dark ? t.darkIcon : t.lightIcon,
    border: `1px solid ${dark ? t.darkBorder : t.lightBorder}`,
  }
}
