import { colors, fonts, radii } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';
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

  return (
    <View style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 12) }]}>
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

          return (
            <TabItem
              key={route.key}
              focused={focused}
              label={label}
              icon={iconName}
              outlineIcon={outlineName}
              onPress={onPress}
            />
          );
        })}
      </BlurView>
    </View>
  );
}

function TabItem({
  focused,
  label,
  icon,
  outlineIcon,
  onPress,
}: {
  focused: boolean;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  outlineIcon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
}) {
  const anim = useAnimatedStyle(() => ({
    transform: [{ scale: withSpring(focused ? 1 : 0.96, { damping: 16 }) }],
    opacity: withSpring(focused ? 1 : 0.55),
  }));

  return (
    <Pressable onPress={onPress} style={styles.item}>
      <Animated.View style={[styles.itemInner, focused && styles.itemActive, anim]}>
        <Ionicons name={focused ? icon : outlineIcon} size={20} color={focused ? colors.white : colors.ink} />
        <Text style={[styles.label, focused && styles.labelActive]}>{label}</Text>
      </Animated.View>
    </Pressable>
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
  },
  itemActive: {
    backgroundColor: colors.pine,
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
