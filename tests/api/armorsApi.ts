import { APIRequestContext } from '@playwright/test';
import { BaseApiClient, TimedApiResult } from './baseApiClient';
import {
  armorItemSchema,
  ArmorListResponse,
  armorSingleResponseSchema,
  ArmorSingleResponse,
} from '../schemas/armor.schema';

export interface ArmorsQueryParams {
  limit?: number;
  page?: number;
  name?: string;
}

export class ArmorsApi extends BaseApiClient {
  private readonly resourcePath = '/armors';

  constructor(request: APIRequestContext) {
    super(request);
  }

  async getAll(params?: ArmorsQueryParams): Promise<TimedApiResult<ArmorListResponse>> {
    return this.getList(this.resourcePath, armorItemSchema, {
      limit: params?.limit,
      page: params?.page,
      name: params?.name,
    });
  }

  async list(params?: ArmorsQueryParams): Promise<TimedApiResult<ArmorListResponse>> {
    return this.getAll(params);
  }

  async getById(id: string): Promise<TimedApiResult<ArmorSingleResponse>> {
    return this.getJson(
      `${this.resourcePath}/${encodeURIComponent(id)}`,
      undefined,
      armorSingleResponseSchema
    );
  }
}