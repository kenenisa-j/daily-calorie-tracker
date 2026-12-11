import { StyleSheet, Text, View } from "react-native";
import { formatMacroGrams } from "../lib/nutrition";
import { cardShadow, colors, radius, spacing } from "../theme/tokens";

interface MacroSummaryRowProps {
  protein: number;
  carbohydrates: number;
  fat: number;
}

export function MacroSummaryRow({
  protein,
  carbohydrates,
  fat,
}: MacroSummaryRowProps) {
  const macros = [
    { label: "Protein", value: protein },
    { label: "Carbs", value: carbohydrates },
    { label: "Fat", value: fat },
  ];

  return (
    <View style={styles.card}>
      {macros.map((macro, index) => (
        <View
          key={macro.label}
          style={[
            styles.cell,
            index < macros.length - 1 && styles.cellBorder,
          ]}
          accessibilityLabel={`${macro.label}: ${formatMacroGrams(macro.value)}`}
        >
          <Text style={styles.label}>{macro.label}</Text>
          <Text style={styles.value}>{formatMacroGrams(macro.value)}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.md + 2,
    ...cardShadow,
  },
  cell: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  cellBorder: {
    borderRightWidth: 1,
    borderRightColor: colors.border,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  value: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.textPrimary,
  },
});
