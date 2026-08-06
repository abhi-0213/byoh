import { colors, fonts, radii } from '@/constants/theme';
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
  descriptors: Record<
    string,
    {
      options: {
        tabBarLabel?: string | ((props: unknown) => React.ReactNode);
        title?: string;
      };
    }
  >;
  navigation: {
    emit: (event: {
      type: 'tabPress';
      target: string;
      canPreventDefault: boolean;
    }) => { defaultPrevented: boolean };
    navigate: (name: string, params?: object) => void;
  };
};

const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
  index: 'compass',
  saved: 'heart',
  trips: 'airplane',
  profile: 'person',
};

export function CustomTabBar({ state, descriptors, navigation }: TabBarProps) {
  const insets = useSafeAreaInsets();
  const wrapStyle = StyleSheet.flatten([
    styles.wrap,
    { paddingBottom: Math.max(insets.bottom, 12) },
  ]);

  return (
    <View style={wrapStyle}>
      <BlurView intensity={Platform.OS === 'web' ? 40 : 70} tint="light" style={styles.bar}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const { options } = descriptors[route.key];
          const label =
            typeof options.tabBarLabel === 'string'
              ? options.tabBarLabel
              : (options.title ?? route.name);
          const iconName = icons[route.name] ?? 'ellipse';
          const outlineName = `${String(iconName)}-outline` as keyof typeof Ionicons.glyphMap;

          const onPress = () => {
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

          const itemInnerStyle = StyleSheet.flatten([
            styles.itemInner,
            focused ? styles.itemActive : null,
          ]);
          const labelStyle = StyleSheet.flatten([
            styles.label,
            focused ? styles.labelActive : null,
          ]);

          return (
            <Pressable key={route.key} onPress={onPress} style={styles.item}>
              <View style={itemInnerStyle}>
                <Ionicons
                  name={focused ? iconName : outlineName}
                  size={20}
                  color={focused ? colors.white : colors.ink}
                />
                <Text style={labelStyle}>{label}</Text>
              </View>
            </Pressable>
          );
        })}
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 0,
  },
  bar: {
    flexDirection: 'row',
    borderRadius: radii.xl,
    overflow: 'hidden',
    padding: 6,
    backgroundColor: colors.glass,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(12,18,16,0.08)',
  },
  item: {
    flex: 1,
  },
  itemInner: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: 10,
    borderRadius: radii.lg,
    opacity: 0.55,
    transform: [{ scale: 0.96 }],
  },
  itemActive: {
    backgroundColor: colors.pine,
    opacity: 1,
    transform: [{ scale: 1 }],
  },
  label: {
    fontFamily: fonts.bodyMedium,
    fontSize: 11,
    color: colors.ink,
  },
  labelActive: {
    color: colors.white,
  },
});
