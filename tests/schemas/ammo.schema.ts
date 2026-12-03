import { z } from 'zod';
import {
  createListResponseSchema,
  createSingleResponseSchema,
} from './apiResponse.schema';

export const combatStatEntrySchema = z.object({
  name: z.string().min(1),
  amount: z.union([z.number(), z.string(), z.null()]).optional(),
});

export const attackPowerFieldSchema = z
  .union([
    z.array(combatStatEntrySchema),
    z.record(z.string(), z.union([z.number(), z.string(), z.null()])),
    z.null(),
  ])
  .optional();

/**
 * Na API /ammos, `passive` costuma vir como string (ex.: "-" ou "Causes blood loss build up (55)"),
 * mas aceitamos também null/array/record para absorver variações em outros registros.
 */
export const passiveFieldSchema = z
  .union([
    z.string(),
    z.array(z.union([z.string(), combatStatEntrySchema])),
    z.record(z.string(), z.union([z.number(), z.string(), z.null()])),
    z.null(),
  ])
  .optional();

export const ammoItemSchema = z
  .object({
    id: z.string().min(1, 'id da munição deve ser não vazio'),
    name: z.string().min(1, 'name da munição deve ser não vazio'),
    image: z.string().url().nullable().optional(),
    description: z.string().nullable().optional(),
    type: z.string().nullable().optional(),
    attackPower: attackPowerFieldSchema,
    passive: passiveFieldSchema,
  })
  .passthrough();

export const ammoListResponseSchema = createListResponseSchema(ammoItemSchema);
export const ammoSingleResponseSchema = createSingleResponseSchema(ammoItemSchema);

export type AmmoItem = z.infer<typeof ammoItemSchema>;
export type AmmoListResponse = z.infer<typeof ammoListResponseSchema>;
export type AmmoSingleResponse = z.infer<typeof ammoSingleResponseSchema>;