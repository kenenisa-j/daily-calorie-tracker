import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useState } from "react";
import {
  Platform,
  Pressable,
  SafeAreaView,
  StatusBar as RNStatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { DEFAULT_DAILY_CALORIE_GOAL } from "./src/lib/nutrition";
import {
  loadDailyCalorieGoal,
  saveDailyCalorieGoal,
} from "./src/lib/settingsStorage";
import { DailyDashboardScreen } from "./src/screens/DailyDashboardScreen";
import { FoodLibraryScreen } from "./src/screens/FoodLibraryScreen";
import { HistoryScreen } from "./src/screens/HistoryScreen";
import { SettingsScreen } from "./src/screens/SettingsScreen";
import { colors, radius, spacing } from "./src/theme/tokens";

type AppTab = "dashboard" | "foods" | "history" | "settings";

const TABS: Array<{ key: AppTab; label: string }> = [
  { key: "dashboard", label: "Dashboard" },
  { key: "foods", label: "Foods" },
  { key: "history", label: "History" },
  { key: "settings", label: "Settings" },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>("dashboard");
  const [dailyGoal, setDailyGoal] = useState<number>(DEFAULT_DAILY_CALORIE_GOAL);
  const [refreshTrigger, setRefreshTrigger] = useState<number>(0);

  useEffect(() => {
    void loadDailyCalorieGoal().then(setDailyGoal);
  }, []);

  const handleDataChanged = useCallback(() => {
    setRefreshTrigger((prev) => prev + 1);
  }, []);

  const handleSaveGoal = useCallback(async (goal: number) => {
    await saveDailyCalorieGoal(goal);
    setDailyGoal(goal);
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />

      <View style={styles.screenContainer}>
        {activeTab === "dashboard" ? (
          <DailyDashboardScreen
            dailyGoal={dailyGoal}
            refreshTrigger={refreshTrigger}
            onDataChanged={handleDataChanged}
            onNavigate={(tab) => setActiveTab(tab)}
          />
        ) : activeTab === "foods" ? (
          <FoodLibraryScreen
            refreshTrigger={refreshTrigger}
            onDataChanged={handleDataChanged}
          />
        ) : activeTab === "history" ? (
          <HistoryScreen
            dailyGoal={dailyGoal}
            refreshTrigger={refreshTrigger}
            onDataChanged={handleDataChanged}
          />
        ) : (
          <SettingsScreen
            dailyGoal={dailyGoal}
            onSaveGoal={handleSaveGoal}
          />
        )}
      </View>

      <View style={styles.tabBar} accessibilityRole="tablist">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <Pressable
              key={tab.key}
              style={[styles.tabItem, isActive && styles.tabItemActive]}
              onPress={() => setActiveTab(tab.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={tab.label}
            >
              <Text
                style={[styles.tabLabel, isActive && styles.tabLabelActive]}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop:
      Platform.OS === "android"
        ? Math.max(RNStatusBar.currentHeight ?? 0, 28)
        : 0,
  },
  screenContainer: {
    flex: 1,
  },
  tabBar: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    gap: spacing.xs + 2,
  },
  tabItem: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: radius.md - 2,
    alignItems: "center",
    justifyContent: "center",
  },
  tabItemActive: {
    backgroundColor: colors.accentSoft,
  },
  tabLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  tabLabelActive: {
    color: colors.accentDark,
    fontWeight: "700",
  },
});
