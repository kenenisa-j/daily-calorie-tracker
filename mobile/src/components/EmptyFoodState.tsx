import { StyleSheet, Text, View } from "react-native";

export function EmptyFoodState() {
  return (
    <View style={styles.container} accessibilityLabel="No food logged today">
      <Text style={styles.title}>No meals logged yet</Text>
      <Text style={styles.subtitle}>
        Tap Add Food below to log your first meal for today and start tracking
        your calories and macros.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 28,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontSize: 17,
    fontWeight: "600",
    color: "#111827",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
    lineHeight: 20,
  },
});
