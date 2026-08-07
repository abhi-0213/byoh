import { Atmosphere } from '@/components/Atmosphere';
import { useAuth } from '@/auth';
import { FORGETTING_ITEMS } from '@/mock-data';
import { companionService } from '@/services';
import { colors, radii, spacing } from '@/theme';
import { useRemoteData } from '@/useRemoteData';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Item = {
  id: string;
  title: string;
  stage: string;
  critical: boolean;
};

export default function ForgettingScreen() {
  const insets = useSafeAreaInsets();
  const { token } = useAuth();
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const { data: items, loading, fromApi } = useRemoteData<Item[]>(
    async () => {
      const res = await companionService.forgetting(token);
      return res.items.map((item, index) => ({
        id: String(index),
        title: item.item,
        stage: item.category || item.when_to_plan,
        critical: item.urgency === 'high' || item.urgency === 'critical',
      }));
    },
    FORGETTING_ITEMS,
    [token],
  );

  return (
    <Atmosphere>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 8,
          paddingBottom: insets.bottom + 40,
          paddingHorizontal: spacing.lg,
        }}
      >
        <Pressable style={styles.back} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={20} color={colors.foreground} />
          <Text style={styles.backText}>Companion</Text>
        </Pressable>
        <Text style={styles.kicker}>Wenestu</Text>
        <Text style={styles.title}>What Am I Forgetting?</Text>
        <Text style={styles.sub}>
          Proactive checklist · {fromApi ? 'Live API' : 'Demo data'}
        </Text>

        {loading ? (
          <ActivityIndicator color={colors.primary} />
        ) : (
          items.map((item) => {
            const on = !!checked[item.id];
            return (
              <Pressable
                key={item.id}
                style={[styles.row, on && styles.rowOn]}
                onPress={() => setChecked((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
              >
                <Ionicons
                  name={on ? 'checkbox' : 'square-outline'}
                  size={22}
                  color={on ? colors.success : colors.muted}
                />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.itemTitle, on && styles.itemDone]}>{item.title}</Text>
                  <Text style={styles.itemMeta}>
                    {item.stage}
                    {item.critical ? ' · Critical' : ''}
                  </Text>
                </View>
                {item.critical ? (
                  <View style={styles.critical}>
                    <Text style={styles.criticalText}>!</Text>
                  </View>
                ) : null}
              </Pressable>
            );
          })
        )}
      </ScrollView>
    </Atmosphere>
  );
}

const styles = StyleSheet.create({
  back: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: spacing.md },
  backText: { color: colors.muted, fontWeight: '600' },
  kicker: {
    color: colors.warning,
    fontWeight: '700',
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  title: { color: colors.foreground, fontSize: 28, fontWeight: '800', marginTop: 4 },
  sub: { color: colors.muted, marginTop: 6, marginBottom: spacing.lg, lineHeight: 20 },
  row: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    backgroundColor: colors.cardSolid,
    borderRadius: radii.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: 10,
  },
  rowOn: { borderColor: colors.success, backgroundColor: 'rgba(16,185,129,0.08)' },
  itemTitle: { color: colors.foreground, fontWeight: '700' },
  itemDone: { textDecorationLine: 'line-through', color: colors.muted },
  itemMeta: { color: colors.muted, fontSize: 12, marginTop: 2 },
  critical: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(239,68,68,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  criticalText: { color: colors.danger, fontWeight: '800' },
});
