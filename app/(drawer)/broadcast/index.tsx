import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { Picker } from "@react-native-picker/picker";
import { router } from "expo-router";
import { useState } from "react";
import {
  Platform,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";

const OPTIONS = [
  { label: "Custom", value: "custom" },
  { label: "Battery", value: "battery" },
] as const;

type BroadcastType = (typeof OPTIONS)[number]["value"];

export default function BroadcastScreen() {
  const [selected, setSelected] = useState<BroadcastType>("custom");
  const colorScheme = useColorScheme() ?? "light";
  const colors = Colors[colorScheme];
  const { width } = useWindowDimensions();
  const isWide = width >= 600;

  const proceed = () => {
    if (selected === "custom") {
      router.push("/(drawer)/broadcast/custom-input");
    } else {
      router.push("/(drawer)/broadcast/battery");
    }
  };

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.content, isWide && styles.contentWide]}>
        <ThemedText style={[styles.label, { color: colors.icon }]}>
          Select a broadcast type
        </ThemedText>

        {/* spinner / dropdown */}
        <View
          style={[
            styles.pickerWrapper,
            { borderColor: colors.icon, backgroundColor: colors.background },
          ]}
        >
          <Picker
            selectedValue={selected}
            onValueChange={(val) => setSelected(val as BroadcastType)}
            mode="dropdown"
            style={{ color: colors.text }}
            dropdownIconColor={colors.text}
            itemStyle={{ color: colors.text }}
          >
            {OPTIONS.map((opt) => (
              <Picker.Item
                key={opt.value}
                label={opt.label}
                value={opt.value}
              />
            ))}
          </Picker>
        </View>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: colors.tint }]}
          onPress={proceed}
          activeOpacity={0.8}
        >
          <ThemedText style={styles.buttonText}>Proceed</ThemedText>
        </TouchableOpacity>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24 },
  content: { flex: 1 },
  contentWide: { maxWidth: 540, alignSelf: "center", width: "100%" },
  label: { marginBottom: 12, fontSize: 15 },
  pickerWrapper: {
    borderWidth: 1,
    borderRadius: 10,
    marginBottom: 32,
    overflow: "hidden",
    ...Platform.select({ ios: { paddingVertical: 4 } }),
  },
  button: {
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  buttonText: { fontSize: 16, fontWeight: "600", color: "#fff" },
});
