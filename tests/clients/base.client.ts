import { APIRequestContext, expect } from '@playwright/test';
import { z } from 'zod/v3';
import { BaseSchema } from '../schemas/base.schema';

export class BaseApiClient {
  constructor(protected request: APIRequestContext) {}
  // Método genérico que valida HTTP status, Envelope e Schema do Recurso.
  protected async getAndValidateList<T extends z.ZodTypeAny>(
    endpoint: string,
    itemSchema: T
  ) {
    const response = await this.request.get(endpoint);
    expect(response.ok()).toBeTruthy();

    const body = await response.json();
    
    const fullSchema = BaseSchema(itemSchema);
    const parsed = fullSchema.safeParse(body);

    // Exibir erros do Zod no log do Playwright.
    if (!parsed.success) {
      console.error(`Erro de contrato em ${endpoint}:`, parsed.error.format());
    }
    expect(parsed.success).toBe(true);

    return parsed.data;
  }
}
