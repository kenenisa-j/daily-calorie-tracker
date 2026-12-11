import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { FoodFormModal } from "../components/FoodFormModal";
import { FoodLogFormModal } from "../components/FoodLogFormModal";
import { Input } from "../components/ui/Input";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "../components/ui/StateViews";
import { API_BASE_URL } from "../config/api";
import { formatMacroGrams } from "../lib/nutrition";
import { deleteFood, fetchFoods } from "../services/foodsApi";
import { cardShadow, colors, radius, spacing } from "../theme/tokens";
import type { Food } from "../types/nutrition";

interface FoodLibraryScreenProps {
  refreshTrigger?: number;
  onDataChanged?: () => void;
}

export function FoodLibraryScreen({
  refreshTrigger = 0,
  onDataChanged,
}: FoodLibraryScreenProps) {
  const [search, setSearch] = useState("");
  const [foods, setFoods] = useState<Food[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [foodModalVisible, setFoodModalVisible] = useState(false);
  const [editingFood, setEditingFood] = useState<Food | null>(null);
  const [logModalVisible, setLogModalVisible] = useState(false);
  const [foodToLog, setFoodToLog] = useState<Food | null>(null);

  const loadFoods = useCallback(
    async (mode: "initial" | "refresh" = "initial", signal?: AbortSignal) => {
      if (mode === "refresh") {
        setIsRefreshing(true);
      } else if (foods.length === 0) {
        setIsLoading(true);
      }
      setErrorMessage(null);

      try {
        const items = await fetchFoods(search, signal);
        setFoods(items);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
        setErrorMessage(
          err instanceof Error ? err.message : "Failed to load food library."
        );
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [search]
  );

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      void loadFoods("initial", controller.signal);
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [loadFoods, refreshTrigger]);

  const handleDeleteFood = (item: Food) => {
    setActionError(null);
    Alert.alert(
      "Delete Food",
      `Delete "${item.name}"? Foods with existing log entries cannot be deleted.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteFood(item.id);
              onDataChanged?.();
            } catch (err) {
              setActionError(
                err instanceof Error ? err.message : "Unable to delete food."
              );
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>Food Library</Text>
          <Pressable
            style={styles.newButton}
            onPress={() => {
              setActionError(null);
              setEditingFood(null);
              setFoodModalVisible(true);
            }}
            accessibilityRole="button"
            accessibilityLabel="Add new food"
          >
            <Text style={styles.newButtonText}>+ New Food</Text>
          </Pressable>
        </View>

        <Input
          value={search}
          onChangeText={setSearch}
          placeholder="Search foods by name..."
          clearButtonMode="while-editing"
        />

        {actionError ? (
          <View style={styles.actionErrorBox} accessibilityRole="alert">
            <Text style={styles.actionErrorText}>{actionError}</Text>
            <Pressable onPress={() => setActionError(null)} hitSlop={8}>
              <Text style={styles.dismissText}>Dismiss</Text>
            </Pressable>
          </View>
        ) : null}
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => void loadFoods("refresh")}
            tintColor={colors.accent}
          />
        }
      >
        {isLoading ? (
          <LoadingState message="Loading saved foods..." />
        ) : errorMessage ? (
          <ErrorState
            title="Could not load foods"
            message={errorMessage}
            detail={`Backend URL: ${API_BASE_URL}`}
            onRetry={() => void loadFoods("initial")}
          />
        ) : foods.length === 0 ? (
          <EmptyState
            title={
              search.trim() ? "No matching foods" : "Your food library is empty"
            }
            description={
              search.trim()
                ? "Try a different search term or create a new food."
                : "Save your frequently eaten foods with calories and macros for fast daily logging."
            }
            actionLabel="+ Add New Food"
            onAction={() => {
              setEditingFood(null);
              setFoodModalVisible(true);
            }}
          />
        ) : (
          <View style={styles.list}>
            {foods.map((item) => (
              <Pressable
                key={item.id}
                style={({ pressed }) => [
                  styles.foodCard,
                  pressed && styles.pressed,
                ]}
                onPress={() => {
                  setActionError(null);
                  setEditingFood(item);
                  setFoodModalVisible(true);
                }}
                accessibilityRole="button"
                accessibilityLabel={`Edit ${item.name}`}
              >
                <View style={styles.foodInfo}>
                  <Text style={styles.foodName} numberOfLines={1}>
                    {item.name}
                  </Text>
                  <Text style={styles.foodMeta}>
                    {item.servingSize} · {Math.round(item.calories)} kcal
                  </Text>
                  <Text style={styles.foodMacros}>
                    P {formatMacroGrams(item.protein)} · C{" "}
                    {formatMacroGrams(item.carbohydrates)} · F{" "}
                    {formatMacroGrams(item.fat)}
                  </Text>
                </View>

                <View style={styles.rowActions}>
                  <Pressable
                    style={styles.logButton}
                    onPress={() => {
                      setActionError(null);
                      setFoodToLog(item);
                      setLogModalVisible(true);
                    }}
                    hitSlop={6}
                    accessibilityRole="button"
                    accessibilityLabel={`Log ${item.name}`}
                  >
                    <Text style={styles.logButtonText}>+ Log</Text>
                  </Pressable>
                  <Pressable
                    style={styles.deleteButton}
                    onPress={() => handleDeleteFood(item)}
                    hitSlop={6}
                    accessibilityRole="button"
                    accessibilityLabel={`Delete ${item.name}`}
                  >
                    <Text style={styles.deleteButtonText}>Delete</Text>
                  </Pressable>
                </View>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>

      <FoodFormModal
        visible={foodModalVisible}
        food={editingFood}
        onClose={() => setFoodModalVisible(false)}
        onSaved={() => {
          setFoodModalVisible(false);
          onDataChanged?.();
        }}
        onDeleted={() => {
          setFoodModalVisible(false);
          onDataChanged?.();
        }}
      />

      <FoodLogFormModal
        visible={logModalVisible}
        initialFood={foodToLog}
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
  topBar: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.md,
    gap: spacing.md,
    backgroundColor: colors.background,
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
  newButton: {
    backgroundColor: colors.accent,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radius.md,
  },
  newButtonText: {
    color: colors.surface,
    fontSize: 14,
    fontWeight: "700",
  },
  actionErrorBox: {
    backgroundColor: colors.dangerSoft,
    borderColor: colors.dangerBorder,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  actionErrorText: {
    flex: 1,
    color: colors.danger,
    fontSize: 13,
    lineHeight: 18,
  },
  dismissText: {
    color: colors.danger,
    fontSize: 12,
    fontWeight: "700",
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  list: {
    gap: spacing.sm + 2,
  },
  foodCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md + 2,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    ...cardShadow,
  },
  pressed: {
    opacity: 0.82,
  },
  foodInfo: {
    flex: 1,
    gap: 3,
  },
  foodName: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  foodMeta: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  foodMacros: {
    fontSize: 12,
    color: colors.textMuted,
  },
  rowActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  logButton: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accentBorder,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: radius.sm + 2,
  },
  logButtonText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.accentDark,
  },
  deleteButton: {
    backgroundColor: colors.dangerSoft,
    borderColor: colors.dangerBorder,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: radius.sm + 2,
  },
  deleteButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.danger,
  },
});
