import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { API_BASE_URL } from "../config/api";
import { DEFAULT_DAILY_CALORIE_GOAL } from "../lib/nutrition";
import { cardShadow, colors, radius, spacing } from "../theme/tokens";

interface SettingsScreenProps {
  dailyGoal: number;
  onSaveGoal: (goal: number) => Promise<void>;
}

const GOAL_PRESETS = [1500, 1800, 2000, 2500];

export function SettingsScreen({
  dailyGoal,
  onSaveGoal,
}: SettingsScreenProps) {
  const [goalInput, setGoalInput] = useState(String(dailyGoal));
  const [error, setError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setGoalInput(String(dailyGoal));
  }, [dailyGoal]);

  const saveGoalValue = async (rawGoal: number) => {
    setError(null);
    setSavedMessage(null);

    if (!Number.isFinite(rawGoal) || rawGoal <= 0) {
      setError("Daily calorie goal must be a positive number.");
      return;
    }

    const rounded = Math.round(rawGoal);
    if (rounded < 500 || rounded > 10000) {
      setError("Enter a realistic daily goal between 500 and 10,000 kcal.");
      return;
    }

    setIsSaving(true);
    try {
      await onSaveGoal(rounded);
      setGoalInput(String(rounded));
      setSavedMessage(`Daily calorie goal saved (${rounded} kcal).`);
    } catch {
      setError("Could not save goal to device storage.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>Settings</Text>

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.sectionTitle}>Daily Calorie Goal</Text>
          <Text style={styles.currentGoalBadge}>{dailyGoal} kcal</Text>
        </View>

        <Text style={styles.description}>
          Your target daily calorie intake is saved on this device and used
          across Dashboard and History.
        </Text>

        {error ? (
          <View style={styles.errorBox} accessibilityRole="alert">
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {savedMessage ? (
          <View style={styles.successBox} accessibilityRole="status">
            <Text style={styles.successText}>{savedMessage}</Text>
          </View>
        ) : null}

        <Input
          label="Target Calories (kcal)"
          value={goalInput}
          onChangeText={(text) => {
            setGoalInput(text);
            setSavedMessage(null);
          }}
          keyboardType="number-pad"
          placeholder={String(DEFAULT_DAILY_CALORIE_GOAL)}
        />

        <View style={styles.presetRow}>
          {GOAL_PRESETS.map((preset) => (
            <Pressable
              key={preset}
              style={[
                styles.presetChip,
                Number(goalInput.trim()) === preset && styles.presetChipActive,
              ]}
              onPress={() => {
                setGoalInput(String(preset));
                setError(null);
                setSavedMessage(null);
              }}
            >
              <Text
                style={[
                  styles.presetText,
                  Number(goalInput.trim()) === preset &&
                    styles.presetTextActive,
                ]}
              >
                {preset}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.buttonRow}>
          <Button
            label="Save Goal"
            onPress={() => void saveGoalValue(Number(goalInput.trim()))}
            loading={isSaving}
            style={styles.saveButton}
          />
          <Button
            label="Reset"
            onPress={() => void saveGoalValue(DEFAULT_DAILY_CALORIE_GOAL)}
            variant="secondary"
            disabled={isSaving}
          />
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Backend Connection</Text>
        <Text style={styles.description}>
          API base URL configured for this device:
        </Text>
        <Text style={styles.monoText}>{API_BASE_URL}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.xl,
    gap: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: colors.textPrimary,
    letterSpacing: -0.3,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.md,
    ...cardShadow,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  currentGoalBadge: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.accentDark,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.accentBorder,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  description: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  errorBox: {
    backgroundColor: colors.dangerSoft,
    borderColor: colors.dangerBorder,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  errorText: {
    fontSize: 13,
    color: colors.danger,
  },
  successBox: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accentBorder,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  successText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.accentDark,
  },
  presetRow: {
    flexDirection: "row",
    gap: spacing.sm,
    flexWrap: "wrap",
  },
  presetChip: {
    backgroundColor: colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.full,
  },
  presetChipActive: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
  },
  presetText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  presetTextActive: {
    color: colors.accentDark,
  },
  buttonRow: {
    flexDirection: "row",
    gap: spacing.sm + 2,
    marginTop: spacing.xs,
  },
  saveButton: {
    flex: 1,
  },
  monoText: {
    fontSize: 13,
    color: colors.textPrimary,
    backgroundColor: colors.surfaceSubtle,
    padding: spacing.md,
    borderRadius: radius.sm + 2,
  },
});
