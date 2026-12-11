import { eq } from "drizzle-orm";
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
  foodLogIdSchema,
  updateFoodLogSchema,
} from "@/lib/validation/food-log";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const idResult = foodLogIdSchema.safeParse(id);

    if (!idResult.success) {
      return handleZodError(idResult.error);
    }

    const body = await parseJsonBody(request);
    const parsed = updateFoodLogSchema.safeParse(body);

    if (!parsed.success) {
      return handleZodError(parsed.error);
    }

    const [updated] = await db
      .update(foodLogs)
      .set(parsed.data)
      .where(eq(foodLogs.id, idResult.data))
      .returning();

    if (!updated) {
      return jsonError("Food log not found", 404);
    }

    const [food] = await db
      .select()
      .from(foods)
      .where(eq(foods.id, updated.foodId))
      .limit(1);

    if (!food) {
      return jsonError("Associated food not found", 404);
    }

    return jsonSuccess({ foodLog: formatFoodLogWithDetails(updated, food) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const idResult = foodLogIdSchema.safeParse(id);

    if (!idResult.success) {
      return handleZodError(idResult.error);
    }

    const [deleted] = await db
      .delete(foodLogs)
      .where(eq(foodLogs.id, idResult.data))
      .returning();

    if (!deleted) {
      return jsonError("Food log not found", 404);
    }

    return jsonSuccess({ deleted: true, foodLog: deleted });
  } catch (error) {
    return handleApiError(error);
  }
}
