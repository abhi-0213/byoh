import { colors, fonts, radii, spacing } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type Props = {
  href: string;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  /** Tab colour + icon tint — a small identifying detail, not a full glow */
  accent?: string;
  wide?: boolean;
};

/**
 * A quiet card with a coloured tab along the top edge, like a labelled
 * folder — not a glowing gradient blob in the corner.
 */
export function ActionCard({
  href,
  title,
  description,
  icon,
  accent = colors.primary,
  wide = false,
}: Props) {
  return (
    <Link href={href as any} asChild>
      <Pressable
        style={({ pressed }) => [
          styles.wrap,
          wide ? styles.wrapWide : null,
          pressed ? styles.pressed : null,
        ]}
      >
        <View style={[styles.card, wide ? styles.cardWide : null]}>
          <View style={[styles.tab, { backgroundColor: accent }]} />
          <View style={styles.top}>
            <Ionicons name={icon} size={17} color={accent} />
            <Ionicons name="arrow-forward" size={14} color={colors.muted} />
          </View>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.desc}>{description}</Text>
        </View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexBasis: '47%',
    flexGrow: 1,
    minWidth: 150,
  },
  wrapWide: {
    flexBasis: '30%',
    minWidth: 220,
    maxWidth: 360,
  },
  pressed: { opacity: 0.88, transform: [{ scale: 0.985 }] },
  card: {
    borderRadius: radii.lg,
    padding: spacing.md,
    paddingTop: spacing.md + 3,
    minHeight: 148,
    backgroundColor: colors.cardSolid,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    gap: 8,
  },
  cardWide: {
    minHeight: 168,
    padding: spacing.lg,
    paddingTop: spacing.lg + 3,
  },
  tab: {
    position: 'absolute',
    top: 0,
    left: 14,
    width: 28,
    height: 3,
    borderRadius: 2,
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  title: {
    color: colors.foreground,
    fontFamily: fonts.sansBold,
    fontSize: 16,
    letterSpacing: -0.2,
  },
  desc: {
    color: colors.muted,
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
  },
});
