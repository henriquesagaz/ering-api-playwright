import { z } from 'zod';

export function createListResponseSchema<TItemSchema extends z.ZodTypeAny>(
  itemSchema: TItemSchema
) {
  return z
    .object({
      success: z.boolean(),
      count: z.number().int().nonnegative(),
      total: z.number().int().nonnegative().optional(),
      data: z.array(itemSchema),
    })
    .superRefine((val, ctx) => {
      if (val.success && val.data.length !== val.count) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['count'],
          message: `Invariante violada: count (${val.count}) difere de data.length (${val.data.length})`,
        });
      }

      if (val.total !== undefined && val.data.length > val.total) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['total'],
          message: `Invariante violada: data.length (${val.data.length}) excede total (${val.total})`,
        });
      }

      if (val.total !== undefined && val.count > val.total) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['count'],
          message: `Invariante violada: count (${val.count}) excede total (${val.total})`,
        });
      }
    });
}

export function createSingleResponseSchema<TItemSchema extends z.ZodTypeAny>(
  itemSchema: TItemSchema
) {
  return z.object({
    success: z.boolean(),
    data: itemSchema,
  });
}

export type ListResponse<TItem> = {
  success: boolean;
  count: number;
  total?: number;
  data: TItem[];
};

export type SingleResponse<TItem> = {
  success: boolean;
  data: TItem;
};