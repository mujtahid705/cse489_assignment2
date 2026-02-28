import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { DrawerToggleButton } from "@react-navigation/drawer";
import { Stack } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

export default function BroadcastStack() {
  const colorScheme = useColorScheme() ?? "light";
  const colors = Colors[colorScheme];

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: colors.background }}
      edges={["top"]}
    >
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text,
        }}
      >
        <Stack.Screen
          name="index"
          options={{
            title: "Broadcast Receiver",
            headerLeft: () => <DrawerToggleButton tintColor={colors.text} />,
          }}
        />
        <Stack.Screen
          name="custom-input"
          options={{ title: "Custom Broadcast" }}
        />
        <Stack.Screen name="battery" options={{ title: "Battery Status" }} />
        <Stack.Screen
          name="receiver"
          options={{ title: "Broadcast Received" }}
        />
      </Stack>
    </SafeAreaView>
  );
}
