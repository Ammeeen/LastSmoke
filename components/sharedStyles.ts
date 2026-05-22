import { StyleSheet } from 'react-native';

// The Colors type — mirrors both DARK_COLORS and LIGHT_COLORS from ThemeContext
export type Colors = {
  bg: string;
  surface: string;
  card: string;
  border: string;
  borderFaint: string;
  accent: string;
  accentDim: string;
  text: string;
  textMuted: string;
  textFaint: string;
};

export const DANGER = '#c87a6a';
export const SUCCESS = '#7ab87a';

/**
 * Returns a StyleSheet of shared primitives, keyed to the current theme colors.
 * Import and call this at the top of each screen:
 *
 *   const sh = shared(colors);
 */
export function shared(c: Colors) {
  return StyleSheet.create({
    // ── Layout ────────────────────────────────────────────────────────────────
    safe: {
      flex: 1,
      backgroundColor: c.bg,
    },
    scroll: {
      padding: 20,
      paddingBottom: 48,
    },

    // ── Typography ────────────────────────────────────────────────────────────
    screenTitle: {
      fontFamily: 'DMSerifDisplay_400Regular',
      fontSize: 28,
      color: c.text,
      letterSpacing: -0.5,
      marginBottom: 24,
    },
    sectionLabel: {
      fontFamily: 'DMSans_400Regular',
      fontSize: 10,
      letterSpacing: 1.5,
      textTransform: 'uppercase' as const,
      color: c.textMuted,
      marginBottom: 8,
      marginLeft: 4,
    },
    bodyText: {
      fontFamily: 'DMSans_400Regular',
      fontSize: 15,
      color: c.text,
    },
    mutedText: {
      fontFamily: 'DMSans_400Regular',
      fontSize: 14,
      color: c.textMuted,
    },
    faintText: {
      fontFamily: 'DMSans_400Regular',
      fontSize: 12,
      color: c.textFaint,
    },
    label: {
      fontFamily: 'DMSans_400Regular',
      fontSize: 9,
      letterSpacing: 1.5,
      textTransform: 'uppercase' as const,
      color: c.textMuted,
      marginBottom: 2,
    },
    serifValue: {
      fontFamily: 'DMSerifDisplay_400Regular',
      fontSize: 22,
      color: c.accent,
      letterSpacing: -0.5,
    },
    serifLarge: {
      fontFamily: 'DMSerifDisplay_400Regular',
      fontSize: 18,
      color: c.text,
    },
    footer: {
      fontFamily: 'DMSans_400Regular',
      fontSize: 11,
      color: c.textFaint,
      textAlign: 'center' as const,
      letterSpacing: 1,
      marginTop: 8,
    },

    // ── Cards ─────────────────────────────────────────────────────────────────
    card: {
      backgroundColor: c.surface,
      borderWidth: 0.5,
      borderColor: c.border,
      borderRadius: 16,
      marginBottom: 24,
      overflow: 'hidden' as const,
    },
    statCard: {
      flex: 1,
      backgroundColor: c.surface,
      borderWidth: 0.5,
      borderColor: c.border,
      borderRadius: 14,
      padding: 14,
    },

    // ── Rows (used in settings-style lists) ───────────────────────────────────
    row: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      paddingHorizontal: 16,
      paddingVertical: 14,
    },
    rowLeft: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 12,
    },
    divider: {
      height: 0.5,
      backgroundColor: c.border,
      marginLeft: 58,
    },

    // ── Icon button wrap ──────────────────────────────────────────────────────
    iconWrap: {
      width: 30,
      height: 30,
      borderRadius: 8,
      backgroundColor: c.card,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    iconWrapDanger: {
      backgroundColor: DANGER + '22',
    },

    // ── Inline editable value ─────────────────────────────────────────────────
    editableValue: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
    },
    inputRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: 4,
    },
    input: {
      fontFamily: 'DMSans_400Regular',
      fontSize: 14,
      color: c.text,
      backgroundColor: c.card,
      borderWidth: 0.5,
      borderColor: c.accent,
      borderRadius: 8,
      paddingHorizontal: 10,
      paddingVertical: 4,
      minWidth: 52,
      textAlign: 'center' as const,
    },
    inputUnit: {
      fontFamily: 'DMSans_400Regular',
      fontSize: 13,
      color: c.textMuted,
    },
    saveBtn: {
      backgroundColor: c.accent + '22',
      borderWidth: 0.5,
      borderColor: c.accent,
      borderRadius: 8,
      paddingHorizontal: 10,
      paddingVertical: 4,
    },
    saveBtnText: {
      fontFamily: 'DMSans_400Regular',
      fontSize: 12,
      color: c.accent,
    },

    // ── Progress bar ──────────────────────────────────────────────────────────
    progressTrack: {
      height: 2,
      backgroundColor: c.border,
      borderRadius: 1,
      marginBottom: 12,
      overflow: 'hidden' as const,
    },
    progressFill: {
      height: 2,
      borderRadius: 1,
    },

    // ── Badge / pill ──────────────────────────────────────────────────────────
    badge: {
      alignSelf: 'center' as const,
      backgroundColor: c.card,
      borderWidth: 0.5,
      borderColor: c.border,
      borderRadius: 20,
      paddingHorizontal: 14,
      paddingVertical: 4,
    },
    badgeText: {
      fontFamily: 'DMSans_400Regular',
      fontSize: 11,
      letterSpacing: 1.5,
      textTransform: 'uppercase' as const,
      color: c.accentDim,
    },

    // ── Empty state ───────────────────────────────────────────────────────────
    emptyState: {
      alignItems: 'center' as const,
      paddingTop: 60,
    },
    emptyText: {
      fontFamily: 'DMSerifDisplay_400Regular',
      fontSize: 20,
      color: c.textMuted,
    },
    emptySubtext: {
      fontFamily: 'DMSans_400Regular',
      fontSize: 12,
      color: c.textFaint,
      marginTop: 6,
    },
  });
}
