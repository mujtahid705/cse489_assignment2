import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import {
  ACTION_CUSTOM_MESSAGE,
  registerReceiver,
  unregisterReceiver,
} from "@/utils/broadcast";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Animated, StyleSheet, View, useWindowDimensions } from "react-native";

export default function ReceiverScreen() {
  const { type } = useLocalSearchParams<{
    type: string;
  }>();
  const colorScheme = useColorScheme() ?? "light";
  const colors = Colors[colorScheme];
  const { width } = useWindowDimensions();
  const isWide = width >= 600;

  const opacity = useRef(new Animated.Value(0)).current;
  const [receivedMsg, setReceivedMsg] = useState<string | null>(null);

  useEffect(() => {
    if (type !== "custom") return;

    // register broadcast receiver
    const onReceive = (data: { message: string }) => {
      setReceivedMsg(data.message);
      Animated.timing(opacity, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }).start();
    };

    registerReceiver(ACTION_CUSTOM_MESSAGE, onReceive);

    // unregister on unmount
    return () => unregisterReceiver(ACTION_CUSTOM_MESSAGE, onReceive);
  }, []);

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.content, isWide && styles.contentWide]}>
        <ThemedText type="subtitle" style={styles.heading}>
          Custom Broadcast Receiver
        </ThemedText>

        {/* status */}
        <View
          style={[styles.statusBadge, { backgroundColor: colors.tint + "20" }]}
        >
          <ThemedText style={[styles.statusText, { color: colors.tint }]}>
            Receiver registered
          </ThemedText>
        </View>

        {/* received message */}
        {receivedMsg ? (
          <Animated.View
            style={[styles.messageCard, { opacity, borderColor: colors.tint }]}
          >
            <ThemedText style={[styles.receivedLabel, { color: colors.icon }]}>
              Broadcast received:
            </ThemedText>
            <ThemedText style={styles.messageText}>{receivedMsg}</ThemedText>
          </Animated.View>
        ) : (
          <ThemedText style={{ color: colors.icon, marginTop: 24 }}>
            Waiting for broadcast...
          </ThemedText>
        )}
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24 },
  content: { flex: 1 },
  contentWide: { maxWidth: 540, alignSelf: "center", width: "100%" },
  heading: { marginBottom: 16 },
  statusBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 24,
  },
  statusText: { fontSize: 13, fontWeight: "600" },
  messageCard: {
    borderWidth: 1.5,
    borderRadius: 12,
    padding: 20,
    gap: 8,
  },
  receivedLabel: {
    fontSize: 13,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  messageText: { fontSize: 18, lineHeight: 26 },
});
