import { assertApiBaseUrl } from "../config/api";
import type { Food } from "../types/nutrition";
import { fetchWithTimeout, parseApiError } from "./apiHelpers";

export interface FoodPayload {
  name: string;
  servingSize: string;
  calories: number;
  protein: number;
  carbohydrates: number;
  fat: number;
}

export async function fetchFoods(
  search?: string,
  signal?: AbortSignal
): Promise<Food[]> {
  const baseUrl = assertApiBaseUrl();
  const query =
    search && search.trim().length > 0
      ? `?search=${encodeURIComponent(search.trim())}`
      : "";
  const response = await fetchWithTimeout(`${baseUrl}/api/foods${query}`, {
    method: "GET",
    headers: { Accept: "application/json" },
    signal,
  });

  if (!response.ok) {
    throw new Error(
      await parseApiError(
        response,
        `Failed to load foods (${response.status})`
      )
    );
  }

  const data = (await response.json()) as { foods: Food[] };
  return data.foods;
}

export async function createFood(payload: FoodPayload): Promise<Food> {
  const baseUrl = assertApiBaseUrl();
  const response = await fetchWithTimeout(`${baseUrl}/api/foods`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(
      await parseApiError(
        response,
        `Failed to create food (${response.status})`
      )
    );
  }

  const data = (await response.json()) as { food: Food };
  return data.food;
}

export async function updateFood(
  id: string,
  payload: Partial<FoodPayload>
): Promise<Food> {
  const baseUrl = assertApiBaseUrl();
  const response = await fetchWithTimeout(
    `${baseUrl}/api/foods/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  if (!response.ok) {
    throw new Error(
      await parseApiError(
        response,
        `Failed to update food (${response.status})`
      )
    );
  }

  const data = (await response.json()) as { food: Food };
  return data.food;
}

export async function deleteFood(id: string): Promise<void> {
  const baseUrl = assertApiBaseUrl();
  const response = await fetchWithTimeout(
    `${baseUrl}/api/foods/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
      headers: { Accept: "application/json" },
    }
  );

  if (!response.ok) {
    throw new Error(
      await parseApiError(
        response,
        `Failed to delete food (${response.status})`
      )
    );
  }
}
