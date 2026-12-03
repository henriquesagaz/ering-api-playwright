import { APIRequestContext, APIResponse } from '@playwright/test';
import { z } from 'zod';
import { createListResponseSchema, ListResponse } from '../schemas/apiResponse.schema';

export type QueryParamValue = string | number | boolean | undefined;

export interface TimedApiResult<T> {
  status: number;
  ok: boolean;
  durationMs: number;
  headers: Record<string, string>;
  rawBody: unknown;
  parsed?: T;
  parseError?: string;
}

export class BaseApiClient {
  constructor(
    protected readonly request: APIRequestContext,
    protected readonly baseUrl = process.env.API_BASE_URL || 'https://eldenring.fanapis.com/api'
  ) {}

  protected async getJson<TSchema extends z.ZodTypeAny>(
    path: string,
    params?: Record<string, QueryParamValue>,
    schema?: TSchema
  ): Promise<TimedApiResult<z.infer<TSchema>>> {
    const cleanParams: Record<string, string | number | boolean> = {};
    if (params) {
      for (const [key, value] of Object.entries(params)) {
        if (value !== undefined) {
          cleanParams[key] = value;
        }
      }
    }

    const url = `${this.baseUrl}${path.startsWith('/') ? path : `/${path}`}`;
    const start = performance.now();
    const response: APIResponse = await this.request.get(url, {
      params: Object.keys(cleanParams).length > 0 ? cleanParams : undefined,
      headers: {
        Accept: 'application/json',
      },
    });
    const durationMs = Math.round(performance.now() - start);

    let rawBody: unknown;
    try {
      rawBody = await response.json();
    } catch {
      rawBody = await response.text();
    }

    const result: TimedApiResult<z.infer<TSchema>> = {
      status: response.status(),
      ok: response.ok(),
      durationMs,
      headers: response.headers(),
      rawBody,
    };

    if (schema) {
      const check = schema.safeParse(rawBody);
      if (check.success) {
        result.parsed = check.data;
      } else {
        result.parseError = check.error.issues
          .map((issue) => `${issue.path.map(String).join('.') || '<root>'}: ${issue.message}`)
          .join(' | ');
      }
    }

    return result;
  }

  protected async getList<TItemSchema extends z.ZodTypeAny>(
    path: string,
    itemSchema: TItemSchema,
    params?: Record<string, QueryParamValue>
  ): Promise<TimedApiResult<ListResponse<z.infer<TItemSchema>>>> {
    const listSchema = createListResponseSchema(itemSchema);
    return this.getJson(path, params, listSchema);
  }
}