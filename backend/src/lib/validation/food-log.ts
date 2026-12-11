import { z } from "zod";

function isValidCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));

  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

export const foodLogIdSchema = z.uuid("Invalid food log ID format");

export const foodLogFoodIdSchema = z.uuid("Invalid food ID format");

export const loggedDateSchema = z
  .string()
  .trim()
  .refine(isValidCalendarDate, {
    message: "Date must be a valid calendar date in YYYY-MM-DD format",
  });

const positiveQuantitySchema = z
  .number({ message: "Quantity must be a number" })
  .finite("Quantity must be a finite number")
  .gt(0, "Quantity must be greater than zero");

export const createFoodLogSchema = z.object({
  foodId: foodLogFoodIdSchema,
  quantity: positiveQuantitySchema,
  loggedDate: loggedDateSchema.optional(),
});

export const updateFoodLogSchema = z
  .object({
    quantity: positiveQuantitySchema.optional(),
    loggedDate: loggedDateSchema.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided to update",
  });

export type CreateFoodLogInput = z.infer<typeof createFoodLogSchema>;
export type UpdateFoodLogInput = z.infer<typeof updateFoodLogSchema>;
