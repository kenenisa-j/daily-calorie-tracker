import AsyncStorage from "@react-native-async-storage/async-storage";
import { DEFAULT_DAILY_CALORIE_GOAL } from "./nutrition";

const DAILY_GOAL_STORAGE_KEY = "daily_calorie_tracker:daily_goal";

export async function loadDailyCalorieGoal(): Promise<number> {
  try {
    const raw = await AsyncStorage.getItem(DAILY_GOAL_STORAGE_KEY);
    if (!raw) return DEFAULT_DAILY_CALORIE_GOAL;
    const parsed = Number(raw);
    if (Number.isFinite(parsed) && parsed > 0) {
      return Math.round(parsed);
    }
    return DEFAULT_DAILY_CALORIE_GOAL;
  } catch {
    return DEFAULT_DAILY_CALORIE_GOAL;
  }
}

export async function saveDailyCalorieGoal(goal: number): Promise<void> {
  const normalized = Math.round(goal);
  await AsyncStorage.setItem(DAILY_GOAL_STORAGE_KEY, String(normalized));
}
