import type { Food, FoodLog } from "@/db/schema";

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export interface CalculatedNutrition {
  calories: number;
  protein: number;
  carbohydrates: number;
  fat: number;
}

export interface FoodLogWithDetails {
  id: string;
  foodId: string;
  quantity: number;
  loggedDate: string;
  createdAt: Date;
  food: Food;
  nutrition: CalculatedNutrition;
}

export function formatFoodLogWithDetails(
  log: FoodLog,
  food: Food
): FoodLogWithDetails {
  return {
    id: log.id,
    foodId: log.foodId,
    quantity: log.quantity,
    loggedDate: log.loggedDate,
    createdAt: log.createdAt,
    food,
    nutrition: {
      calories: round2(food.calories * log.quantity),
      protein: round2(food.protein * log.quantity),
      carbohydrates: round2(food.carbohydrates * log.quantity),
      fat: round2(food.fat * log.quantity),
    },
  };
}
