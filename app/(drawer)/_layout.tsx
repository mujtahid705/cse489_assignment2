import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Drawer } from 'expo-router/drawer';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';

export default function DrawerLayout() {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Drawer
        screenOptions={{
          drawerActiveTintColor: colors.tint,
          drawerInactiveTintColor: colors.icon,
          drawerStyle: { backgroundColor: colors.background },
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text,
        }}
      >
        <Drawer.Screen name="index" options={{ title: 'Home', drawerLabel: 'Home' }} />
        <Drawer.Screen
          name="broadcast"
          options={{
            title: 'Broadcast Receiver',
            drawerLabel: 'Broadcast Receiver',
            // inner Stack handles its own headers
            headerShown: false,
          }}
        />
        <Drawer.Screen
          name="image-scale"
          options={{ title: 'Image Scale', drawerLabel: 'Image Scale' }}
        />
        <Drawer.Screen name="video" options={{ title: 'Video', drawerLabel: 'Video' }} />
        <Drawer.Screen name="audio" options={{ title: 'Audio', drawerLabel: 'Audio' }} />
      </Drawer>
    </GestureHandlerRootView>
  );
}
