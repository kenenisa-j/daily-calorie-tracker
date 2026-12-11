import { assertApiBaseUrl } from "../config/api";
import type { FoodLogEntry, FoodLogsResponse } from "../types/nutrition";
import { fetchWithTimeout, parseApiError } from "./apiHelpers";

export interface CreateFoodLogPayload {
  foodId: string;
  quantity: number;
  loggedDate?: string;
}

export interface UpdateFoodLogPayload {
  quantity?: number;
  loggedDate?: string;
}

export async function fetchFoodLogsByDate(
  date: string,
  signal?: AbortSignal
): Promise<FoodLogsResponse> {
  const baseUrl = assertApiBaseUrl();
  const url = `${baseUrl}/api/food-logs?date=${encodeURIComponent(date)}`;

  const response = await fetchWithTimeout(url, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
    signal,
  });

  if (!response.ok) {
    throw new Error(
      await parseApiError(
        response,
        `Request failed with status ${response.status}`
      )
    );
  }

  return (await response.json()) as FoodLogsResponse;
}

export async function createFoodLog(
  payload: CreateFoodLogPayload
): Promise<FoodLogEntry> {
  const baseUrl = assertApiBaseUrl();
  const response = await fetchWithTimeout(`${baseUrl}/api/food-logs`, {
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
        `Failed to log food (${response.status})`
      )
    );
  }

  const data = (await response.json()) as { foodLog: FoodLogEntry };
  return data.foodLog;
}

export async function updateFoodLog(
  id: string,
  payload: UpdateFoodLogPayload
): Promise<FoodLogEntry> {
  const baseUrl = assertApiBaseUrl();
  const response = await fetchWithTimeout(
    `${baseUrl}/api/food-logs/${encodeURIComponent(id)}`,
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
        `Failed to update food log (${response.status})`
      )
    );
  }

  const data = (await response.json()) as { foodLog: FoodLogEntry };
  return data.foodLog;
}

export async function deleteFoodLog(id: string): Promise<void> {
  const baseUrl = assertApiBaseUrl();
  const response = await fetchWithTimeout(
    `${baseUrl}/api/food-logs/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
      headers: { Accept: "application/json" },
    }
  );

  if (!response.ok) {
    throw new Error(
      await parseApiError(
        response,
        `Failed to delete food log (${response.status})`
      )
    );
  }
}
