import { z } from "zod";

const nonNegativeNumber = (fieldLabel: string) =>
  z
    .number({ message: `${fieldLabel} must be a number` })
    .finite(`${fieldLabel} must be a finite number`)
    .min(0, `${fieldLabel} must be a non-negative number`);

export const foodIdSchema = z.uuid("Invalid food ID format");

export const createFoodSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  servingSize: z.string().trim().min(1, "Serving size is required"),
  calories: nonNegativeNumber("Calories"),
  protein: nonNegativeNumber("Protein").optional().default(0),
  carbohydrates: nonNegativeNumber("Carbohydrates").optional().default(0),
  fat: nonNegativeNumber("Fat").optional().default(0),
});

export const updateFoodSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required").optional(),
    servingSize: z.string().trim().min(1, "Serving size is required").optional(),
    calories: nonNegativeNumber("Calories").optional(),
    protein: nonNegativeNumber("Protein").optional(),
    carbohydrates: nonNegativeNumber("Carbohydrates").optional(),
    fat: nonNegativeNumber("Fat").optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided to update",
  });

export type CreateFoodInput = z.infer<typeof createFoodSchema>;
export type UpdateFoodInput = z.infer<typeof updateFoodSchema>;
