import { Atmosphere } from '@/components/Atmosphere';
import { HomeCard } from '@/components/HomeCard';
import { SectionHeader } from '@/components/SectionHeader';
import { homes } from '@/constants/homes';
import { colors, fonts, radii, spacing } from '@/constants/theme';
import { useSaved } from '@/context/SavedContext';
import { Ionicons } from '@expo/vector-icons';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function SavedScreen() {
  const insets = useSafeAreaInsets();
  const { savedIds } = useSaved();
  const savedHomes = homes.filter((home) => savedIds.includes(home.id));

  return (
    <Atmosphere>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 120,
        }}
        showsVerticalScrollIndicator={false}
      >
        <SectionHeader
          title="Saved"
          subtitle={
            savedHomes.length
              ? `${savedHomes.length} places waiting for you`
              : 'Heart a home to keep it close'
          }
        />

        {savedHomes.length === 0 ? (
          <Animated.View entering={FadeIn.duration(500)} style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Ionicons name="heart-outline" size={28} color={colors.pine} />
            </View>
            <Text style={styles.emptyTitle}>Your collection is quiet</Text>
            <Text style={styles.emptyBody}>
              Save homes that feel like they were designed for your next chapter.
            </Text>
          </Animated.View>
        ) : (
          <View style={styles.list}>
            {savedHomes.map((home, index) => (
              <HomeCard key={home.id} home={home} index={index} />
            ))}
          </View>
        )}
      </ScrollView>
    </Atmosphere>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: spacing.lg,
  },
  empty: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.xl,
    backgroundColor: colors.white,
    borderRadius: radii.xl,
    padding: spacing.xl,
    alignItems: 'center',
    gap: 10,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.fog,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  emptyTitle: {
    fontFamily: fonts.display,
    fontSize: 28,
    color: colors.ink,
    textAlign: 'center',
  },
  emptyBody: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 22,
    color: colors.muted,
    textAlign: 'center',
    maxWidth: 280,
  },
});
