import { z } from "zod";

export const CarCreateSchema = z.object({
  price: z.number().int().min(0),
  mileage: z.number().int().min(0),
  trim: z.string().min(1).max(120),
  region: z.string().min(1).max(120),
  vin: z.string().trim().min(11).max(25).optional().or(z.literal("")).optional(),
});

export const CarUpdateSchema = CarCreateSchema.partial();

export type CarCreateInput = z.infer<typeof CarCreateSchema>;
