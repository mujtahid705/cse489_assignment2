import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { MaterialIcons } from "@expo/vector-icons";
import * as Battery from "expo-battery";
import type { EventSubscription } from "expo-modules-core";
import { useEffect, useState } from "react";
import { Platform, StyleSheet, useWindowDimensions, View } from "react-native";

export default function BatteryScreen() {
  const [batteryLevel, setBatteryLevel] = useState<number | null>(null);
  const [batteryState, setBatteryState] = useState<Battery.BatteryState | null>(
    null,
  );
  const colorScheme = useColorScheme() ?? "light";
  const colors = Colors[colorScheme];
  const { width } = useWindowDimensions();
  const isWide = width >= 600;

  useEffect(() => {
    let subscription: EventSubscription;

    const init = async () => {
      const level = await Battery.getBatteryLevelAsync();
      const state = await Battery.getBatteryStateAsync();
      setBatteryLevel(level);
      setBatteryState(state);

      // live updates
      subscription = Battery.addBatteryLevelListener(({ batteryLevel: l }) => {
        setBatteryLevel(l);
      });
    };

    init();
    return () => subscription?.remove();
  }, []);

  const pct = batteryLevel !== null ? Math.round(batteryLevel * 100) : null;

  const stateLabel = () => {
    switch (batteryState) {
      case Battery.BatteryState.CHARGING:
        return "Charging";
      case Battery.BatteryState.FULL:
        return "Full";
      case Battery.BatteryState.UNPLUGGED:
        return "Unplugged";
      default:
        return "Unknown";
    }
  };

  const stateIcon = (): keyof typeof MaterialIcons.glyphMap => {
    switch (batteryState) {
      case Battery.BatteryState.CHARGING:
        return "battery-charging-full";
      case Battery.BatteryState.FULL:
        return "battery-full";
      case Battery.BatteryState.UNPLUGGED:
        return "battery-std";
      default:
        return "battery-unknown";
    }
  };

  // color based on level
  const barColor = () => {
    if (pct === null) return colors.icon;
    if (pct > 50) return "#34C759";
    if (pct > 20) return "#FF9500";
    return "#FF3B30";
  };

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.content, isWide && styles.contentWide]}>
        <ThemedText type="subtitle" style={styles.heading}>
          Battery Status Broadcast
        </ThemedText>
        <ThemedText style={[styles.desc, { color: colors.icon }]}>
          Receiving system battery broadcast
        </ThemedText>

        {/* battery info */}
        <View
          style={[styles.batteryCard, { backgroundColor: colors.tint + "08" }]}
        >
          {pct !== null ? (
            <>
              <MaterialIcons name={stateIcon()} size={48} color={barColor()} />
              <ThemedText style={styles.percentage}>{pct}%</ThemedText>
              <ThemedText style={[styles.stateText, { color: colors.icon }]}>
                {stateLabel()}
              </ThemedText>

              {/* visual bar */}
              <View
                style={[
                  styles.barTrack,
                  { backgroundColor: colors.icon + "30" },
                ]}
              >
                <View
                  style={[
                    styles.barFill,
                    { width: `${pct}%` as any, backgroundColor: barColor() },
                  ]}
                />
              </View>
            </>
          ) : (
            <ThemedText style={{ color: colors.icon }}>
              {Platform.OS === "web"
                ? "Battery API not available on web"
                : "Reading battery level..."}
            </ThemedText>
          )}
        </View>

        <ThemedText style={[styles.note, { color: colors.icon }]}>
          No further action needed for battery broadcast.
        </ThemedText>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24 },
  content: { flex: 1 },
  contentWide: { maxWidth: 540, alignSelf: "center", width: "100%" },
  heading: { marginBottom: 4 },
  desc: { marginBottom: 32, fontSize: 14 },
  batteryCard: {
    alignItems: "center",
    gap: 12,
    marginBottom: 32,
    padding: 32,
    borderRadius: 16,
  },
  percentage: { fontSize: 72, fontWeight: "bold", lineHeight: 80 },
  stateText: { fontSize: 18 },
  barTrack: {
    width: "80%",
    height: 16,
    borderRadius: 8,
    overflow: "hidden",
    marginTop: 8,
  },
  barFill: { height: "100%", borderRadius: 8 },
  note: { fontSize: 13, textAlign: "center", fontStyle: "italic" },
});
