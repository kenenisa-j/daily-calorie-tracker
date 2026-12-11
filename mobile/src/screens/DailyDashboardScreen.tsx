import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { CalorieSummaryCard } from "../components/CalorieSummaryCard";
import { FoodFormModal } from "../components/FoodFormModal";
import { FoodLogFormModal } from "../components/FoodLogFormModal";
import { FoodLogItem } from "../components/FoodLogItem";
import { MacroSummaryRow } from "../components/MacroSummaryRow";
import { Button } from "../components/ui/Button";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "../components/ui/StateViews";
import { API_BASE_URL } from "../config/api";
import { formatDisplayDate, getGreeting, getTodayIsoDate } from "../lib/date";
import {
  calculateDailyTotals,
  DEFAULT_DAILY_CALORIE_GOAL,
} from "../lib/nutrition";
import { deleteFoodLog, fetchFoodLogsByDate } from "../services/foodLogsApi";
import { colors, radius, spacing } from "../theme/tokens";
import type { Food, FoodLogEntry } from "../types/nutrition";

interface DailyDashboardScreenProps {
  dailyGoal?: number;
  refreshTrigger?: number;
  onDataChanged?: () => void;
  onNavigate?: (tab: "foods" | "history" | "settings") => void;
}

export function DailyDashboardScreen({
  dailyGoal = DEFAULT_DAILY_CALORIE_GOAL,
  refreshTrigger = 0,
  onDataChanged,
  onNavigate,
}: DailyDashboardScreenProps) {
  const todayIso = getTodayIsoDate();
  const displayDate = formatDisplayDate(todayIso);
  const greeting = getGreeting();

  const [foodLogs, setFoodLogs] = useState<FoodLogEntry[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [logModalVisible, setLogModalVisible] = useState(false);
  const [editingLog, setEditingLog] = useState<FoodLogEntry | null>(null);
  const [preselectedFood, setPreselectedFood] = useState<Food | null>(null);
  const [foodModalVisible, setFoodModalVisible] = useState(false);

  const loadLogs = useCallback(
    async (mode: "initial" | "refresh" = "initial", signal?: AbortSignal) => {
      if (mode === "refresh") {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setErrorMessage(null);

      try {
        const data = await fetchFoodLogsByDate(todayIso, signal);
        setFoodLogs(data.foodLogs);
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }
        const message =
          error instanceof Error
            ? error.message
            : "Unable to load today's food logs";
        setErrorMessage(message);
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [todayIso]
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadLogs("initial", controller.signal);
    return () => controller.abort();
  }, [loadLogs, refreshTrigger]);

  const totals = useMemo(() => calculateDailyTotals(foodLogs), [foodLogs]);

  const openAddFoodFlow = () => {
    setEditingLog(null);
    setPreselectedFood(null);
    setLogModalVisible(true);
  };

  const handleDeleteEntry = (entry: FoodLogEntry) => {
    Alert.alert(
      "Delete Entry",
      `Remove "${entry.food.name}" from today's log?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteFoodLog(entry.id);
              onDataChanged?.();
            } catch (err) {
              Alert.alert(
                "Error",
                err instanceof Error ? err.message : "Failed to delete entry."
              );
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => void loadLogs("refresh")}
            tintColor={colors.accent}
          />
        }
      >
        <View style={styles.headerRow}>
          <View style={styles.header}>
            <Text style={styles.greetingText}>{greeting}</Text>
            <Text
              style={styles.dateText}
              accessibilityLabel={`Today: ${displayDate}`}
            >
              {displayDate}
            </Text>
          </View>
          <Pressable
            style={styles.goalPill}
            onPress={() => onNavigate?.("settings")}
            accessibilityRole="button"
            accessibilityLabel={`Daily goal ${dailyGoal} calories. Tap to edit in Settings`}
          >
            <Text style={styles.goalPillText}>Goal {dailyGoal}</Text>
          </Pressable>
        </View>

        <CalorieSummaryCard consumed={totals.calories} goal={dailyGoal} />

        <MacroSummaryRow
          protein={totals.protein}
          carbohydrates={totals.carbohydrates}
          fat={totals.fat}
        />

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Today&apos;s Meals</Text>
          {foodLogs.length > 0 ? (
            <Text style={styles.sectionCount}>
              {foodLogs.length} {foodLogs.length === 1 ? "entry" : "entries"}
            </Text>
          ) : null}
        </View>

        {isLoading ? (
          <LoadingState message="Loading today's meals..." />
        ) : errorMessage ? (
          <ErrorState
            title="Could not load food logs"
            message={errorMessage}
            detail={`Backend URL: ${API_BASE_URL}`}
            onRetry={() => void loadLogs("initial")}
          />
        ) : foodLogs.length === 0 ? (
          <EmptyState
            title="Nothing logged yet today"
            description="Log your breakfast, lunch, dinner, or snacks to track your calories and macros."
            actionLabel="+ Add First Meal"
            onAction={openAddFoodFlow}
          />
        ) : (
          <View style={styles.entriesList}>
            {foodLogs.map((entry) => (
              <FoodLogItem
                key={entry.id}
                entry={entry}
                onPress={(selected) => {
                  setEditingLog(selected);
                  setPreselectedFood(null);
                  setLogModalVisible(true);
                }}
                onDelete={handleDeleteEntry}
              />
            ))}
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <Button
          label="+ Add Food"
          onPress={openAddFoodFlow}
          accessibilityLabel="Add food"
        />
      </View>

      <FoodLogFormModal
        visible={logModalVisible}
        existingLog={editingLog}
        initialFood={preselectedFood}
        defaultDate={todayIso}
        onClose={() => setLogModalVisible(false)}
        onSaved={() => {
          setLogModalVisible(false);
          onDataChanged?.();
        }}
        onOpenCreateFood={() => {
          setLogModalVisible(false);
          setFoodModalVisible(true);
        }}
      />

      <FoodFormModal
        visible={foodModalVisible}
        food={null}
        onClose={() => setFoodModalVisible(false)}
        onSaved={(createdFood) => {
          setFoodModalVisible(false);
          setPreselectedFood(createdFood);
          setEditingLog(null);
          setLogModalVisible(true);
          onDataChanged?.();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: spacing.xl,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  header: {
    gap: 2,
  },
  greetingText: {
    fontSize: 26,
    fontWeight: "800",
    color: colors.textPrimary,
    letterSpacing: -0.3,
  },
  dateText: {
    fontSize: 15,
    fontWeight: "500",
    color: colors.textSecondary,
  },
  goalPill: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accentBorder,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.full,
  },
  goalPillText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.accentDark,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: spacing.xs,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  sectionCount: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.textMuted,
  },
  entriesList: {
    gap: spacing.sm + 2,
  },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
