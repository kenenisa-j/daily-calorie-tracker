import { Pressable, StyleSheet, Text, View } from "react-native";
import { formatEntryTime } from "../lib/date";
import { formatMacroGrams, formatQuantity } from "../lib/nutrition";
import { cardShadow, colors, radius, spacing } from "../theme/tokens";
import type { FoodLogEntry } from "../types/nutrition";

interface FoodLogItemProps {
  entry: FoodLogEntry;
  onPress?: (entry: FoodLogEntry) => void;
  onDelete?: (entry: FoodLogEntry) => void;
}

export function FoodLogItem({ entry, onPress, onDelete }: FoodLogItemProps) {
  const calories = Math.round(entry.nutrition.calories);
  const quantityLabel = `${formatQuantity(entry.quantity)} × ${entry.food.servingSize}`;
  const timeLabel = formatEntryTime(entry.createdAt);

  return (
    <Pressable
      style={({ pressed }) => [styles.row, pressed && onPress && styles.pressed]}
      onPress={onPress ? () => onPress(entry) : undefined}
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityLabel={`${entry.food.name}, ${quantityLabel}, ${calories} calories`}
    >
      <View style={styles.leftColumn}>
        <Text style={styles.foodName} numberOfLines={1}>
          {entry.food.name}
        </Text>
        <Text style={styles.servingText}>
          {quantityLabel}
          {timeLabel ? ` · ${timeLabel}` : ""}
        </Text>
        <Text style={styles.macroText}>
          P {formatMacroGrams(entry.nutrition.protein)} · C{" "}
          {formatMacroGrams(entry.nutrition.carbohydrates)} · F{" "}
          {formatMacroGrams(entry.nutrition.fat)}
        </Text>
      </View>

      <View style={styles.rightColumn}>
        <View style={styles.calorieBlock}>
          <Text style={styles.caloriesValue}>{calories}</Text>
          <Text style={styles.caloriesUnit}>kcal</Text>
        </View>
        {onDelete ? (
          <Pressable
            style={({ pressed }) => [
              styles.deleteButton,
              pressed && styles.pressed,
            ]}
            onPress={() => onDelete(entry)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={`Delete ${entry.food.name}`}
          >
            <Text style={styles.deleteText}>Delete</Text>
          </Pressable>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    backgroundColor: colors.surface,
    borderRadius: radius.md + 2,
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    ...cardShadow,
  },
  pressed: {
    opacity: 0.78,
  },
  leftColumn: {
    flex: 1,
    gap: 3,
  },
  foodName: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  servingText: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  macroText: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 1,
  },
  rightColumn: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  calorieBlock: {
    alignItems: "flex-end",
  },
  caloriesValue: {
    fontSize: 17,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  caloriesUnit: {
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: "500",
  },
  deleteButton: {
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: colors.dangerBorder,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.sm,
  },
  deleteText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.danger,
  },
});
