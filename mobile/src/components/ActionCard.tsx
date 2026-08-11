import { colors, fonts, radii, spacing } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type Props = {
  href: string;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  /** Soft accent blob color — matches web ActionCard, not a full fill */
  accent?: string;
  wide?: boolean;
};

/**
 * Quiet solid cards like frontend ActionCard — icon chip + title + description.
 * Avoids loud full-bleed gradient tiles.
 */
export function ActionCard({
  href,
  title,
  description,
  icon,
  accent = '#6366f1',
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
          <LinearGradient
            colors={[accent, 'transparent']}
            style={styles.blob}
            start={{ x: 1, y: 0 }}
            end={{ x: 0.2, y: 1 }}
          />
          <View style={styles.top}>
            <View style={styles.iconWrap}>
              <Ionicons name={icon} size={18} color={colors.primary} />
            </View>
            <Ionicons name="arrow-forward" size={16} color={colors.muted} />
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
  },
  blob: {
    position: 'absolute',
    right: -40,
    top: -40,
    width: 120,
    height: 120,
    borderRadius: 60,
    opacity: 0.22,
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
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
