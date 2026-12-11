export interface Food {
  id: string;
  name: string;
  servingSize: string;
  calories: number;
  protein: number;
  carbohydrates: number;
  fat: number;
  createdAt: string;
}

export interface CalculatedNutrition {
  calories: number;
  protein: number;
  carbohydrates: number;
  fat: number;
}

export interface FoodLogEntry {
  id: string;
  foodId: string;
  quantity: number;
  loggedDate: string;
  createdAt: string;
  food: Food;
  nutrition: CalculatedNutrition;
}

export interface FoodLogsResponse {
  date: string;
  foodLogs: FoodLogEntry[];
}

export interface DailyTotals {
  calories: number;
  protein: number;
  carbohydrates: number;
  fat: number;
}
