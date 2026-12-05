import { z } from 'zod';
import {
  createListResponseSchema,
  createSingleResponseSchema,
} from './apiResponse.schema';
import { combatStatEntrySchema } from './ammo.schema';

export const armorStatFieldSchema = z
  .union([
    z.array(combatStatEntrySchema),
    z.record(z.string(), z.union([z.number(), z.string(), z.null()])),
    z.null(),
  ])
  .optional();

export const armorItemSchema = z
  .object({
    id: z.string().min(1, 'id da armadura não deve retornar vazio'),
    name: z.string().min(1, 'name da armadura não deve retornar vazio'),
    image: z.string().url().nullable().optional(),
    description: z.string().nullable().optional(),
    /** Ex.: "Helm", "Chest Armor", "Gauntlets", "Leg Armor" */
    category: z.string().nullable().optional(),
    /** Peso no inventário (ex.: 6.6). Aceita string por tolerância a variações da API. */
    weight: z.union([z.number(), z.string(), z.null()]).optional(),
    dmgNegation: armorStatFieldSchema,
    resistance: armorStatFieldSchema,
  })
  .passthrough();

export const armorListResponseSchema = createListResponseSchema(armorItemSchema);
export const armorSingleResponseSchema = createSingleResponseSchema(armorItemSchema);

export type ArmorItem = z.infer<typeof armorItemSchema>;
export type ArmorListResponse = z.infer<typeof armorListResponseSchema>;
export type ArmorSingleResponse = z.infer<typeof armorSingleResponseSchema>;