import { colors, fonts, radii, spacing } from '@/constants/theme';
import { getHomeById } from '@/constants/homes';
import { useSaved } from '@/context/SavedContext';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function HomeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const home = getHomeById(String(id));
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { isSaved, toggleSaved } = useSaved();

  if (!home) {
    return (
      <View style={[styles.missing, { paddingTop: insets.top + 24 }]}>
        <Text style={styles.missingText}>Home not found</Text>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.backLink}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  const saved = isSaved(home.id);

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 140 }}>
        <View style={[styles.hero, { height: width * 1.05 }]}>
          <Image source={{ uri: home.image }} style={styles.heroImage} contentFit="cover" transition={500} />
          <LinearGradient
            colors={['rgba(12,18,16,0.35)', 'transparent', 'rgba(12,18,16,0.55)']}
            style={StyleSheet.absoluteFill}
          />
          <View style={[styles.heroTop, { paddingTop: insets.top + 8 }]}>
            <Pressable style={styles.roundBtn} onPress={() => router.back()}>
              <Ionicons name="chevron-back" size={22} color={colors.white} />
            </Pressable>
            <Pressable
              style={styles.roundBtn}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                toggleSaved(home.id);
              }}
            >
              <Ionicons
                name={saved ? 'heart' : 'heart-outline'}
                size={20}
                color={saved ? colors.danger : colors.white}
              />
            </Pressable>
          </View>
        </View>

        <View style={styles.sheet}>
          <Animated.Text entering={FadeInDown.duration(500)} style={styles.kicker}>
            {home.tag} · {home.region}
          </Animated.Text>
          <Animated.Text entering={FadeInDown.delay(80).duration(550)} style={styles.title}>
            {home.title}
          </Animated.Text>
          <Text style={styles.location}>{home.location}</Text>

          <View style={styles.stats}>
            <Stat label="Guests" value={String(home.guests)} />
            <Stat label="Beds" value={String(home.bedrooms)} />
            <Stat label="Baths" value={String(home.baths)} />
            <Stat label="Rating" value={home.rating.toFixed(2)} />
          </View>

          <Text style={styles.body}>{home.description}</Text>

          <Text style={styles.sectionTitle}>Amenities</Text>
          <View style={styles.amenities}>
            {home.amenities.map((item) => (
              <View key={item} style={styles.amenity}>
                <Text style={styles.amenityText}>{item}</Text>
              </View>
            ))}
          </View>

          <Text style={styles.sectionTitle}>Gallery</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.gallery}>
            {home.gallery.map((uri) => (
              <Image key={uri} source={{ uri }} style={styles.galleryImage} contentFit="cover" />
            ))}
          </ScrollView>

          <View style={styles.host}>
            <View style={styles.hostAvatar}>
              <Text style={styles.hostInitial}>{home.host[0]}</Text>
            </View>
            <View>
              <Text style={styles.hostName}>{home.host}</Text>
              <Text style={styles.hostRole}>{home.hostRole}</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <Animated.View
        entering={FadeInUp.delay(200).springify()}
        style={[styles.bookBar, { paddingBottom: insets.bottom + 12 }]}
      >
        <View>
          <Text style={styles.price}>
            <Text style={styles.priceStrong}>${home.price}</Text>
            <Text style={styles.priceSoft}> / night</Text>
          </Text>
          <Text style={styles.reviews}>{home.reviews} reviews</Text>
        </View>
        <Pressable
          style={styles.bookBtn}
          onPress={() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)}
        >
          <Text style={styles.bookText}>Reserve</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.mist,
  },
  missing: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: colors.mist,
    gap: 12,
  },
  missingText: {
    fontFamily: fonts.display,
    fontSize: 28,
    color: colors.ink,
  },
  backLink: {
    fontFamily: fonts.bodySemi,
    color: colors.pine,
  },
  hero: {
    width: '100%',
  },
  heroImage: {
    ...StyleSheet.absoluteFill,
  },
  heroTop: {
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  roundBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.glassDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheet: {
    marginTop: -28,
    backgroundColor: colors.mist,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
  },
  kicker: {
    fontFamily: fonts.bodyMedium,
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.pineSoft,
    marginBottom: 8,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 42,
    lineHeight: 46,
    color: colors.ink,
  },
  location: {
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.muted,
    marginTop: 6,
    marginBottom: spacing.lg,
  },
  stats: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: spacing.lg,
  },
  stat: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: radii.md,
    paddingVertical: 12,
    alignItems: 'center',
  },
  statValue: {
    fontFamily: fonts.bodyBold,
    fontSize: 16,
    color: colors.ink,
  },
  statLabel: {
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.muted,
    marginTop: 2,
  },
  body: {
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 25,
    color: colors.inkSoft,
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: 26,
    color: colors.ink,
    marginBottom: spacing.sm,
  },
  amenities: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: spacing.xl,
  },
  amenity: {
    backgroundColor: colors.white,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radii.pill,
  },
  amenityText: {
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
    color: colors.inkSoft,
  },
  gallery: {
    gap: 10,
    paddingBottom: spacing.xl,
  },
  galleryImage: {
    width: 220,
    height: 150,
    borderRadius: radii.lg,
  },
  host: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.white,
    borderRadius: radii.xl,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  hostAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.pine,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hostInitial: {
    fontFamily: fonts.brand,
    fontSize: 18,
    color: colors.white,
  },
  hostName: {
    fontFamily: fonts.bodySemi,
    fontSize: 16,
    color: colors.ink,
  },
  hostRole: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.muted,
    marginTop: 2,
  },
  bookBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.white,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.fog,
    paddingHorizontal: spacing.lg,
    paddingTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  priceStrong: {
    fontFamily: fonts.bodyBold,
    fontSize: 22,
    color: colors.ink,
  },
  priceSoft: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.muted,
  },
  price: {},
  reviews: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.mutedSoft,
    marginTop: 2,
  },
  bookBtn: {
    backgroundColor: colors.pine,
    paddingHorizontal: 28,
    paddingVertical: 16,
    borderRadius: radii.lg,
  },
  bookText: {
    fontFamily: fonts.bodySemi,
    fontSize: 15,
    color: colors.white,
  },
});
