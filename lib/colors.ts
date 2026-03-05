export const C = {
  bg: "#F7F5F0",
  card: "#FFFFFF",
  primary: "#2D6A4F",
  primaryLight: "#40916C",
  primaryPale: "#D8F3DC",
  accent: "#E07A5F",
  accentLight: "#F4845F",
  warm: "#F2CC8F",
  warmLight: "#FFF3DB",
  text: "#2B2B2B",
  textLight: "#6B7280",
  border: "#E5E1D8",
  success: "#2D6A4F",
  error: "#E07A5F",
  shadow: "0 2px 12px rgba(0,0,0,0.06)",
  shadowHover: "0 4px 20px rgba(0,0,0,0.10)",
};

export interface CatTheme {
  accent: string;
  pastel: string;
  cardBg: string;
  textDark: string;
}

export const CAT_THEMES: Record<string, CatTheme> = {
  rehab: { accent: "#2D6A4F", pastel: "#A8D5BA", cardBg: "#E8F5E9", textDark: "#1B4332" },
  cognitive: { accent: "#E07A5F", pastel: "#F5C6AA", cardBg: "#FFF3E0", textDark: "#7C2D12" },
  leisure: { accent: "#6366F1", pastel: "#B8C4E8", cardBg: "#EDE7F6", textDark: "#312E81" },
};
