import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import {
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";

const features = [
  { title: "Broadcast Receiver", desc: "Custom & system battery broadcasts" },
  { title: "Image Scale", desc: "Pinch-to-zoom image from the internet" },
  { title: "Video", desc: "In-app video player" },
  { title: "Audio", desc: "In-app audio player" },
];

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 600;

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={isWide ? styles.contentWide : undefined}>
          <ThemedText type="title" style={styles.heading}>
            CSE 489 Assignment 2
          </ThemedText>
          <ThemedText style={styles.sub}>
            Open the drawer to explore features.
          </ThemedText>

          {/* feature cards */}
          <View style={[styles.cards, isWide && styles.cardsWide]}>
            {features.map((f, i) => (
              <ThemedView key={i} style={styles.card}>
                <ThemedText type="defaultSemiBold">{f.title}</ThemedText>
                <ThemedText>{f.desc}</ThemedText>
              </ThemedView>
            ))}
          </View>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 24, gap: 12 },
  contentWide: { maxWidth: 720, alignSelf: "center", width: "100%" },
  heading: { marginBottom: 4 },
  sub: { marginBottom: 16, opacity: 0.7 },
  cards: { gap: 12 },
  cardsWide: { flexDirection: "row", flexWrap: "wrap" },
  card: {
    padding: 16,
    borderRadius: 12,
    gap: 4,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    minWidth: 200,
    flex: 1,
  },
});
