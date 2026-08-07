import { colors, radii, spacing } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type Props = {
  href: string;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  colors: [string, string];
  wide?: boolean;
};

export function ActionCard({
  href,
  title,
  description,
  icon,
  colors: gradient,
  wide = false,
}: Props) {
  return (
    <Link href={href as any} asChild>
      <Pressable style={StyleSheet.flatten([styles.wrap, wide ? styles.wrapWide : null])}>
        <LinearGradient
          colors={gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.flatten([styles.card, wide ? styles.cardWide : null])}
        >
          <View style={styles.iconWrap}>
            <Ionicons name={icon} size={20} color={colors.white} />
          </View>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.desc}>{description}</Text>
        </LinearGradient>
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
  card: {
    borderRadius: radii.lg,
    padding: spacing.md,
    minHeight: 148,
    gap: 8,
  },
  cardWide: {
    minHeight: 168,
    padding: spacing.lg,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  title: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  desc: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 12,
    lineHeight: 17,
  },
});
