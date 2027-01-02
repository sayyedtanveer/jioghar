export const JioGharColors = {
  canvas: '#F7F7F2',
  surface: '#FFFFFF',
  inkPrimary: '#142D35',
  inkSecondary: '#52666B',
  primary: '#136B60',
  primaryHover: '#0C5148',
  successSurface: '#E8F3ED',
  warningSurface: '#FFF6DE',
  warningInk: '#855D13',
  errorInk: '#AD3636',
  accent: '#BD5738',
  border: '#DCE5DF',
  controlBorder: '#758D80',
  brandGold: '#C49B63',
  softSurface: '#EEF5EF'
} as const;

export const JioGharRadii = { control: 10, card: 16, hero: 24, pill: 999 } as const;

/** Approved semantic scale; native surfaces remain opaque for reliable Android/iOS rendering. */
export const JioGharSpacing = {micro:4,related:8,component:16,separation:24,section:32,major:48,hero:64} as const;
export const JioGharTypography = {display:32,heading:20,body:16,caption:14} as const;
export const JioGharTouchTarget = 48;
export const JioGharMotion = {transitionMs:180} as const;
export const JioGharElevation = {card:2,overlay:4} as const;
