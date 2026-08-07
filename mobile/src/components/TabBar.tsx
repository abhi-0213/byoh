import { BrandMark } from '@/components/BrandMark';
import { SIDEBAR_WIDTH, useIsDesktop } from '@/layout';
import { colors, radii, spacing } from '@/theme';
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
  const desktop = useIsDesktop();

  const onPress = (route: { key: string; name: string; params?: object }, focused: boolean) => {
    Haptics.selectionAsync();
    const event = navigation.emit({
      type: 'tabPress',
      target: route.key,
      canPreventDefault: true,
    });
    if (!focused && !event.defaultPrevented) {
      navigation.navigate(route.name, route.params);
    }
  };

  if (desktop) {
    return (
      <View style={styles.sidebar}>
        <View style={styles.sidebarBrand}>
          <BrandMark size="md" />
        </View>
        <View style={styles.sidebarNav}>
          {state.routes.map((route, index) => {
            const focused = state.index === index;
            const label = descriptors[route.key]?.options.title ?? route.name;
            const icon = icons[route.name] ?? 'ellipse';
            const outline = `${icon}-outline` as keyof typeof Ionicons.glyphMap;
            return (
              <Pressable
                key={route.key}
                onPress={() => onPress(route, focused)}
                style={StyleSheet.flatten([styles.sideItem, focused ? styles.sideItemActive : null])}
              >
                <Ionicons
                  name={focused ? icon : outline}
                  size={18}
                  color={focused ? colors.primary : colors.muted}
                />
                <Text
                  style={StyleSheet.flatten([
                    styles.sideLabel,
                    focused ? styles.sideLabelActive : null,
                  ])}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={styles.sidebarFoot}>Wenestu — AI home companion</Text>
      </View>
    );
  }

  return (
    <View style={StyleSheet.flatten([styles.wrap, { paddingBottom: Math.max(insets.bottom, 10) }])}>
      <BlurView intensity={Platform.OS === 'web' ? 30 : 60} tint="dark" style={styles.bar}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const label = descriptors[route.key]?.options.title ?? route.name;
          const icon = icons[route.name] ?? 'ellipse';
          const outline = `${icon}-outline` as keyof typeof Ionicons.glyphMap;
          return (
            <Pressable key={route.key} style={styles.item} onPress={() => onPress(route, focused)}>
              <View style={StyleSheet.flatten([styles.inner, focused ? styles.innerActive : null])}>
                <Ionicons
                  name={focused ? icon : outline}
                  size={18}
                  color={focused ? colors.white : colors.muted}
                />
                <Text
                  style={StyleSheet.flatten([styles.label, focused ? styles.labelActive : null])}
                >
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
  // Mobile bottom bar
  wrap: { position: 'absolute', left: 14, right: 14, bottom: 0, zIndex: 20 },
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

  // Desktop sidebar
  sidebar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: SIDEBAR_WIDTH,
    backgroundColor: colors.cardSolid,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderRightColor: colors.border,
    paddingTop: spacing.lg,
    paddingBottom: spacing.lg,
    zIndex: 30,
  },
  sidebarBrand: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.xl,
  },
  sidebarNav: {
    flex: 1,
    paddingHorizontal: spacing.sm,
    gap: 4,
  },
  sideItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: radii.md,
  },
  sideItemActive: {
    backgroundColor: colors.primaryMuted,
  },
  sideLabel: {
    color: colors.muted,
    fontSize: 14,
    fontWeight: '600',
  },
  sideLabelActive: {
    color: colors.primary,
  },
  sidebarFoot: {
    color: colors.muted,
    fontSize: 11,
    paddingHorizontal: spacing.lg,
    marginTop: spacing.md,
  },
});
