import { StyleSheet, Text, View } from "react-native";
import { cardShadow, colors, radius, spacing } from "../theme/tokens";

interface CalorieSummaryCardProps {
  consumed: number;
  goal: number;
}

export function CalorieSummaryCard({
  consumed,
  goal,
}: CalorieSummaryCardProps) {
  const safeGoal = Number.isFinite(goal) && goal > 0 ? goal : 2000;
  const safeConsumed = Number.isFinite(consumed) ? Math.round(consumed) : 0;
  const remaining = Math.round(safeGoal - safeConsumed);
  const isOverGoal = remaining < 0;
  const progressRatio = Math.min(safeConsumed / safeGoal, 1);
  const progressPercent = Math.round((safeConsumed / safeGoal) * 100);

  return (
    <View
      style={styles.card}
      accessibilityLabel={`Calorie summary: ${safeConsumed} consumed of ${safeGoal} goal, ${
        isOverGoal
          ? `${Math.abs(remaining)} over goal`
          : `${remaining} remaining`
      }`}
    >
      <View style={styles.heroRow}>
        <View>
          <Text style={styles.heroCaption}>
            {isOverGoal ? "Over Daily Goal" : "Calories Remaining"}
          </Text>
          <View style={styles.heroValueRow}>
            <Text
              style={[
                styles.heroValue,
                isOverGoal ? styles.overGoalText : styles.remainingText,
              ]}
            >
              {Math.abs(remaining)}
            </Text>
            <Text style={styles.heroUnit}>kcal</Text>
          </View>
        </View>

        <View
          style={[
            styles.percentBadge,
            isOverGoal ? styles.percentBadgeOver : styles.percentBadgeNormal,
          ]}
        >
          <Text
            style={[
              styles.percentText,
              isOverGoal ? styles.overGoalText : styles.accentText,
            ]}
          >
            {progressPercent}%
          </Text>
        </View>
      </View>

      <View
        style={styles.progressTrack}
        accessibilityRole="progressbar"
        accessibilityValue={{
          min: 0,
          max: safeGoal,
          now: Math.min(safeConsumed, safeGoal),
        }}
      >
        <View
          style={[
            styles.progressFill,
            isOverGoal ? styles.progressOver : styles.progressNormal,
            { width: `${Math.round(progressRatio * 100)}%` },
          ]}
        />
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Consumed</Text>
          <Text style={styles.statValue}>{safeConsumed} kcal</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Daily Goal</Text>
          <Text style={styles.statValue}>{safeGoal} kcal</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.lg,
    ...cardShadow,
  },
  heroRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  heroCaption: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  heroValueRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 6,
  },
  heroValue: {
    fontSize: 36,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  heroUnit: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.textMuted,
  },
  remainingText: {
    color: colors.textPrimary,
  },
  overGoalText: {
    color: colors.danger,
  },
  accentText: {
    color: colors.accentDark,
  },
  percentBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  percentBadgeNormal: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accentBorder,
  },
  percentBadgeOver: {
    backgroundColor: colors.dangerSoft,
    borderColor: colors.dangerBorder,
  },
  percentText: {
    fontSize: 13,
    fontWeight: "700",
  },
  progressTrack: {
    height: 10,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceSubtle,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: radius.full,
  },
  progressNormal: {
    backgroundColor: colors.accent,
  },
  progressOver: {
    backgroundColor: colors.danger,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.surfaceSubtle,
  },
  statItem: {
    flex: 1,
    gap: 2,
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: colors.border,
    marginHorizontal: spacing.md,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.textMuted,
  },
  statValue: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.textPrimary,
  },
});
