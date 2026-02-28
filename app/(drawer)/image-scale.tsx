import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { Image } from "expo-image";
import { useState } from "react";
import {
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

// public domain photo via Unsplash source
const IMAGE_URI =
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80";

const MIN_SCALE = 0.5;
const MAX_SCALE = 5;

export default function ImageScaleScreen() {
  const colorScheme = useColorScheme() ?? "light";
  const colors = Colors[colorScheme];
  const { width } = useWindowDimensions();
  const isWide = width >= 600;

  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const [displayScale, setDisplayScale] = useState(1);

  // pinch gesture
  const pinch = Gesture.Pinch()
    .onUpdate((e) => {
      const next = Math.min(
        MAX_SCALE,
        Math.max(MIN_SCALE, savedScale.value * e.scale),
      );
      scale.value = next;
      runOnJS(setDisplayScale)(parseFloat(next.toFixed(2)));
    })
    .onEnd(() => {
      savedScale.value = scale.value;
    });

  // double-tap to reset
  const doubleTap = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(() => {
      scale.value = withTiming(1);
      savedScale.value = 1;
      runOnJS(setDisplayScale)(1);
    });

  const composed = Gesture.Simultaneous(pinch, doubleTap);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const reset = () => {
    scale.value = withTiming(1);
    savedScale.value = 1;
    setDisplayScale(1);
  };

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.inner, isWide && styles.innerWide]}>
        <ThemedText type="subtitle" style={styles.heading}>
          Image Scale
        </ThemedText>
        <ThemedText style={[styles.hint, { color: colors.icon }]}>
          Pinch to zoom · Double-tap to reset
        </ThemedText>

        {/* image with gesture */}
        <View style={styles.imageBox}>
          <GestureDetector gesture={composed}>
            <Animated.View style={[styles.imageWrapper, animatedStyle]}>
              <Image
                source={{ uri: IMAGE_URI }}
                style={styles.image}
                contentFit="contain"
                transition={200}
              />
            </Animated.View>
          </GestureDetector>
        </View>

        {/* scale readout + reset */}
        <View style={styles.footer}>
          <ThemedText style={[styles.scaleText, { color: colors.icon }]}>
            Scale: {displayScale}×
          </ThemedText>
          <TouchableOpacity
            style={[styles.resetBtn, { borderColor: colors.tint }]}
            onPress={reset}
            activeOpacity={0.7}
          >
            <ThemedText style={[styles.resetText, { color: colors.tint }]}>
              Reset
            </ThemedText>
          </TouchableOpacity>
        </View>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24 },
  inner: { flex: 1 },
  innerWide: { maxWidth: 720, alignSelf: "center", width: "100%" },
  heading: { marginBottom: 4 },
  hint: { marginBottom: 16, fontSize: 13 },
  imageBox: {
    flex: 1,
    overflow: "hidden",
    borderRadius: 12,
    marginBottom: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  imageWrapper: {
    width: "100%",
    aspectRatio: 4 / 3,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  scaleText: { fontSize: 14 },
  resetBtn: {
    borderWidth: 1.5,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  resetText: { fontSize: 14, fontWeight: "600" },
});
