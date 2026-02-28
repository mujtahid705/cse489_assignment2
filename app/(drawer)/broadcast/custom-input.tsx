import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { ACTION_CUSTOM_MESSAGE, sendBroadcast } from "@/utils/broadcast";
import { router } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";

export default function CustomInputScreen() {
  const [message, setMessage] = useState("");
  const colorScheme = useColorScheme() ?? "light";
  const colors = Colors[colorScheme];
  const { width } = useWindowDimensions();
  const isWide = width >= 600;

  const handleSend = () => {
    if (!message.trim()) return;
    // navigate to receiver so it registers its listener
    router.push({
      pathname: "/(drawer)/broadcast/receiver",
      params: { type: "custom" },
    });
    // fire the broadcast after a short delay so the receiver mounts first
    setTimeout(() => {
      sendBroadcast(ACTION_CUSTOM_MESSAGE, { message: message.trim() });
    }, 300);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ThemedView style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <View style={isWide ? styles.contentWide : undefined}>
            <ThemedText type="subtitle" style={styles.heading}>
              Custom Broadcast
            </ThemedText>
            <ThemedText style={[styles.desc, { color: colors.icon }]}>
              Enter a message to broadcast to the receiver.
            </ThemedText>

            {/* text input */}
            <TextInput
              style={[
                styles.input,
                {
                  borderColor: colors.icon,
                  color: colors.text,
                  backgroundColor: colors.background,
                },
              ]}
              value={message}
              onChangeText={setMessage}
              placeholder="Type your message here..."
              placeholderTextColor={colors.icon}
              multiline
              textAlignVertical="top"
            />

            {/* send */}
            <TouchableOpacity
              style={[
                styles.button,
                { backgroundColor: message.trim() ? colors.tint : colors.icon },
              ]}
              onPress={handleSend}
              disabled={!message.trim()}
              activeOpacity={0.8}
            >
              <ThemedText style={styles.buttonText}>Send Broadcast</ThemedText>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </ThemedView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 24, gap: 16 },
  contentWide: { maxWidth: 540, alignSelf: "center", width: "100%" },
  heading: { marginBottom: 4 },
  desc: { marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 14,
    minHeight: 120,
    fontSize: 16,
    lineHeight: 22,
  },
  button: {
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 8,
  },
  buttonText: { fontSize: 16, fontWeight: "600", color: "#fff" },
});
