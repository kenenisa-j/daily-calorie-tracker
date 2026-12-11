import { desc, ilike } from "drizzle-orm";
import { NextRequest } from "next/server";
import { db } from "@/db";
import { foods } from "@/db/schema";
import {
  handleApiError,
  handleZodError,
  jsonSuccess,
  parseJsonBody,
} from "@/lib/api-response";
import { createFoodSchema } from "@/lib/validation/food";

function escapeLikePattern(value: string): string {
  return value.replace(/[%_\\]/g, "\\$&");
}

export async function GET(request: NextRequest) {
  try {
    const rawSearch = request.nextUrl.searchParams.get("search")?.trim() ?? "";

    const rows = rawSearch
      ? await db
          .select()
          .from(foods)
          .where(ilike(foods.name, `%${escapeLikePattern(rawSearch)}%`))
          .orderBy(desc(foods.createdAt))
      : await db.select().from(foods).orderBy(desc(foods.createdAt));

    return jsonSuccess({ foods: rows });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await parseJsonBody(request);
    const parsed = createFoodSchema.safeParse(body);

    if (!parsed.success) {
      return handleZodError(parsed.error);
    }

    const [created] = await db.insert(foods).values(parsed.data).returning();

    return jsonSuccess({ food: created }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
