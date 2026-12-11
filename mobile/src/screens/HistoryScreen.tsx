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
import { FoodLogFormModal } from "../components/FoodLogFormModal";
import { FoodLogItem } from "../components/FoodLogItem";
import { MacroSummaryRow } from "../components/MacroSummaryRow";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "../components/ui/StateViews";
import { API_BASE_URL } from "../config/api";
import {
  formatDisplayDate,
  getTodayIsoDate,
  shiftIsoDate,
} from "../lib/date";
import {
  calculateDailyTotals,
  DEFAULT_DAILY_CALORIE_GOAL,
} from "../lib/nutrition";
import { deleteFoodLog, fetchFoodLogsByDate } from "../services/foodLogsApi";
import { cardShadow, colors, radius, spacing } from "../theme/tokens";
import type { FoodLogEntry } from "../types/nutrition";

interface HistoryScreenProps {
  dailyGoal?: number;
  refreshTrigger?: number;
  onDataChanged?: () => void;
}

export function HistoryScreen({
  dailyGoal = DEFAULT_DAILY_CALORIE_GOAL,
  refreshTrigger = 0,
  onDataChanged,
}: HistoryScreenProps) {
  const todayIso = getTodayIsoDate();
  const [selectedDate, setSelectedDate] = useState<string>(() =>
    shiftIsoDate(getTodayIsoDate(), -1)
  );
  const [foodLogs, setFoodLogs] = useState<FoodLogEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [logModalVisible, setLogModalVisible] = useState(false);
  const [editingLog, setEditingLog] = useState<FoodLogEntry | null>(null);

  const loadLogs = useCallback(
    async (mode: "initial" | "refresh" = "initial", signal?: AbortSignal) => {
      if (mode === "refresh") {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setErrorMessage(null);

      try {
        const data = await fetchFoodLogsByDate(selectedDate, signal);
        setFoodLogs(data.foodLogs);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
        setErrorMessage(
          err instanceof Error ? err.message : "Failed to load history."
        );
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [selectedDate]
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadLogs("initial", controller.signal);
    return () => controller.abort();
  }, [loadLogs, refreshTrigger]);

  const totals = useMemo(() => calculateDailyTotals(foodLogs), [foodLogs]);
  const isToday = selectedDate >= todayIso;

  const handleDeleteEntry = (entry: FoodLogEntry) => {
    Alert.alert(
      "Delete Entry",
      `Remove "${entry.food.name}" from ${selectedDate}?`,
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
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => void loadLogs("refresh")}
            tintColor={colors.accent}
          />
        }
      >
        <View style={styles.headerRow}>
          <Text style={styles.title}>History</Text>
          {!isToday ? (
            <Pressable
              style={styles.todayChip}
              onPress={() => setSelectedDate(todayIso)}
              accessibilityRole="button"
              accessibilityLabel="Jump to today"
            >
              <Text style={styles.todayChipText}>Back to Today</Text>
            </Pressable>
          ) : null}
        </View>

        <View style={styles.dateSelector}>
          <Pressable
            style={styles.navButton}
            onPress={() => setSelectedDate((prev) => shiftIsoDate(prev, -1))}
            accessibilityRole="button"
            accessibilityLabel="Previous day"
          >
            <Text style={styles.navButtonText}>‹ Prev</Text>
          </Pressable>

          <View style={styles.dateCenter}>
            <Text style={styles.dateDisplay}>
              {formatDisplayDate(selectedDate)}
            </Text>
            <Text style={styles.dateIso}>{selectedDate}</Text>
          </View>

          <Pressable
            style={[styles.navButton, isToday && styles.disabledButton]}
            onPress={() =>
              setSelectedDate((prev) =>
                prev < todayIso ? shiftIsoDate(prev, 1) : prev
              )
            }
            disabled={isToday}
            accessibilityRole="button"
            accessibilityLabel="Next day"
          >
            <Text style={styles.navButtonText}>Next ›</Text>
          </Pressable>
        </View>

        <CalorieSummaryCard consumed={totals.calories} goal={dailyGoal} />

        <MacroSummaryRow
          protein={totals.protein}
          carbohydrates={totals.carbohydrates}
          fat={totals.fat}
        />

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Logged Meals</Text>
          <Pressable
            onPress={() => {
              setEditingLog(null);
              setLogModalVisible(true);
            }}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={`Add food to ${selectedDate}`}
          >
            <Text style={styles.addLink}>+ Add to {selectedDate}</Text>
          </Pressable>
        </View>

        {isLoading ? (
          <LoadingState message="Loading entries..." />
        ) : errorMessage ? (
          <ErrorState
            title="Could not load history"
            message={errorMessage}
            detail={`Backend URL: ${API_BASE_URL}`}
            onRetry={() => void loadLogs("initial")}
          />
        ) : foodLogs.length === 0 ? (
          <EmptyState
            title="No entries on this date"
            description={`No meals were logged on ${formatDisplayDate(
              selectedDate
            )}.`}
            actionLabel={`+ Add to ${selectedDate}`}
            onAction={() => {
              setEditingLog(null);
              setLogModalVisible(true);
            }}
          />
        ) : (
          <View style={styles.list}>
            {foodLogs.map((entry) => (
              <FoodLogItem
                key={entry.id}
                entry={entry}
                onPress={(selected) => {
                  setEditingLog(selected);
                  setLogModalVisible(true);
                }}
                onDelete={handleDeleteEntry}
              />
            ))}
          </View>
        )}
      </ScrollView>

      <FoodLogFormModal
        visible={logModalVisible}
        existingLog={editingLog}
        defaultDate={selectedDate}
        onClose={() => setLogModalVisible(false)}
        onSaved={() => {
          setLogModalVisible(false);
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
  content: {
    padding: spacing.xl,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: colors.textPrimary,
    letterSpacing: -0.3,
  },
  todayChip: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accentBorder,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.full,
  },
  todayChipText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.accentDark,
  },
  dateSelector: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: 10,
    borderWidth: 1,
    borderColor: colors.border,
    ...cardShadow,
  },
  navButton: {
    backgroundColor: colors.surfaceSubtle,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radius.md - 2,
  },
  navButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  disabledButton: {
    opacity: 0.4,
  },
  dateCenter: {
    alignItems: "center",
    gap: 2,
  },
  dateDisplay: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  dateIso: {
    fontSize: 12,
    color: colors.textMuted,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  addLink: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.accentDark,
  },
  list: {
    gap: spacing.sm + 2,
  },
});
