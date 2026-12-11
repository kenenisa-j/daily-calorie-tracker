import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  getTodayIsoDate,
  isValidCalendarDate,
  shiftIsoDate,
} from "../lib/date";
import { formatMacroGrams } from "../lib/nutrition";
import {
  createFoodLog,
  deleteFoodLog,
  updateFoodLog,
} from "../services/foodLogsApi";
import { fetchFoods } from "../services/foodsApi";
import { cardShadow, colors, radius, spacing } from "../theme/tokens";
import type { Food, FoodLogEntry } from "../types/nutrition";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";

interface FoodLogFormModalProps {
  visible: boolean;
  existingLog?: FoodLogEntry | null;
  initialFood?: Food | null;
  defaultDate?: string;
  onClose: () => void;
  onSaved: () => void;
  onOpenCreateFood?: () => void;
}

const QUANTITY_PRESETS = ["0.5", "1", "1.5", "2"];

export function FoodLogFormModal({
  visible,
  existingLog = null,
  initialFood = null,
  defaultDate,
  onClose,
  onSaved,
  onOpenCreateFood,
}: FoodLogFormModalProps) {
  const isEditing = existingLog !== null;

  const [foods, setFoods] = useState<Food[]>([]);
  const [foodsLoading, setFoodsLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedFood, setSelectedFood] = useState<Food | null>(null);
  const [quantity, setQuantity] = useState("1");
  const [loggedDate, setLoggedDate] = useState(getTodayIsoDate());
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setError(null);
    setIsSubmitting(false);
    setSearch("");

    if (existingLog) {
      setSelectedFood(existingLog.food);
      setQuantity(String(existingLog.quantity));
      setLoggedDate(existingLog.loggedDate);
    } else {
      setSelectedFood(initialFood);
      setQuantity("1");
      setLoggedDate(defaultDate ?? getTodayIsoDate());
    }
  }, [visible, existingLog, initialFood, defaultDate]);

  useEffect(() => {
    if (!visible || isEditing || initialFood) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      setFoodsLoading(true);
      fetchFoods(search, controller.signal)
        .then((items) => setFoods(items))
        .catch((err) => {
          if (err instanceof Error && err.name === "AbortError") return;
          setError(
            err instanceof Error ? err.message : "Failed to load food library."
          );
        })
        .finally(() => setFoodsLoading(false));
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [visible, isEditing, initialFood, search]);

  const parsedQty = Number(quantity.trim());
  const validPreviewQty =
    Number.isFinite(parsedQty) && parsedQty > 0 ? parsedQty : 0;

  const handleSubmit = async () => {
    if (isSubmitting) return;
    setError(null);

    if (!selectedFood) {
      setError("Please select a food.");
      return;
    }

    const qty = Number(quantity.trim());
    if (!Number.isFinite(qty) || qty <= 0) {
      setError("Quantity must be greater than zero.");
      return;
    }

    const dateTrimmed = loggedDate.trim();
    if (!isValidCalendarDate(dateTrimmed)) {
      setError("Enter a valid calendar date in YYYY-MM-DD format.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (isEditing) {
        await updateFoodLog(existingLog.id, {
          quantity: qty,
          loggedDate: dateTrimmed,
        });
      } else {
        await createFoodLog({
          foodId: selectedFood.id,
          quantity: qty,
          loggedDate: dateTrimmed,
        });
      }
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save food log.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = () => {
    if (!existingLog || isSubmitting) return;
    Alert.alert(
      "Delete Entry",
      `Remove "${existingLog.food.name}" from ${existingLog.loggedDate}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setIsSubmitting(true);
            try {
              await deleteFoodLog(existingLog.id);
              onSaved();
            } catch (err) {
              setError(
                err instanceof Error ? err.message : "Unable to delete entry."
              );
            } finally {
              setIsSubmitting(false);
            }
          },
        },
      ]
    );
  };

  const today = getTodayIsoDate();
  const yesterday = shiftIsoDate(today, -1);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.header}>
          <Pressable
            onPress={onClose}
            disabled={isSubmitting}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Cancel"
          >
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
          <Text style={styles.title}>
            {isEditing ? "Edit Food Entry" : "Log Food"}
          </Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          {error ? (
            <View style={styles.errorBox} accessibilityRole="alert">
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {!isEditing && !initialFood ? (
            <View style={styles.groupCard}>
              <View style={styles.sectionRow}>
                <Text style={styles.groupTitle}>Select Food</Text>
                {onOpenCreateFood ? (
                  <Pressable onPress={onOpenCreateFood} hitSlop={8}>
                    <Text style={styles.linkText}>+ New Food</Text>
                  </Pressable>
                ) : null}
              </View>

              <Input
                value={search}
                onChangeText={setSearch}
                placeholder="Search saved foods..."
              />

              {foodsLoading ? (
                <ActivityIndicator
                  color={colors.accent}
                  style={styles.loader}
                />
              ) : foods.length === 0 ? (
                <Text style={styles.emptyFoodsText}>
                  No saved foods found. Tap + New Food to create one.
                </Text>
              ) : (
                <ScrollView
                  style={styles.foodListScroll}
                  nestedScrollEnabled
                  keyboardShouldPersistTaps="handled"
                >
                  <View style={styles.foodList}>
                    {foods.map((item) => {
                      const isSelected = selectedFood?.id === item.id;
                      return (
                        <Pressable
                          key={item.id}
                          style={[
                            styles.foodOption,
                            isSelected && styles.foodOptionSelected,
                          ]}
                          onPress={() => setSelectedFood(item)}
                        >
                          <View style={styles.foodOptionText}>
                            <Text style={styles.foodOptionName}>
                              {item.name}
                            </Text>
                            <Text style={styles.foodOptionSub}>
                              {item.servingSize} · {Math.round(item.calories)}{" "}
                              kcal
                            </Text>
                          </View>
                          {isSelected ? (
                            <Text style={styles.selectedBadge}>Selected</Text>
                          ) : null}
                        </Pressable>
                      );
                    })}
                  </View>
                </ScrollView>
              )}
            </View>
          ) : selectedFood ? (
            <View style={styles.groupCard}>
              <Text style={styles.groupTitle}>Food</Text>
              <Text style={styles.selectedFoodName}>{selectedFood.name}</Text>
              <Text style={styles.selectedFoodSub}>
                1 serving ({selectedFood.servingSize}) ·{" "}
                {Math.round(selectedFood.calories)} kcal · P{" "}
                {formatMacroGrams(selectedFood.protein)} · C{" "}
                {formatMacroGrams(selectedFood.carbohydrates)} · F{" "}
                {formatMacroGrams(selectedFood.fat)}
              </Text>
            </View>
          ) : null}

          <View style={styles.groupCard}>
            <Text style={styles.groupTitle}>Portion & Date</Text>
            <Input
              label="Quantity (servings)"
              value={quantity}
              onChangeText={setQuantity}
              keyboardType="decimal-pad"
              placeholder="1"
            />
            <View style={styles.chipRow}>
              {QUANTITY_PRESETS.map((preset) => (
                <Pressable
                  key={preset}
                  style={[
                    styles.chip,
                    quantity.trim() === preset && styles.chipActive,
                  ]}
                  onPress={() => setQuantity(preset)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      quantity.trim() === preset && styles.chipTextActive,
                    ]}
                  >
                    {preset}×
                  </Text>
                </Pressable>
              ))}
            </View>

            <Input
              label="Date (YYYY-MM-DD)"
              value={loggedDate}
              onChangeText={setLoggedDate}
              placeholder={today}
              autoCapitalize="none"
            />
            <View style={styles.chipRow}>
              <Pressable
                style={[styles.chip, loggedDate === today && styles.chipActive]}
                onPress={() => setLoggedDate(today)}
              >
                <Text
                  style={[
                    styles.chipText,
                    loggedDate === today && styles.chipTextActive,
                  ]}
                >
                  Today
                </Text>
              </Pressable>
              <Pressable
                style={[
                  styles.chip,
                  loggedDate === yesterday && styles.chipActive,
                ]}
                onPress={() => setLoggedDate(yesterday)}
              >
                <Text
                  style={[
                    styles.chipText,
                    loggedDate === yesterday && styles.chipTextActive,
                  ]}
                >
                  Yesterday
                </Text>
              </Pressable>
            </View>
          </View>

          {selectedFood ? (
            <View style={styles.previewCard}>
              <Text style={styles.previewTitle}>Calculated Nutrition</Text>
              <Text style={styles.previewCalories}>
                {Math.round(selectedFood.calories * validPreviewQty)} kcal
              </Text>
              <Text style={styles.previewMacros}>
                Protein{" "}
                {formatMacroGrams(selectedFood.protein * validPreviewQty)} ·
                Carbs{" "}
                {formatMacroGrams(selectedFood.carbohydrates * validPreviewQty)}{" "}
                · Fat {formatMacroGrams(selectedFood.fat * validPreviewQty)}
              </Text>
            </View>
          ) : null}

          <Button
            label={isEditing ? "Update Entry" : "Log Food"}
            onPress={() => void handleSubmit()}
            loading={isSubmitting}
          />

          {isEditing ? (
            <Button
              label="Delete Entry"
              onPress={handleDelete}
              variant="danger"
              disabled={isSubmitting}
            />
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  cancelText: {
    fontSize: 16,
    color: colors.textSecondary,
    fontWeight: "600",
  },
  title: {
    fontSize: 17,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  headerSpacer: {
    width: 52,
  },
  content: {
    padding: spacing.xl,
    gap: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  errorBox: {
    backgroundColor: colors.dangerSoft,
    borderColor: colors.dangerBorder,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  errorText: {
    color: colors.danger,
    fontSize: 14,
  },
  groupCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.md,
    ...cardShadow,
  },
  sectionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  groupTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  linkText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.accentDark,
  },
  loader: {
    marginVertical: spacing.md,
  },
  emptyFoodsText: {
    color: colors.textSecondary,
    fontSize: 14,
    paddingVertical: spacing.xs,
  },
  foodListScroll: {
    maxHeight: 200,
  },
  foodList: {
    gap: spacing.sm,
  },
  foodOption: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  foodOptionSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  foodOptionText: {
    flex: 1,
    gap: 2,
  },
  foodOptionName: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  foodOptionSub: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  selectedBadge: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.accentDark,
  },
  selectedFoodName: {
    fontSize: 17,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  selectedFoodSub: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  chipRow: {
    flexDirection: "row",
    gap: spacing.sm,
    flexWrap: "wrap",
  },
  chip: {
    backgroundColor: colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.full,
  },
  chipActive: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  chipTextActive: {
    color: colors.accentDark,
  },
  previewCard: {
    backgroundColor: colors.accentSoft,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.accentBorder,
    gap: 4,
  },
  previewTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.accentDark,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  previewCalories: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.textPrimary,
  },
  previewMacros: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: "500",
  },
});
