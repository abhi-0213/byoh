import { AuthProvider } from '@/auth';
import { colors } from '@/theme';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import 'react-native-reanimated';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.background }}>
      <AuthProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: {
              backgroundColor: colors.background,
              // Wider content feels native on desktop web
              ...(Platform.OS === 'web'
                ? { maxWidth: 1100, width: '100%', alignSelf: 'center' as const }
                : null),
            },
            animation: 'fade',
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="projects/[id]" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen
            name="projects/new"
            options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
          />
          <Stack.Screen name="vendors/[id]" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="companion/forgetting" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="categories/index" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="inspiration" options={{ animation: 'slide_from_right' }} />
        </Stack>
      </AuthProvider>
    </GestureHandlerRootView>
  );
}
