import { colors, radii } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type TabBarProps = {
  state: {
    index: number;
    routes: Array<{ key: string; name: string; params?: object }>;
  };
  descriptors: Record<string, { options: { title?: string; tabBarLabel?: string } }>;
  navigation: {
    emit: (e: { type: 'tabPress'; target: string; canPreventDefault: boolean }) => {
      defaultPrevented: boolean;
    };
    navigate: (name: string, params?: object) => void;
  };
};

const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
  home: 'home',
  companion: 'sparkles',
  projects: 'folder',
  vendors: 'people',
  profile: 'person',
};

export function TabBar({ state, descriptors, navigation }: TabBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={StyleSheet.flatten([styles.wrap, { paddingBottom: Math.max(insets.bottom, 10) }])}>
      <BlurView intensity={Platform.OS === 'web' ? 30 : 60} tint="dark" style={styles.bar}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const label = descriptors[route.key]?.options.title ?? route.name;
          const icon = icons[route.name] ?? 'ellipse';
          const outline = `${icon}-outline` as keyof typeof Ionicons.glyphMap;
          return (
            <Pressable
              key={route.key}
              style={styles.item}
              onPress={() => {
                Haptics.selectionAsync();
                const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!focused && !event.defaultPrevented) navigation.navigate(route.name, route.params);
              }}
            >
              <View style={StyleSheet.flatten([styles.inner, focused ? styles.innerActive : null])}>
                <Ionicons
                  name={focused ? icon : outline}
                  size={18}
                  color={focused ? colors.white : colors.muted}
                />
                <Text style={StyleSheet.flatten([styles.label, focused ? styles.labelActive : null])}>
                  {label}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 14, right: 14, bottom: 0 },
  bar: {
    flexDirection: 'row',
    borderRadius: radii.xl,
    overflow: 'hidden',
    padding: 6,
    backgroundColor: 'rgba(24,24,27,0.85)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  item: { flex: 1 },
  inner: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: 8,
    borderRadius: radii.md,
  },
  innerActive: { backgroundColor: colors.primaryStrong },
  label: { color: colors.muted, fontSize: 10, fontWeight: '600' },
  labelActive: { color: colors.white },
});
