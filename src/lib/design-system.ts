/**
 * Design System Constants - Sales CRM Premium Enterprise Edition
 *
 * This file defines the complete design system for the Sales CRM application.
 * It includes:
 * - Color palette (deep indigo primary, soft violet secondary, cool greys, accent colors)
 * - Typography tokens
 * - Spacing tokens
 * - Border radius tokens
 * - Shadow tokens
 * - Transition tokens
 *
 * The design system follows premium enterprise SaaS UI standards with a clean,
 * modern aesthetic using Royal Blue as primary and soft Violet as secondary,
 * very light cool grey backgrounds, deep navy charcoal text, and subtle accent colors.
 */

// Type definitions
export type ColorPalette = typeof colorPalette;
export type ColorTokens = Record<string, string | number | Record<string, string | number>>;

/**
 * Primary Brand Colors
 * Main brand color: Royal Blue (#2563EB)
 * Primary hover: Blue-700 (#1D4ED8)
 * Light background: Blue-50 (#F0F4FF)
 * Secondary brand: Soft Violet (#8B5CF6 equivalent)
 * Violet hover: Violet-700 (#5B21B6)
 * Violet light: Violet-50 (#FAF5FF)
 */

export const colorPalette = {
  // Primary brand colors - Royal Blue
  primary: {
    50: "#F0F4FF",   // very light cool grey background tint
    100: "#E4E9F7",
    200: "#C5D0F2",
    300: "#9CB7E2",
    400: "#6F9FE8",
    500: "#4F86E0",
    600: "#2563EB", // main brand color - Royal Blue
    700: "#1D4ED8", // primary hover
    800: "#1E40AF",
    900: "#1E3A8A",
    950: "#172554",
  },

  // Secondary brand colors - Soft Violet (secondary brand)
  secondary: {
    50: "#FAF5FF",
    100: "#E9D8FD",
    200: "#C4B5fd",
    300: "#A78BF5",
    400: "#8B5CF6",
    500: "#7C3AED",
    600: "#6D28D9",
    700: "#5B21B6",
    800: "#4C1D95",
    900: "#3E125D",
    950: "#2E1068",
  },

  // Neutral colors - Cool greys
  neutral: {
    50: "#F8FAFC",   // Soft White - main background
    100: "#F1F5F9",
    200: "#E2E8F0",  // borders
    300: "#CBD5E1",
    400: "#94A3B8",
    500: "#64748B",  // secondary text
    600: "#475569",
    700: "#334155",  // deep navy charcoal text
    800: "#1E293B",  // main text - deep navy
    900: "#0F172A",  // darker text
    950: "#020617",
  },

  // Muted/neutral tones
  muted: {
    50: "#F9FAFB",
    100: "#F3F4F6",
    200: "#E5E7EB",
    300: "#D1D5DB",
    400: "#9CA3AF",
    500: "#6B7280",
    600: "#4B5563",
    700: "#374151",
    800: "#1F2937",
    900: "#111827",
  },

  // Status colors
  success: {
    50: "#F0FDF4",
    100: "#DCFCE7",
    200: "#BBF7D0",
    300: "#86EFAC",
    400: "#4ADE80",
    500: "#22C55E",
    600: "#16A34A",
    700: "#15803D",
    800: "#166534",
    900: "#14532D",
  },

  // Warning colors
  warning: {
    50: "#FFFBEB",
    100: "#FEF3C7",
    200: "#FDE68A",
    300: "#FCD34D",
    400: "#FBBF24",
    500: "#F59E0B",
    600: "#D97706",
    700: "#B45309",
    800: "#92400E",
    900: "#7C3A08",
  },

  // Danger/Error colors
  danger: {
    50: "#FEF2F2",
    100: "#FEE2E2",
    200: "#FECACA",
    300: "#FCA5A5",
    400: "#F87171",
    500: "#EF4444",
    600: "#DC2626",
    700: "#B91C1C",
    800: "#991B1B",
    900: "#7F1717",
  },
};

/**
 * Typography Tokens
 * Font family and size tokens for consistent typography
 */
export const typography: ColorTokens = {
  fontFamily: "'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  fontSize: {
    xs: "0.75rem",    // 12px
    sm: "0.875rem",   // 14px
    base: "1rem",     // 16px
    lg: "1.125rem",   // 18px
    xl: "1.25rem",    // 20px
    "2xl": "1.5rem",  // 24px
    "3xl": "1.875rem", // 30px
    "4xl": "2.25rem", // 36px
  },
  fontWeight: {
    normal: "400",
    medium: "500",
    semibold: "600",
    bold: "700",
  },
  lineHeight: {
    tight: "1.25",
    normal: "1.5",
    relaxed: "1.625",
  },
};

/**
 * Spacing Tokens
 * Consistent 8px spacing system
 */
export const spacing: ColorTokens = {
  0: "0",
  1: "0.25rem",  // 4px
  2: "0.5rem",   // 8px
  3: "0.75rem",  // 12px
  4: "1rem",     // 16px
  5: "1.25rem",  // 20px
  6: "1.5rem",   // 24px
  8: "2rem",     // 32px
  10: "2.5rem",  // 40px
  12: "3rem",    // 48px
  16: "4rem",    // 64px
  20: "5rem",    // 80px
  24: "6rem",    // 96px,
};

/**
 * Border Radius Tokens
 * Consistent border radius values for all UI elements (12px-16px for premium feel)
 */
export const borderRadius: ColorTokens = {
  none: "0",
  sm: "0.25rem",   // 4px
  md: "0.375rem",  // 6px
  lg: "0.5rem",    // 8px
  xl: "0.75rem",   // 12px
  "2xl": "1rem",   // 16px
  "3xl": "1.5rem", // 24px
  full: "9999px",
};

/**
 * Shadow Tokens
 * Consistent shadow values for depth and elevation (subtle, professional)
 */
export const shadow: ColorTokens = {
  none: "none",
  sm: "0 1px 2px 0 rgb(0 0 0 / 0.03)",
  md: "0 4px 6px -1px rgb(0 0 0 / 0.05), 0 2px 4px -2px rgb(0 0 0 / 0.03)",
  lg: "0 10px 15px -3px rgb(0 0 0 / 0.05), 0 4px 6px -4px rgb(0 0 0 / 0.03)",
  xl: "0 20px 25px -5px rgb(0 0 0 / 0.05), 0 8px 10px -6px rgb(0 0 0 / 0.03)",
  "2xl": "0 25px 50px -12px rgb(0 0 0 / 0.1)",
  inner: "inset 0 2px 4px 0 rgb(0 0 0 / 0.03)",
};

/**
 * Transition Tokens
 * Consistent transition timing for all UI elements
 */
export const transition: ColorTokens = {
  fast: "150ms cubic-bezier(0.4, 0, 0.2, 1)",
  normal: "200ms cubic-bezier(0.4, 0, 0.2, 1)",
  slow: "300ms cubic-bezier(0.4, 0, 0.2, 1)",
};

/**
 * Z-Index Tokens
 */
export const zIndex: ColorTokens = {
  hide: -1,
  base: 0,
  dropdown: 100,
  sticky: 200,
  fixed: 300,
  modalBackdrop: 400,
  modal: 500,
  popover: 600,
  tooltip: 700,
};

/**
 * Breakpoints
 */
export const breakpoints = {
  sm: "640px",
  md: "768px",
  lg: "1024px",
  xl: "1280px",
  "2xl": "1536px",
};

/**
 * UI Components - Design System Components
 * These are the reusable components that follow the design system
 */

export type ButtonStyle = "primary" | "secondary" | "outline" | "ghost" | "danger";

export interface ButtonProps {
  variant?: ButtonStyle;
  size?: "sm" | "md" | "lg";
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
}

export type CardStyle = "default" | "outlined" | "elevated";

export interface CardProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
  style?: CardStyle;
  padding?: "none" | "sm" | "md" | "lg";
  hoverable?: boolean;
}

export type BadgeTone = "primary" | "secondary" | "success" | "warning" | "danger" | "teal" | "neutral";

export interface BadgeProps {
  tone: BadgeTone;
  count?: number;
  className?: string;
  children?: React.ReactNode;
  size?: "sm" | "md" | "lg";
  dot?: boolean;
}

/**
 * Layout Components
 */
export type LayoutType = "default" | "withSidebar" | "compact" | "compactWithSidebar";

export interface LayoutProps {
  children: React.ReactNode;
  title?: string;
  hasSidebar?: boolean;
  hasHeader?: boolean;
  hasFooter?: boolean;
}

export interface HeaderProps {
  title?: string;
  hasSearch?: boolean;
  hasNotifications?: boolean;
  user?: {
    name: string;
    role: string;
    avatarUrl?: string;
  };
}

export interface SidebarProps {
  links: Array<{
    href: string;
    label: string;
    icon: string;
    active?: boolean;
    badgeCount?: number;
    role?: "manager" | "rep" | "all";
  }>;
  userRole: string;
  alertCount?: number;
}

/**
 * Utility Types
 */
export type ColorValue = string | number;
export type SpacingValue = string | number;
export type BorderRadiusValue = string | number;
export type ShadowValue = string | number;
export type TransitionValue = string | number;

/**
 * Design System Implementation Notes:
 *
 * 1. All color values are defined in the colorPalette object
 * 2. Typography, spacing, border radius, shadow, and transition tokens are defined as tokens
 * 3. All components should use these tokens for consistency
 * 4. The design system supports both light and dark modes
 * 5. All components should have proper accessibility attributes
 * 6. All components should be responsive
 *
 * Color Palette Summary:
 * - Background: #F8FAFC (neutral-50)
 * - Card/Surface: #FFFFFF (white)
 * - Primary: #2563EB (primary-600) - Royal Blue
 * - Primary Hover: #1D4ED8 (primary-700)
 * - Primary Light: #F0F4FF (primary-50)
 * - Secondary: #8B5CF6 (secondary-400 / secondary-600) - Soft Violet
 * - Secondary Light: #FAF5FF (secondary-50)
 * - Text Primary: #334155 (neutral-700) - Deep navy charcoal
 * - Text Secondary: #64748B (neutral-500)
 * - Muted: #6B7280 (neutral-500)
 * - Borders: #E2E8F0 (neutral-200)
 * - Success: #22C55E (success-500)
 * - Warning: #F59E0B (warning-500)
 * - Danger: #EF4444 (danger-500)
 */