export const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:8787";

export const COLORS = {
  primary: "#6C5CE7",
  primaryLight: "#A29BFE",
  secondary: "#00CEC9",
  background: "#0F0F23",
  surface: "#1A1A2E",
  surfaceLight: "#252542",
  text: "#FFFFFF",
  textSecondary: "#A0A0B8",
  textMuted: "#6B6B80",
  danger: "#FF6B6B",
  warning: "#FFEAA7",
  success: "#55EFC4",
  border: "#2D2D4A",
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const FONT_SIZES = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
} as const;

export function formatCurrency(amount: number | string, currency = "USD"): string {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(num);
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export const CATEGORY_ICONS: Record<string, string> = {
  restaurant: "restaurant",
  car: "car",
  cart: "cart",
  film: "film",
  flash: "flash",
  medkit: "medkit",
  school: "school",
  airplane: "airplane",
  basket: "basket",
  home: "home",
  person: "person",
  "ellipsis-horizontal": "ellipsis-horizontal",
};
