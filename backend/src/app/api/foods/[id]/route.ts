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
import { foodIdSchema, updateFoodSchema } from "@/lib/validation/food";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const idResult = foodIdSchema.safeParse(id);

    if (!idResult.success) {
      return handleZodError(idResult.error);
    }

    const [food] = await db
      .select()
      .from(foods)
      .where(eq(foods.id, idResult.data))
      .limit(1);

    if (!food) {
      return jsonError("Food not found", 404);
    }

    return jsonSuccess({ food });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const idResult = foodIdSchema.safeParse(id);

    if (!idResult.success) {
      return handleZodError(idResult.error);
    }

    const body = await parseJsonBody(request);
    const parsed = updateFoodSchema.safeParse(body);

    if (!parsed.success) {
      return handleZodError(parsed.error);
    }

    const [updated] = await db
      .update(foods)
      .set(parsed.data)
      .where(eq(foods.id, idResult.data))
      .returning();

    if (!updated) {
      return jsonError("Food not found", 404);
    }

    return jsonSuccess({ food: updated });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const idResult = foodIdSchema.safeParse(id);

    if (!idResult.success) {
      return handleZodError(idResult.error);
    }

    const [existingFood] = await db
      .select({ id: foods.id })
      .from(foods)
      .where(eq(foods.id, idResult.data))
      .limit(1);

    if (!existingFood) {
      return jsonError("Food not found", 404);
    }

    const [existingLog] = await db
      .select({ id: foodLogs.id })
      .from(foodLogs)
      .where(eq(foodLogs.foodId, idResult.data))
      .limit(1);

    if (existingLog) {
      return jsonError(
        "Cannot delete food because it has associated food logs",
        409
      );
    }

    const [deleted] = await db
      .delete(foods)
      .where(eq(foods.id, idResult.data))
      .returning();

    return jsonSuccess({ deleted: true, food: deleted });
  } catch (error) {
    return handleApiError(error);
  }
}
