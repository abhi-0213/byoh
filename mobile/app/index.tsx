import { useAuth } from '@/auth';
import { colors, radii, spacing } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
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

const features = [
  {
    icon: 'sparkles' as const,
    title: 'AI Home Advisor',
    description:
      'Get intelligent cost estimates, design recommendations, and construction guidance powered by AI.',
  },
  {
    icon: 'people' as const,
    title: 'Verified Professionals',
    description:
      'Connect with background-verified vendors across 19+ home construction categories.',
  },
  {
    icon: 'calculator' as const,
    title: 'Smart Budget Planning',
    description:
      'Track your budget, progress, and upcoming tasks across every stage of construction.',
  },
  {
    icon: 'shield-checkmark' as const,
    title: 'Trusted Marketplace',
    description: 'Book vendors with confidence — reviews, ratings, and transparent pricing.',
  },
  {
    icon: 'color-palette' as const,
    title: 'Design Visualization',
    description: 'Visualize your dream home with AI-powered image generation (coming soon).',
  },
];

const steps = [
  { step: '01', title: 'Create Your Project', description: 'Enter plot details, budget, and construction stage.' },
  { step: '02', title: 'Get AI Recommendations', description: 'Receive cost estimates and category-wise planning.' },
  { step: '03', title: 'Book Verified Vendors', description: 'Browse professionals and send booking requests.' },
  { step: '04', title: 'Track Progress', description: 'Monitor construction milestones and manage bookings.' },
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
    text: 'BYOH helped me plan my 3BHK renovation within budget. The AI estimates were surprisingly accurate!',
  },
  {
    name: 'Rahul Mehta',
    city: 'Bangalore',
    text: 'Found excellent vendors for electrical and plumbing work. The booking process was seamless.',
  },
  {
    name: 'Anita Desai',
    city: 'Pune',
    text: 'Finally a platform that understands home construction in India. Not just another marketplace.',
  },
];

export default function LandingScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const desktop = Platform.OS === 'web' && width >= 900;
  const { isGuest, enterApp } = useAuth();
  const signedIn = !isGuest;

  return (
    <View style={styles.root}>
      <LandingNav
        signedIn={signedIn}
        desktop={desktop}
        onDashboard={() => {
          enterApp();
          router.replace('/home');
        }}
      />
      <ScrollView
        contentContainerStyle={{
          paddingBottom: insets.bottom + 40,
          paddingTop: 72,
        }}
      >
        {/* Hero — matches byoh-web */}
        <View style={[styles.hero, desktop && styles.heroDesktop]}>
          <View style={styles.badge}>
            <Ionicons name="sparkles" size={14} color="#c4b5fd" />
            <Text style={styles.badgeText}>AI-Powered Home Construction Platform</Text>
          </View>
          <Text style={[styles.h1, desktop && styles.h1Desktop]}>
            Build Your <Text style={styles.h1Grad}>Dream Home</Text>
          </Text>
          <Text style={styles.lead}>
            Design, estimate, plan and complete your home with AI guidance and verified professionals.
            Not a contractor marketplace — your personal construction advisor.
          </Text>
          <View style={[styles.ctaRow, desktop && styles.ctaRowDesktop]}>
            <Pressable
              onPress={() => router.push(signedIn ? '/projects/new' : '/sign-up')}
              style={styles.ctaPrimaryWrap}
            >
              <LinearGradient colors={['#7c3aed', '#4f46e5']} style={styles.ctaPrimary}>
                <Text style={styles.ctaPrimaryText}>Start Your Project</Text>
                <Ionicons name="arrow-forward" size={16} color="#fff" />
              </LinearGradient>
            </Pressable>
            <Pressable onPress={() => router.push(signedIn ? '/categories' : '/sign-up')} style={styles.ctaSecondary}>
              <Text style={styles.ctaSecondaryText}>Explore Categories</Text>
            </Pressable>
          </View>
        </View>

        {/* Features */}
        <Section title="Everything you need to build" subtitle="From planning to completion — one platform for your entire journey.">
          <View style={[styles.grid, desktop && styles.grid3]}>
            {features.map((f) => (
              <View key={f.title} style={[styles.card, desktop && styles.cardThird]}>
                <View style={styles.iconBox}>
                  <Ionicons name={f.icon} size={22} color="#a78bfa" />
                </View>
                <Text style={styles.cardTitle}>{f.title}</Text>
                <Text style={styles.cardBody}>{f.description}</Text>
              </View>
            ))}
          </View>
        </Section>

        {/* How it works */}
        <Section title="How it works" subtitle="Four simple steps to your dream home.">
          <View style={[styles.grid, desktop && styles.grid4]}>
            {steps.map((s) => (
              <View key={s.step} style={[styles.card, desktop && styles.cardFourth]}>
                <Text style={styles.stepNum}>{s.step}</Text>
                <Text style={styles.cardTitle}>{s.title}</Text>
                <Text style={styles.cardBody}>{s.description}</Text>
              </View>
            ))}
          </View>
        </Section>

        {/* Categories */}
        <Section
          title="19+ Construction Categories"
          subtitle="Every aspect of your home, covered by verified professionals."
        >
          <View style={styles.chips}>
            {categories.map((c) => (
              <View key={c} style={styles.chip}>
                <Text style={styles.chipText}>{c}</Text>
              </View>
            ))}
            <Pressable onPress={() => router.push('/categories')} style={styles.chipAccent}>
              <Text style={styles.chipAccentText}>View all →</Text>
            </Pressable>
          </View>
        </Section>

        {/* Testimonials */}
        <Section title="What homeowners say">
          <View style={[styles.grid, desktop && styles.grid3]}>
            {testimonials.map((t) => (
              <View key={t.name} style={[styles.card, desktop && styles.cardThird]}>
                <Text style={styles.stars}>★★★★★</Text>
                <Text style={styles.quote}>“{t.text}”</Text>
                <Text style={styles.tName}>{t.name}</Text>
                <Text style={styles.tCity}>{t.city}</Text>
              </View>
            ))}
          </View>
        </Section>

        {/* Bottom CTA */}
        <View style={styles.bottomCta}>
          <Text style={styles.bottomTitle}>Ready to build your dream home?</Text>
          <Text style={styles.bottomSub}>Join thousands of homeowners planning smarter with BYOH.</Text>
          <Pressable onPress={() => router.push('/sign-up')} style={styles.ctaPrimaryWrap}>
            <LinearGradient colors={['#7c3aed', '#4f46e5']} style={styles.ctaPrimary}>
              <Text style={styles.ctaPrimaryText}>Get Started Free</Text>
            </LinearGradient>
          </Pressable>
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
}: {
  signedIn: boolean;
  onDashboard: () => void;
  desktop: boolean;
}) {
  return (
    <View style={styles.nav}>
      <View style={styles.navInner}>
        <View style={styles.brand}>
          <LinearGradient colors={['#7c3aed', '#4f46e5']} style={styles.logo}>
            <Text style={styles.logoText}>B</Text>
          </LinearGradient>
          <Text style={styles.brandText}>BYOH</Text>
        </View>

        {desktop ? (
          <View style={styles.navLinks}>
            <Text style={styles.navLink}>Features</Text>
            <Text style={styles.navLink}>How it Works</Text>
            <Text style={styles.navLink}>Categories</Text>
            <Pressable onPress={() => router.push(signedIn ? '/categories' : '/sign-up')}>
              <Text style={styles.navLink}>Explore</Text>
            </Pressable>
          </View>
        ) : null}

        <View style={styles.navActions}>
          {signedIn ? (
            <Pressable onPress={onDashboard} style={styles.navBtnSecondary}>
              <Text style={styles.navBtnSecondaryText}>Dashboard</Text>
            </Pressable>
          ) : (
            <>
              <Pressable onPress={() => router.push('/sign-in')} style={styles.navGhost}>
                <Text style={styles.navGhostText}>Sign In</Text>
              </Pressable>
              <Pressable onPress={() => router.push('/sign-up')}>
                <LinearGradient colors={['#7c3aed', '#4f46e5']} style={styles.navBtn}>
                  <Text style={styles.navBtnText}>Get Started</Text>
                </LinearGradient>
              </Pressable>
            </>
          )}
        </View>
      </View>
    </View>
  );
}

function Section({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {subtitle ? <Text style={styles.sectionSub}>{subtitle}</Text> : null}
      <View style={{ marginTop: spacing.xl }}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#09090b' },
  nav: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 50,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.1)',
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  navInner: {
    maxWidth: 1280,
    width: '100%',
    alignSelf: 'center',
    height: 64,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logo: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: { color: '#fff', fontWeight: '800', fontSize: 14 },
  brandText: { color: '#fff', fontWeight: '800', fontSize: 20 },
  navLinks: { flexDirection: 'row', alignItems: 'center', gap: 28 },
  navLink: { color: '#9ca3af', fontSize: 14, fontWeight: '500' },
  navActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  navGhost: { paddingHorizontal: 12, paddingVertical: 8 },
  navGhostText: { color: '#a1a1aa', fontWeight: '600', fontSize: 14 },
  navBtn: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10 },
  navBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  navBtnSecondary: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: colors.cardSolid,
    borderWidth: 1,
    borderColor: colors.border,
  },
  navBtnSecondaryText: { color: colors.foreground, fontWeight: '700', fontSize: 13 },

  hero: {
    paddingHorizontal: spacing.lg,
    paddingTop: 48,
    paddingBottom: 64,
    alignItems: 'center',
  },
  heroDesktop: { paddingTop: 80, paddingBottom: 96 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(139,92,246,0.35)',
    backgroundColor: 'rgba(139,92,246,0.12)',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  badgeText: { color: '#c4b5fd', fontSize: 13, fontWeight: '600' },
  h1: {
    marginTop: 28,
    color: '#fff',
    fontSize: 40,
    lineHeight: 46,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: -0.8,
    maxWidth: 720,
  },
  h1Desktop: { fontSize: 64, lineHeight: 70 },
  h1Grad: { color: '#a78bfa' },
  lead: {
    marginTop: 20,
    color: '#9ca3af',
    fontSize: 17,
    lineHeight: 26,
    textAlign: 'center',
    maxWidth: 560,
  },
  ctaRow: { marginTop: 36, gap: 12, width: '100%', maxWidth: 420 },
  ctaRowDesktop: { flexDirection: 'row', justifyContent: 'center', maxWidth: 520 },
  ctaPrimaryWrap: { borderRadius: 12, overflow: 'hidden' },
  ctaPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    paddingHorizontal: 22,
  },
  ctaPrimaryText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  ctaSecondary: {
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 22,
    alignItems: 'center',
    backgroundColor: colors.cardSolid,
    borderWidth: 1,
    borderColor: colors.border,
  },
  ctaSecondaryText: { color: colors.foreground, fontWeight: '700', fontSize: 15 },

  section: {
    paddingHorizontal: spacing.lg,
    paddingVertical: 56,
    maxWidth: 1280,
    width: '100%',
    alignSelf: 'center',
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 32,
    fontWeight: '800',
    textAlign: 'center',
  },
  sectionSub: {
    color: '#9ca3af',
    textAlign: 'center',
    marginTop: 12,
    fontSize: 15,
  },
  grid: { gap: 16 },
  grid3: { flexDirection: 'row', flexWrap: 'wrap' },
  grid4: { flexDirection: 'row', flexWrap: 'wrap' },
  card: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 20,
    padding: spacing.lg,
  },
  cardThird: { width: '31%', minWidth: 240, flexGrow: 1 },
  cardFourth: { width: '23%', minWidth: 200, flexGrow: 1 },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: 'rgba(139,92,246,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: { color: '#fff', fontWeight: '700', fontSize: 17, marginTop: 14 },
  cardBody: { color: '#9ca3af', fontSize: 14, lineHeight: 21, marginTop: 8 },
  stepNum: { color: 'rgba(139,92,246,0.35)', fontSize: 36, fontWeight: '800' },

  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 },
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: 'rgba(255,255,255,0.05)',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  chipText: { color: '#d1d5db', fontSize: 13 },
  chipAccent: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(139,92,246,0.35)',
    backgroundColor: 'rgba(139,92,246,0.12)',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  chipAccentText: { color: '#c4b5fd', fontSize: 13, fontWeight: '600' },

  stars: { color: '#fbbf24', fontSize: 14 },
  quote: { color: '#d1d5db', marginTop: 12, lineHeight: 22 },
  tName: { color: '#fff', fontWeight: '700', marginTop: 14 },
  tCity: { color: '#6b7280', fontSize: 13, marginTop: 2 },

  bottomCta: {
    marginHorizontal: spacing.lg,
    marginVertical: 40,
    maxWidth: 800,
    alignSelf: 'center',
    width: '100%',
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(139,92,246,0.25)',
    backgroundColor: 'rgba(109,40,217,0.18)',
    padding: 40,
    alignItems: 'center',
    gap: 12,
  },
  bottomTitle: { color: '#fff', fontSize: 28, fontWeight: '800', textAlign: 'center' },
  bottomSub: { color: '#d1d5db', textAlign: 'center', marginBottom: 8 },
  footer: {
    textAlign: 'center',
    color: '#6b7280',
    fontSize: 12,
    paddingBottom: 24,
  },
});
