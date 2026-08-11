import { useAuth } from '@/auth';
import { FadeUp, RevealMedia } from '@/motion';
import { colors, fonts, radii, spacing } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Link, router } from 'expo-router';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const HERO = require('../assets/brand/hero-villa.png');
const CRAFT = require('../assets/brand/interior-craft.png');

const features = [
  {
    icon: 'sparkles' as const,
    title: 'AI Home Advisor',
    description: 'Cost estimates, design guidance, and construction decisions — powered by Wenestu.',
  },
  {
    icon: 'people' as const,
    title: 'Verified Professionals',
    description: 'Background-checked vendors across 19+ home construction categories.',
  },
  {
    icon: 'calculator' as const,
    title: 'Smart Budget Planning',
    description: 'Track spend, progress, and upcoming tasks across every stage of the build.',
  },
  {
    icon: 'shield-checkmark' as const,
    title: 'Trusted Marketplace',
    description: 'Book with confidence — reviews, ratings, and transparent pricing.',
  },
];

const steps = [
  { step: '01', title: 'Create Your Project', description: 'Plot details, budget, and construction stage.' },
  { step: '02', title: 'Get AI Recommendations', description: 'Category-wise estimates and planning.' },
  { step: '03', title: 'Book Verified Vendors', description: 'Browse professionals and send requests.' },
  { step: '04', title: 'Track Progress', description: 'Milestones, bookings, and reminders.' },
];

const categories = [
  'Flooring',
  'Painting',
  'Electrical',
  'Plumbing',
  'Kitchen',
  'Wardrobes',
  'Bathrooms',
  'Interior Design',
  'Solar',
  'Home Automation',
];

const testimonials = [
  {
    name: 'Priya Sharma',
    city: 'Mumbai',
    text: 'BYOH helped me plan my 3BHK renovation within budget. The AI estimates were surprisingly accurate.',
  },
  {
    name: 'Rahul Mehta',
    city: 'Bangalore',
    text: 'Found excellent vendors for electrical and plumbing. The booking process was seamless.',
  },
  {
    name: 'Anita Desai',
    city: 'Pune',
    text: 'Finally a platform that understands home construction in India — not just another marketplace.',
  },
];

export default function LandingScreen() {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const desktop = Platform.OS === 'web' && width >= 900;
  const { isGuest, enterApp } = useAuth();
  const signedIn = !isGuest;
  const heroH = Math.min(Math.max(height * 0.92, 560), desktop ? 820 : 720);

  return (
    <View style={styles.root}>
      <LandingNav
        signedIn={signedIn}
        desktop={desktop}
        topInset={insets.top}
        onDashboard={() => {
          enterApp();
          router.replace('/home');
        }}
      />

      <ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + 48 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Full-bleed hero — brand, headline, line, CTAs, dominant image */}
        <View style={[styles.hero, { height: heroH }]}>
          <RevealMedia style={StyleSheet.absoluteFill}>
            <Image source={HERO} style={StyleSheet.absoluteFill} contentFit="cover" transition={400} />
          </RevealMedia>
          <LinearGradient
            colors={['rgba(5,5,6,0.55)', 'rgba(5,5,6,0.35)', 'rgba(9,9,11,0.92)', '#09090b']}
            locations={[0, 0.35, 0.78, 1]}
            style={StyleSheet.absoluteFill}
          />

          <View
            style={[
              styles.heroInner,
              {
                paddingTop: insets.top + 88,
                paddingBottom: 48,
                maxWidth: desktop ? 720 : undefined,
              },
            ]}
          >
            <FadeUp delay={80}>
              <Text style={[styles.brandHero, desktop && styles.brandHeroLg]}>BYOH</Text>
            </FadeUp>
            <FadeUp delay={180}>
              <Text style={[styles.headline, desktop && styles.headlineLg]}>
                Build your{'\n'}
                <Text style={styles.headlineAccent}>dream home</Text>
              </Text>
            </FadeUp>
            <FadeUp delay={280}>
              <Text style={[styles.lead, desktop && styles.leadLg]}>
                Design, estimate, and complete your home with AI guidance and verified professionals.
              </Text>
            </FadeUp>
            <FadeUp delay={380}>
              <View style={[styles.ctaRow, desktop && styles.ctaRowDesktop]}>
                <Link href={signedIn ? '/projects/new' : '/sign-up'} asChild>
                  <Pressable style={styles.ctaPrimaryWrap}>
                    <LinearGradient colors={['#6366f1', '#7c3aed']} style={styles.ctaPrimary}>
                      <Text style={styles.ctaPrimaryText}>Start Your Project</Text>
                      <Ionicons name="arrow-forward" size={16} color="#fff" />
                    </LinearGradient>
                  </Pressable>
                </Link>
                <Link href={signedIn ? '/categories' : '/sign-in'} asChild>
                  <Pressable style={styles.ctaSecondary}>
                    <Text style={styles.ctaSecondaryText}>
                      {signedIn ? 'Explore Categories' : 'Sign In'}
                    </Text>
                  </Pressable>
                </Link>
              </View>
            </FadeUp>
          </View>
        </View>

        {/* Craft visual + one purpose */}
        <View style={[styles.section, desktop && styles.sectionDesktop]}>
          <FadeUp>
            <Text style={styles.sectionEyebrow}>The craft</Text>
            <Text style={[styles.sectionTitle, desktop && styles.sectionTitleLg]}>
              Everything you need to build
            </Text>
            <Text style={styles.sectionSub}>
              From planning to completion — one platform for the entire journey.
            </Text>
          </FadeUp>

          <View style={[styles.craftRow, desktop && styles.craftRowDesktop]}>
            <RevealMedia delay={100} style={[styles.craftImageWrap, desktop && styles.craftImageDesktop]}>
              <Image source={CRAFT} style={styles.craftImage} contentFit="cover" transition={400} />
            </RevealMedia>
            <View style={[styles.featureCol, desktop && styles.featureColDesktop]}>
              {features.map((f, i) => (
                <FadeUp key={f.title} delay={120 + i * 70}>
                  <View style={styles.featureRow}>
                    <View style={styles.featureIcon}>
                      <Ionicons name={f.icon} size={18} color={colors.primary} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.featureTitle}>{f.title}</Text>
                      <Text style={styles.featureBody}>{f.description}</Text>
                    </View>
                  </View>
                </FadeUp>
              ))}
            </View>
          </View>
        </View>

        {/* How it works */}
        <View style={[styles.section, desktop && styles.sectionDesktop, styles.sectionAlt]}>
          <FadeUp>
            <Text style={styles.sectionEyebrow}>Process</Text>
            <Text style={[styles.sectionTitle, desktop && styles.sectionTitleLg]}>How it works</Text>
            <Text style={styles.sectionSub}>Four steps to your dream home.</Text>
          </FadeUp>
          <View style={[styles.stepsGrid, desktop && styles.stepsGridDesktop]}>
            {steps.map((s, i) => (
              <FadeUp key={s.step} delay={i * 80} style={[styles.step, desktop && styles.stepDesktop]}>
                <Text style={styles.stepNum}>{s.step}</Text>
                <Text style={styles.stepTitle}>{s.title}</Text>
                <Text style={styles.stepBody}>{s.description}</Text>
              </FadeUp>
            ))}
          </View>
        </View>

        {/* Categories */}
        <View style={[styles.section, desktop && styles.sectionDesktop]}>
          <FadeUp>
            <Text style={styles.sectionEyebrow}>Coverage</Text>
            <Text style={[styles.sectionTitle, desktop && styles.sectionTitleLg]}>
              19+ construction categories
            </Text>
            <Text style={styles.sectionSub}>
              Every aspect of your home, covered by verified professionals.
            </Text>
          </FadeUp>
          <View style={styles.catGrid}>
            {categories.map((c) => (
              <View key={c} style={styles.catChip}>
                <Text style={styles.catText}>{c}</Text>
              </View>
            ))}
            <Pressable
              onPress={() => router.push(signedIn ? '/categories' : '/sign-up')}
              style={styles.catChipAccent}
            >
              <Text style={styles.catAccentText}>View all →</Text>
            </Pressable>
          </View>
        </View>

        {/* Testimonials */}
        <View style={[styles.section, desktop && styles.sectionDesktop]}>
          <FadeUp>
            <Text style={styles.sectionEyebrow}>Homeowners</Text>
            <Text style={[styles.sectionTitle, desktop && styles.sectionTitleLg]}>
              What builders say
            </Text>
          </FadeUp>
          <View style={[styles.quoteGrid, desktop && styles.quoteGridDesktop]}>
            {testimonials.map((t, i) => (
              <FadeUp key={t.name} delay={i * 90} style={[styles.quote, desktop && styles.quoteDesktop]}>
                <Text style={styles.quoteText}>“{t.text}”</Text>
                <Text style={styles.quoteName}>{t.name}</Text>
                <Text style={styles.quoteCity}>{t.city}</Text>
              </FadeUp>
            ))}
          </View>
        </View>

        {/* Closing CTA */}
        <View style={[styles.section, desktop && styles.sectionDesktop]}>
          <FadeUp>
            <View style={styles.closing}>
              <Text style={styles.closingBrand}>BYOH</Text>
              <Text style={styles.closingTitle}>Ready to build?</Text>
              <Text style={styles.closingSub}>
                Join homeowners planning smarter with Wenestu.
              </Text>
              <Pressable onPress={() => router.push('/sign-up')} style={styles.ctaPrimaryWrap}>
                <LinearGradient colors={['#6366f1', '#7c3aed']} style={styles.ctaPrimary}>
                  <Text style={styles.ctaPrimaryText}>Get Started Free</Text>
                </LinearGradient>
              </Pressable>
            </View>
          </FadeUp>
        </View>

        <Text style={styles.footer}>© {new Date().getFullYear()} BYOH — Build Your Own Home</Text>
      </ScrollView>
    </View>
  );
}

function LandingNav({
  signedIn,
  onDashboard,
  desktop,
  topInset,
}: {
  signedIn: boolean;
  onDashboard: () => void;
  desktop: boolean;
  topInset: number;
}) {
  return (
    <View style={[styles.nav, { paddingTop: topInset }]}>
      <View style={styles.navInner}>
        <View style={styles.navBrand}>
          <LinearGradient colors={['#6366f1', '#7c3aed']} style={styles.navLogo}>
            <Text style={styles.navLogoText}>B</Text>
          </LinearGradient>
          <Text style={styles.navBrandText}>BYOH</Text>
        </View>

        {desktop ? (
          <View style={styles.navLinks}>
            <Text style={styles.navLink}>Features</Text>
            <Text style={styles.navLink}>Process</Text>
            <Text style={styles.navLink}>Coverage</Text>
          </View>
        ) : null}

        <View style={styles.navActions}>
          {signedIn ? (
            <Pressable onPress={onDashboard} style={styles.navGhostBtn}>
              <Text style={styles.navGhostBtnText}>Dashboard</Text>
            </Pressable>
          ) : (
            <>
              <Link href="/sign-in" asChild>
                <Pressable style={styles.navTextBtn}>
                  <Text style={styles.navTextBtnLabel}>Sign In</Text>
                </Pressable>
              </Link>
              <Link href="/sign-up" asChild>
                <Pressable>
                  <LinearGradient colors={['#6366f1', '#7c3aed']} style={styles.navCta}>
                    <Text style={styles.navCtaText}>Get Started</Text>
                  </LinearGradient>
                </Pressable>
              </Link>
            </>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },

  nav: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 50,
    backgroundColor: 'rgba(9,9,11,0.45)',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.08)',
    ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(16px)' } as object) : {}),
  },
  navInner: {
    height: 64,
    maxWidth: 1200,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navBrand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  navLogo: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navLogoText: { color: '#fff', fontFamily: fonts.brand, fontSize: 15 },
  navBrandText: {
    color: '#fff',
    fontFamily: fonts.brand,
    fontSize: 20,
    letterSpacing: -0.4,
  },
  navLinks: { flexDirection: 'row', gap: 28 },
  navLink: { color: '#a1a1aa', fontFamily: fonts.sansMedium, fontSize: 14 },
  navActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  navTextBtn: { paddingHorizontal: 10, paddingVertical: 8 },
  navTextBtnLabel: { color: '#d4d4d8', fontFamily: fonts.sansSemi, fontSize: 14 },
  navCta: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: radii.sm },
  navCtaText: { color: '#fff', fontFamily: fonts.sansBold, fontSize: 13 },
  navGhostBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  navGhostBtnText: { color: colors.foreground, fontFamily: fonts.sansBold, fontSize: 13 },

  hero: {
    width: '100%',
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  heroInner: {
    paddingHorizontal: spacing.lg,
    width: '100%',
    alignSelf: 'center',
  },
  brandHero: {
    fontFamily: fonts.brand,
    fontSize: 28,
    letterSpacing: 4,
    color: colors.white,
    marginBottom: 16,
  },
  brandHeroLg: { fontSize: 34, letterSpacing: 6 },
  headline: {
    fontFamily: fonts.sansExtra,
    fontSize: 44,
    lineHeight: 48,
    letterSpacing: -1.4,
    color: colors.white,
  },
  headlineLg: { fontSize: 68, lineHeight: 72, letterSpacing: -2 },
  headlineAccent: { color: '#c4b5fd' },
  lead: {
    marginTop: 18,
    fontFamily: fonts.sans,
    fontSize: 16,
    lineHeight: 24,
    color: 'rgba(250,250,250,0.78)',
    maxWidth: 440,
  },
  leadLg: { fontSize: 18, lineHeight: 28, maxWidth: 520 },
  ctaRow: { marginTop: 28, gap: 12, width: '100%', maxWidth: 420 },
  ctaRowDesktop: { flexDirection: 'row', alignItems: 'center', maxWidth: 520 },
  ctaPrimaryWrap: { borderRadius: radii.sm, overflow: 'hidden', alignSelf: 'flex-start' },
  ctaPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 15,
    paddingHorizontal: 22,
  },
  ctaPrimaryText: { color: '#fff', fontFamily: fonts.sansBold, fontSize: 15 },
  ctaSecondary: {
    borderRadius: radii.sm,
    paddingVertical: 15,
    paddingHorizontal: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignSelf: 'flex-start',
  },
  ctaSecondaryText: { color: colors.white, fontFamily: fonts.sansSemi, fontSize: 15 },

  section: {
    paddingHorizontal: spacing.lg,
    paddingVertical: 64,
    maxWidth: 1100,
    width: '100%',
    alignSelf: 'center',
  },
  sectionDesktop: { paddingVertical: 88 },
  sectionAlt: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    maxWidth: undefined,
    width: '100%',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  sectionEyebrow: {
    fontFamily: fonts.sansSemi,
    fontSize: 12,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.primary,
    marginBottom: 10,
  },
  sectionTitle: {
    fontFamily: fonts.sansExtra,
    fontSize: 30,
    letterSpacing: -0.6,
    color: colors.foreground,
    marginBottom: 10,
  },
  sectionTitleLg: { fontSize: 40, letterSpacing: -1 },
  sectionSub: {
    fontFamily: fonts.sans,
    fontSize: 16,
    lineHeight: 24,
    color: colors.muted,
    maxWidth: 520,
    marginBottom: 36,
  },

  craftRow: { gap: 28 },
  craftRowDesktop: { flexDirection: 'row', alignItems: 'stretch', gap: 40 },
  craftImageWrap: {
    borderRadius: radii.xl,
    overflow: 'hidden',
    height: 280,
    borderWidth: 1,
    borderColor: colors.border,
  },
  craftImageDesktop: { flex: 1.1, height: 420 },
  craftImage: { width: '100%', height: '100%' },
  featureCol: { gap: 18 },
  featureColDesktop: { flex: 1, justifyContent: 'center' },
  featureRow: { flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
  featureIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureTitle: {
    fontFamily: fonts.sansBold,
    fontSize: 16,
    color: colors.foreground,
    marginBottom: 4,
  },
  featureBody: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: colors.muted },

  stepsGrid: { gap: 16 },
  stepsGridDesktop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    maxWidth: 1100,
    alignSelf: 'center',
    width: '100%',
  },
  step: {
    padding: spacing.lg,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cardSolid,
  },
  stepDesktop: { width: '23%', minWidth: 200, flexGrow: 1 },
  stepNum: {
    fontFamily: fonts.brand,
    fontSize: 32,
    color: 'rgba(129,140,248,0.35)',
    marginBottom: 12,
  },
  stepTitle: { fontFamily: fonts.sansBold, fontSize: 16, color: colors.foreground, marginBottom: 6 },
  stepBody: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: colors.muted },

  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  catChip: {
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(255,255,255,0.03)',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  catText: { color: '#d4d4d8', fontFamily: fonts.sansMedium, fontSize: 13 },
  catChipAccent: {
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: 'rgba(129,140,248,0.35)',
    backgroundColor: colors.primaryMuted,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  catAccentText: { color: colors.primaryHover, fontFamily: fonts.sansSemi, fontSize: 13 },

  quoteGrid: { gap: 14, marginTop: 8 },
  quoteGridDesktop: { flexDirection: 'row', flexWrap: 'wrap' },
  quote: {
    padding: spacing.lg,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cardSolid,
  },
  quoteDesktop: { width: '31%', minWidth: 240, flexGrow: 1 },
  quoteText: {
    fontFamily: fonts.sans,
    fontSize: 15,
    lineHeight: 23,
    color: '#e4e4e7',
    marginBottom: 18,
  },
  quoteName: { fontFamily: fonts.sansBold, fontSize: 14, color: colors.foreground },
  quoteCity: { fontFamily: fonts.sans, fontSize: 12, color: colors.muted, marginTop: 2 },

  closing: {
    borderRadius: radii.xxl,
    borderWidth: 1,
    borderColor: 'rgba(129,140,248,0.22)',
    backgroundColor: 'rgba(99,102,241,0.08)',
    paddingVertical: 48,
    paddingHorizontal: 28,
    alignItems: 'center',
    gap: 12,
  },
  closingBrand: {
    fontFamily: fonts.brand,
    fontSize: 18,
    letterSpacing: 4,
    color: colors.primary,
  },
  closingTitle: {
    fontFamily: fonts.sansExtra,
    fontSize: 32,
    letterSpacing: -0.8,
    color: colors.foreground,
    textAlign: 'center',
  },
  closingSub: {
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.muted,
    textAlign: 'center',
    marginBottom: 8,
  },

  footer: {
    textAlign: 'center',
    color: '#52525b',
    fontFamily: fonts.sans,
    fontSize: 12,
    paddingBottom: 28,
  },
});
