import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { MaterialIcons } from "@expo/vector-icons";
import { Audio, AVPlaybackStatus } from "expo-av";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";

const LOCAL_AUDIO = require("@/assets/audio/AgusAlvarez & Luke Bergs - The Feeling (freetouse.com).mp3");

type PlayState = "loading" | "ready" | "playing" | "paused" | "error";

export default function AudioScreen() {
  const soundRef = useRef<Audio.Sound | null>(null);
  const barWidthRef = useRef(1);
  const [state, setState] = useState<PlayState>("loading");
  const [positionMs, setPositionMs] = useState(0);
  const [durationMs, setDurationMs] = useState(0);
  const colorScheme = useColorScheme() ?? "light";
  const colors = Colors[colorScheme];
  const { width } = useWindowDimensions();
  const isWide = width >= 600;

  const onPlaybackStatus = useCallback((status: AVPlaybackStatus) => {
    if (!status.isLoaded) {
      if (status.error) setState("error");
      return;
    }
    setPositionMs(status.positionMillis);
    setDurationMs(status.durationMillis ?? 0);
    setState(status.isPlaying ? "playing" : "paused");

    // reset position display when track ends
    if (status.didJustFinish) {
      setPositionMs(0);
      setState("paused");
    }
  }, []);

  useEffect(() => {
    let sound: Audio.Sound;

    const load = async () => {
      await Audio.setAudioModeAsync({ playsInSilentModeIOS: true });
      const { sound: s } = await Audio.Sound.createAsync(
        LOCAL_AUDIO,
        { shouldPlay: false },
        onPlaybackStatus,
      );
      sound = s;
      soundRef.current = s;
      setState("ready");
    };

    load().catch(() => setState("error"));
    return () => {
      sound?.unloadAsync();
    };
  }, []);

  const togglePlay = async () => {
    const s = soundRef.current;
    if (!s) return;
    if (state === "playing") {
      await s.pauseAsync();
    } else {
      await s.playAsync();
    }
  };

  const stop = async () => {
    const s = soundRef.current;
    if (!s) return;
    await s.stopAsync();
    await s.setPositionAsync(0);
    setState("paused");
    setPositionMs(0);
  };

  // seek by tapping on the progress bar
  const seekToX = async (x: number) => {
    const s = soundRef.current;
    if (!s || !durationMs) return;
    const pct = Math.min(1, Math.max(0, x / barWidthRef.current));
    await s.setPositionAsync(Math.floor(pct * durationMs));
  };

  const progress = durationMs > 0 ? positionMs / durationMs : 0;
  const isLoading = state === "loading";
  const isPlaying = state === "playing";

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.content, isWide && styles.contentWide]}>
        <ThemedText type="subtitle" style={styles.heading}>
          Audio Player
        </ThemedText>

        {/* artwork */}
        <View style={[styles.artwork, { backgroundColor: colors.tint + "15" }]}>
          <MaterialIcons name="music-note" size={64} color={colors.tint} />
          <ThemedText style={[styles.trackName, { color: colors.text }]}>
            The Feeling
          </ThemedText>
          <ThemedText style={[styles.trackArtist, { color: colors.icon }]}>
            AgusAlvarez & Luke Bergs
          </ThemedText>
        </View>

        {/* progress bar (tap to seek) */}
        <View style={styles.progressArea}>
          <TouchableOpacity
            activeOpacity={0.8}
            onLayout={(e) => {
              barWidthRef.current = e.nativeEvent.layout.width;
            }}
            onPress={(e) => seekToX(e.nativeEvent.locationX)}
            style={[
              styles.progressTrack,
              { backgroundColor: colors.icon + "30" },
            ]}
          >
            <View
              style={[
                styles.progressFill,
                {
                  width: `${progress * 100}%` as any,
                  backgroundColor: colors.tint,
                },
              ]}
            />
          </TouchableOpacity>
          <View style={styles.timeRow}>
            <ThemedText style={[styles.timeText, { color: colors.icon }]}>
              {formatTime(positionMs)}
            </ThemedText>
            <ThemedText style={[styles.timeText, { color: colors.icon }]}>
              {formatTime(durationMs)}
            </ThemedText>
          </View>
        </View>

        {/* controls */}
        <View style={styles.controls}>
          <TouchableOpacity
            style={[styles.iconBtn, { opacity: isLoading ? 0.4 : 1 }]}
            onPress={stop}
            disabled={isLoading}
          >
            <MaterialIcons name="stop" size={32} color={colors.text} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.playBtn,
              { backgroundColor: isLoading ? colors.icon : colors.tint },
            ]}
            onPress={togglePlay}
            disabled={isLoading}
            activeOpacity={0.85}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <MaterialIcons
                name={isPlaying ? "pause" : "play-arrow"}
                size={36}
                color="#fff"
              />
            )}
          </TouchableOpacity>
        </View>

        {state === "error" && (
          <ThemedText style={styles.errorText}>
            Failed to load audio. Check your internet connection.
          </ThemedText>
        )}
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
  contentWide: { maxWidth: 540, alignSelf: "center", width: "100%" },
  heading: { marginBottom: 24 },
  artwork: {
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 16,
    paddingVertical: 40,
    marginBottom: 32,
  },
  trackName: { fontSize: 18, fontWeight: "600" },
  trackArtist: { fontSize: 14 },
  progressArea: { marginBottom: 32, gap: 6 },
  progressTrack: { height: 6, borderRadius: 3, overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 3 },
  timeRow: { flexDirection: "row", justifyContent: "space-between" },
  timeText: { fontSize: 12 },
  controls: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 24,
  },
  iconBtn: { padding: 8 },
  playBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: { marginTop: 16, textAlign: "center", color: "#FF3B30" },
});
