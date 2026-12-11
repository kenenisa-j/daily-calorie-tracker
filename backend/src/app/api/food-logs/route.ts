import { asc, eq } from "drizzle-orm";
import { NextRequest } from "next/server";
import { db } from "@/db";
import { foodLogs, foods } from "@/db/schema";
import {
  handleApiError,
  handleZodError,
  jsonError,
  jsonSuccess,
  parseJsonBody,
} from "@/lib/api-response";
import { formatFoodLogWithDetails } from "@/lib/food-logs";
import {
  createFoodLogSchema,
  loggedDateSchema,
} from "@/lib/validation/food-log";

function getTodayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function GET(request: NextRequest) {
  try {
    const dateParam = request.nextUrl.searchParams.get("date");
    let targetDate = getTodayDateString();

    if (dateParam !== null) {
      const parsedDate = loggedDateSchema.safeParse(dateParam);
      if (!parsedDate.success) {
        return handleZodError(parsedDate.error);
      }
      targetDate = parsedDate.data;
    }

    const rows = await db
      .select({
        foodLog: foodLogs,
        food: foods,
      })
      .from(foodLogs)
      .innerJoin(foods, eq(foodLogs.foodId, foods.id))
      .where(eq(foodLogs.loggedDate, targetDate))
      .orderBy(asc(foodLogs.createdAt));

    return jsonSuccess({
      date: targetDate,
      foodLogs: rows.map(({ foodLog, food }) =>
        formatFoodLogWithDetails(foodLog, food)
      ),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await parseJsonBody(request);
    const parsed = createFoodLogSchema.safeParse(body);

    if (!parsed.success) {
      return handleZodError(parsed.error);
    }

    const [food] = await db
      .select()
      .from(foods)
      .where(eq(foods.id, parsed.data.foodId))
      .limit(1);

    if (!food) {
      return jsonError("Food not found", 404);
    }

    const [created] = await db
      .insert(foodLogs)
      .values({
        foodId: parsed.data.foodId,
        quantity: parsed.data.quantity,
        ...(parsed.data.loggedDate
          ? { loggedDate: parsed.data.loggedDate }
          : {}),
      })
      .returning();

    return jsonSuccess(
      { foodLog: formatFoodLogWithDetails(created, food) },
      201
    );
  } catch (error) {
    return handleApiError(error);
  }
}
