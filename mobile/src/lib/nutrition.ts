import type { DailyTotals, FoodLogEntry } from "../types/nutrition";

export const DEFAULT_DAILY_CALORIE_GOAL = 2000;

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

export function calculateDailyTotals(foodLogs: FoodLogEntry[]): DailyTotals {
  const totals = foodLogs.reduce<DailyTotals>(
    (acc, entry) => ({
      calories: acc.calories + entry.nutrition.calories,
      protein: acc.protein + entry.nutrition.protein,
      carbohydrates: acc.carbohydrates + entry.nutrition.carbohydrates,
      fat: acc.fat + entry.nutrition.fat,
    }),
    { calories: 0, protein: 0, carbohydrates: 0, fat: 0 }
  );

  return {
    calories: Math.round(totals.calories),
    protein: round1(totals.protein),
    carbohydrates: round1(totals.carbohydrates),
    fat: round1(totals.fat),
  };
}

export function formatMacroGrams(value: number): string {
  const rounded = round1(value);
  return Number.isInteger(rounded) ? `${rounded}g` : `${rounded.toFixed(1)}g`;
}

export function formatQuantity(quantity: number): string {
  const rounded = Math.round(quantity * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : String(rounded);
}
