import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { AVPlaybackStatus, ResizeMode, Video } from "expo-av";
import { useRef, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";

const VIDEO_URI =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4";

export default function VideoScreen() {
  const videoRef = useRef<Video>(null);
  const [status, setStatus] = useState<AVPlaybackStatus | null>(null);
  const colorScheme = useColorScheme() ?? "light";
  const colors = Colors[colorScheme];
  const { width } = useWindowDimensions();
  const isWide = width >= 600;

  const isLoaded = status?.isLoaded ?? false;

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.content, isWide && styles.contentWide]}>
        <ThemedText type="subtitle" style={styles.heading}>
          Video Player
        </ThemedText>

        {/* player */}
        <View style={[styles.playerBox, { backgroundColor: "#000" }]}>
          {!isLoaded && (
            <ActivityIndicator
              style={StyleSheet.absoluteFill}
              color={colors.tint}
              size="large"
            />
          )}
          <Video
            ref={videoRef}
            source={{ uri: VIDEO_URI }}
            style={styles.video}
            resizeMode={ResizeMode.CONTAIN}
            useNativeControls
            onPlaybackStatusUpdate={(s) => setStatus(s)}
          />
        </View>

        {/* status */}
        {isLoaded && status?.isLoaded && (
          <View style={styles.info}>
            <ThemedText style={[styles.infoText, { color: colors.icon }]}>
              {status.isPlaying ? "Playing" : "Paused"} ·{" "}
              {formatTime(status.positionMillis ?? 0)} /{" "}
              {formatTime(status.durationMillis ?? 0)}
            </ThemedText>
          </View>
        )}

        <ThemedText style={[styles.hint, { color: colors.icon }]}>
          Use the built-in controls to play, pause, and seek.
        </ThemedText>
      </View>
    </ThemedView>
  );
}

function formatTime(ms: number) {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, "0")}`;
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24 },
  content: { flex: 1 },
  contentWide: { maxWidth: 720, alignSelf: "center", width: "100%" },
  heading: { marginBottom: 16 },
  playerBox: {
    width: "100%",
    aspectRatio: 16 / 9,
    borderRadius: 12,
    overflow: "hidden",
    justifyContent: "center",
    marginBottom: 12,
  },
  video: { width: "100%", height: "100%" },
  info: { marginBottom: 8 },
  infoText: { fontSize: 13 },
  hint: { fontSize: 12 },
});
