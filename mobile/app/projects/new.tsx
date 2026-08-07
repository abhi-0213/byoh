import { Atmosphere } from '@/components/Atmosphere';
import { useAuth } from '@/auth';
import { projectService } from '@/services';
import { colors, radii, spacing } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const STEPS = ['Scope', 'Basics', 'Details', 'Review'];

export default function NewProjectScreen() {
  const insets = useSafeAreaInsets();
  const { token } = useAuth();
  const [step, setStep] = useState(0);
  const [scope, setScope] = useState<'full_build' | 'partial_work'>('full_build');
  const [name, setName] = useState('');
  const [city, setCity] = useState('Bangalore');
  const [builtUp, setBuiltUp] = useState('1800');
  const [plot, setPlot] = useState('2400');
  const [budget, setBudget] = useState('4500000');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const next = async () => {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const project = await projectService.create(
        {
          name: name || 'Untitled project',
          city,
          plot_size: Number(plot) || 2400,
          built_up_area: Number(builtUp) || 1800,
          floors: scope === 'full_build' ? 2 : 1,
          budget: Number(budget) || null,
          construction_stage: 'planning',
          project_scope: scope,
        },
        token,
      );
      router.replace(`/projects/${project.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save to API');
      setTimeout(() => {
        router.back();
        router.push('/(tabs)/projects');
      }, 1200);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Atmosphere>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 8,
          paddingBottom: insets.bottom + 40,
          paddingHorizontal: spacing.lg,
        }}
        keyboardShouldPersistTaps="handled"
      >
        <Pressable onPress={() => router.back()} style={styles.close}>
          <Ionicons name="close" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={styles.title}>Create your project</Text>
        <Text style={styles.sub}>
          Step {step + 1} of {STEPS.length} — {STEPS[step]}
        </Text>

        <View style={styles.progressRow}>
          {STEPS.map((_, i) => (
            <View key={STEPS[i]} style={[styles.bar, i <= step && styles.barActive]} />
          ))}
        </View>

        {step === 0 && (
          <View style={styles.block}>
            <Choice
              active={scope === 'full_build'}
              title="Full home build"
              body="New construction from plot to handover"
              onPress={() => setScope('full_build')}
            />
            <Choice
              active={scope === 'partial_work'}
              title="Partial work / remodel"
              body="Kitchen, flooring, painting, and more"
              onPress={() => setScope('partial_work')}
            />
          </View>
        )}

        {step === 1 && (
          <View style={styles.block}>
            <Field
              label="Project name"
              value={name}
              onChangeText={setName}
              placeholder="e.g. 3BHK Villa — Whitefield"
            />
            <Field label="City" value={city} onChangeText={setCity} placeholder="City" />
          </View>
        )}

        {step === 2 && (
          <View style={styles.block}>
            <Field
              label="Plot size (sqft)"
              value={plot}
              onChangeText={setPlot}
              placeholder="2400"
              keyboardType="numeric"
            />
            <Field
              label="Built-up area (sqft)"
              value={builtUp}
              onChangeText={setBuiltUp}
              placeholder="1800"
              keyboardType="numeric"
            />
            <Field
              label="Budget (INR)"
              value={budget}
              onChangeText={setBudget}
              placeholder="4500000"
              keyboardType="numeric"
            />
          </View>
        )}

        {step === 3 && (
          <View style={styles.summary}>
            <Text style={styles.summaryTitle}>{name || 'Untitled project'}</Text>
            <Text style={styles.summaryLine}>
              {scope === 'full_build' ? 'Full build' : 'Partial work'} · {city}
            </Text>
            <Text style={styles.summaryLine}>
              {builtUp} sqft · ₹{Number(budget || 0).toLocaleString('en-IN')}
            </Text>
            <Text style={styles.summaryNote}>
              Wenestu will generate your roadmap and cost estimate next.
            </Text>
          </View>
        )}

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable style={styles.cta} onPress={next} disabled={saving}>
          {saving ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Text style={styles.ctaText}>
              {step === STEPS.length - 1 ? 'Create project' : 'Continue'}
            </Text>
          )}
        </Pressable>
      </ScrollView>
    </Atmosphere>
  );
}

function Field(props: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  keyboardType?: 'default' | 'numeric';
}) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={styles.label}>{props.label}</Text>
      <TextInput
        value={props.value}
        onChangeText={props.onChangeText}
        placeholder={props.placeholder}
        placeholderTextColor={colors.muted}
        keyboardType={props.keyboardType}
        style={styles.input}
      />
    </View>
  );
}

function Choice({
  active,
  title,
  body,
  onPress,
}: {
  active: boolean;
  title: string;
  body: string;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={[styles.choice, active && styles.choiceActive]}>
      <Text style={styles.choiceTitle}>{title}</Text>
      <Text style={styles.choiceBody}>{body}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  close: { alignSelf: 'flex-start', padding: 4, marginBottom: 8 },
  title: { color: colors.foreground, fontSize: 28, fontWeight: '800' },
  sub: { color: colors.muted, marginTop: 4, marginBottom: spacing.lg },
  progressRow: { flexDirection: 'row', gap: 6, marginBottom: spacing.xl },
  bar: { flex: 1, height: 4, borderRadius: 99, backgroundColor: colors.border },
  barActive: { backgroundColor: colors.primary },
  block: { gap: 12 },
  label: { color: colors.muted, fontSize: 12, fontWeight: '600' },
  input: {
    backgroundColor: colors.cardSolid,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 14,
    color: colors.foreground,
    fontSize: 15,
  },
  choice: {
    backgroundColor: colors.cardSolid,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  choiceActive: { borderColor: colors.primary, backgroundColor: colors.primaryMuted },
  choiceTitle: { color: colors.foreground, fontWeight: '700', fontSize: 16 },
  choiceBody: { color: colors.muted, marginTop: 4, fontSize: 13 },
  summary: {
    backgroundColor: colors.cardSolid,
    borderRadius: radii.xl,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: 6,
  },
  summaryTitle: { color: colors.foreground, fontSize: 20, fontWeight: '800' },
  summaryLine: { color: colors.muted },
  summaryNote: { color: colors.primary, marginTop: 8, fontSize: 13 },
  error: { color: colors.warning, marginTop: spacing.md, fontSize: 12 },
  cta: {
    marginTop: spacing.xl,
    backgroundColor: colors.primaryStrong,
    borderRadius: radii.lg,
    paddingVertical: 16,
    alignItems: 'center',
  },
  ctaText: { color: colors.white, fontWeight: '700', fontSize: 16 },
});
