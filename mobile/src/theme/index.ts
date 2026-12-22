// Palette taken from the web app (frontend/src/**/*.css): #FF4500 brand orange, #f9f5f0 page background.
export const colors = {
  primary: "#FF4500",
  primaryDark: "#E03D00",
  primarySoft: "#FFF4F0",
  accent: "#FF6A00",
  background: "#F9F5F0",
  surface: "#FFFFFF",
  border: "#F0E8E0",
  text: "#1A1A1A",
  textMuted: "#6B6B6B",
  textFaint: "#9A9A9A",
  success: "#2E7D32",
  successSoft: "#E6F9ED",
  warning: "#E65100",
  warningSoft: "#FFF3E0",
  info: "#1565C0",
  infoSoft: "#E3F2FD",
  danger: "#D32F2F",
  dangerSoft: "#FDECEA",
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const radius = { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 } as const;

export const font = {
  regular: "System",
  sizes: { xs: 11, sm: 13, md: 15, lg: 18, xl: 22, xxl: 28 },
} as const;

export const shadow = {
  card: {
    shadowColor: "#B23C00",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
} as const;
