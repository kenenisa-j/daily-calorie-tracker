import { useEffect, useState } from "react";
import {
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
import { createFood, deleteFood, updateFood } from "../services/foodsApi";
import { cardShadow, colors, radius, spacing } from "../theme/tokens";
import type { Food } from "../types/nutrition";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";

interface FoodFormModalProps {
  visible: boolean;
  food: Food | null;
  onClose: () => void;
  onSaved: (food: Food) => void;
  onDeleted?: (foodId: string) => void;
}

export function FoodFormModal({
  visible,
  food,
  onClose,
  onSaved,
  onDeleted,
}: FoodFormModalProps) {
  const isEditing = food !== null;

  const [name, setName] = useState("");
  const [servingSize, setServingSize] = useState("");
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("0");
  const [carbohydrates, setCarbohydrates] = useState("0");
  const [fat, setFat] = useState("0");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setError(null);
    setIsSubmitting(false);
    if (food) {
      setName(food.name);
      setServingSize(food.servingSize);
      setCalories(String(food.calories));
      setProtein(String(food.protein));
      setCarbohydrates(String(food.carbohydrates));
      setFat(String(food.fat));
    } else {
      setName("");
      setServingSize("");
      setCalories("");
      setProtein("0");
      setCarbohydrates("0");
      setFat("0");
    }
  }, [visible, food]);

  const parseNonNegative = (raw: string, label: string): number | null => {
    const trimmed = raw.trim();
    if (!trimmed) {
      setError(`${label} is required.`);
      return null;
    }
    const num = Number(trimmed);
    if (!Number.isFinite(num) || num < 0) {
      setError(`${label} must be a non-negative number.`);
      return null;
    }
    return num;
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    setError(null);

    const trimmedName = name.trim();
    const trimmedServing = servingSize.trim();
    if (!trimmedName) {
      setError("Food name is required.");
      return;
    }
    if (!trimmedServing) {
      setError("Serving size is required.");
      return;
    }

    const calVal = parseNonNegative(calories, "Calories");
    if (calVal === null) return;
    const protVal = parseNonNegative(protein, "Protein");
    if (protVal === null) return;
    const carbVal = parseNonNegative(carbohydrates, "Carbohydrates");
    if (carbVal === null) return;
    const fatVal = parseNonNegative(fat, "Fat");
    if (fatVal === null) return;

    setIsSubmitting(true);
    try {
      const payload = {
        name: trimmedName,
        servingSize: trimmedServing,
        calories: calVal,
        protein: protVal,
        carbohydrates: carbVal,
        fat: fatVal,
      };
      const saved = isEditing
        ? await updateFood(food.id, payload)
        : await createFood(payload);
      onSaved(saved);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save food.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = () => {
    if (!food || isSubmitting) return;
    Alert.alert(
      "Delete Food",
      `Delete "${food.name}"? Foods with existing log entries cannot be deleted.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setError(null);
            setIsSubmitting(true);
            try {
              await deleteFood(food.id);
              onDeleted?.(food.id);
            } catch (err) {
              setError(
                err instanceof Error ? err.message : "Unable to delete food."
              );
            } finally {
              setIsSubmitting(false);
            }
          },
        },
      ]
    );
  };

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
            {isEditing ? "Edit Food" : "New Food"}
          </Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          contentContainerStyle={styles.form}
          keyboardShouldPersistTaps="handled"
        >
          {error ? (
            <View style={styles.errorBox} accessibilityRole="alert">
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <View style={styles.groupCard}>
            <Text style={styles.groupTitle}>Food Details</Text>
            <Input
              label="Food Name"
              value={name}
              onChangeText={setName}
              placeholder="e.g. Greek Yogurt"
            />
            <Input
              label="Serving Size"
              value={servingSize}
              onChangeText={setServingSize}
              placeholder="e.g. 170g or 1 cup"
            />
          </View>

          <View style={styles.groupCard}>
            <Text style={styles.groupTitle}>Nutrition per Serving</Text>
            <Input
              label="Calories (kcal)"
              value={calories}
              onChangeText={setCalories}
              keyboardType="decimal-pad"
              placeholder="0"
            />
            <View style={styles.macroRow}>
              <View style={styles.macroField}>
                <Input
                  label="Protein (g)"
                  value={protein}
                  onChangeText={setProtein}
                  keyboardType="decimal-pad"
                  placeholder="0"
                />
              </View>
              <View style={styles.macroField}>
                <Input
                  label="Carbs (g)"
                  value={carbohydrates}
                  onChangeText={setCarbohydrates}
                  keyboardType="decimal-pad"
                  placeholder="0"
                />
              </View>
              <View style={styles.macroField}>
                <Input
                  label="Fat (g)"
                  value={fat}
                  onChangeText={setFat}
                  keyboardType="decimal-pad"
                  placeholder="0"
                />
              </View>
            </View>
          </View>

          <Button
            label={isEditing ? "Save Changes" : "Save Food"}
            onPress={() => void handleSubmit()}
            loading={isSubmitting}
          />

          {isEditing ? (
            <Button
              label="Delete Food"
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
  form: {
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
    lineHeight: 20,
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
  groupTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  macroRow: {
    flexDirection: "row",
    gap: spacing.sm + 2,
  },
  macroField: {
    flex: 1,
  },
});
