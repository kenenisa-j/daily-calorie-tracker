import type { ViewStyle } from "react-native";

export const colors = {
  background: "#F8FAFC",
  surface: "#FFFFFF",
  surfaceSubtle: "#F1F5F9",
  border: "#E2E8F0",
  borderStrong: "#CBD5E1",

  textPrimary: "#0F172A",
  textSecondary: "#475569",
  textMuted: "#94A3B8",

  accent: "#10B981",
  accentDark: "#059669",
  accentSoft: "#ECFDF5",
  accentBorder: "#A7F3D0",

  danger: "#DC2626",
  dangerSoft: "#FEF2F2",
  dangerBorder: "#FECACA",
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 999,
} as const;

export const cardShadow: ViewStyle = {
  shadowColor: "#0F172A",
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.04,
  shadowRadius: 8,
  elevation: 1,
};
