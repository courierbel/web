/**
 * JS palette for non-CSS contexts (Yandex Maps markers, canvas, etc.).
 * Keep values in sync with app/globals.css tokens.
 * Prefer CSS classes / var(--color-*) in React style props.
 */
export const Palette = {
  primary: '#551705',
  primaryTint: '#F7F3F3',
  primaryLight: '#F2331B',
  primaryDark: '#0D0201',
  midnight: '#411408',
  heading: '#411408',
  success: '#236727',
  successTint: '#F4F7F4',
  error: '#881212',
  errorTint: '#F9F3F3',
  warning: '#FFC107',
  warningTint: '#FFFCF3',
  warningStrong: '#92400E',
  info: '#2196F3',
  infoTint: '#F4FAFE',
  background: '#FFFFFF',
  surface: '#F5F5F5',
  page: '#F5F5F5',
  border: '#E0E0E0',
  white: '#FFFFFF',
  text: '#212121',
  textMuted: '#757575',
  textSecondary: '#616161',
  textTertiary: '#9E9E9E',
  courierAccepted: '#5D2E21',
  courierAcceptedTint: '#F7F3F3',
  waypointPickup: '#551705',
  waypointDelivery: '#411408',
  zoneOutside: '#F59E0B',
  zoneInside: '#2563EB',
  status: {
    searching: '#8D6E63',
    searchingTint: '#F4F1EF',
    inProgress: '#5D4037',
    inProgressTint: '#EFECEB',
    pickedUp: '#4E342E',
    pickedUpTint: '#EDEBEA',
    completed: '#236727',
    completedTint: '#E9F0E9',
    cancelled: '#9B2828',
    cancelledTint: '#F5EAEA',
  },
} as const;

export const DarkPalette = {
  primary: '#D47862',
  primaryTint: '#2C1C18',
  primaryLight: '#F0715C',
  primaryDark: '#B8614E',
  midnight: '#5A2A1C',
  heading: '#F4EFED',
  success: '#6FBF73',
  successTint: '#1A2A1B',
  error: '#E57373',
  errorTint: '#2A1616',
  warning: '#FFC107',
  warningTint: '#2A2410',
  warningStrong: '#FFD54F',
  info: '#64B5F6',
  infoTint: '#15202A',
  background: '#1C1816',
  surface: '#241F1C',
  page: '#14110F',
  border: '#3A322E',
  white: '#FFFFFF',
  text: '#F4EFED',
  textMuted: '#B3A8A3',
  textSecondary: '#C9BFBA',
  textTertiary: '#8A7F79',
  courierAccepted: '#E0B0A4',
  courierAcceptedTint: '#2C1C18',
  waypointPickup: '#D47862',
  waypointDelivery: '#C4A090',
  zoneOutside: '#FBBF24',
  zoneInside: '#60A5FA',
  status: {
    searching: '#D4B8AE',
    searchingTint: '#2A2422',
    inProgress: '#C4A99E',
    inProgressTint: '#2A2421',
    pickedUp: '#CBB8B0',
    pickedUpTint: '#282320',
    completed: '#6FBF73',
    completedTint: '#1A2A1B',
    cancelled: '#E57373',
    cancelledTint: '#2A1616',
  },
} as const;

/** @deprecated Prefer CSS tokens; kept for gradual migration of map markers. */
export const Colors = {
  primary: Palette.primary,
  primaryTint: Palette.primaryTint,
  primaryLight: Palette.primaryLight,
  primaryDark: Palette.primaryDark,
  midnight: Palette.midnight,
  success: Palette.success,
  successTint: Palette.successTint,
  error: Palette.error,
  errorTint: Palette.errorTint,
  warning: Palette.warning,
  warningTint: Palette.warningTint,
  info: Palette.info,
  infoTint: Palette.infoTint,
  surface: Palette.surface,
  border: Palette.border,
  white: Palette.white,
  textPrimary: Palette.text,
  textSecondary: Palette.textSecondary,
  textTertiary: Palette.textTertiary,
  waypointPickup: Palette.waypointPickup,
  waypointDelivery: Palette.waypointDelivery,
} as const;

export function readCssColor(variable: string, fallback: string): string {
  if (typeof window === 'undefined') {
    return fallback;
  }

  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(variable)
    .trim();

  return value || fallback;
}
