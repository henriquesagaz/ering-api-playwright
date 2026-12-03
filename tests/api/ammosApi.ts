import { APIRequestContext } from '@playwright/test';
import { BaseApiClient, TimedApiResult } from './baseApiClient';
import {
  ammoItemSchema,
  AmmoListResponse,
  ammoSingleResponseSchema,
  AmmoSingleResponse,
} from '../schemas/ammo.schema';

export interface AmmosQueryParams {
  limit?: number;
  page?: number;
  name?: string;
}

export class AmmosApi extends BaseApiClient {
  private readonly resourcePath = '/ammos';

  constructor(request: APIRequestContext) {
    super(request);
  }

  async getAll(params?: AmmosQueryParams): Promise<TimedApiResult<AmmoListResponse>> {
    return this.getList(this.resourcePath, ammoItemSchema, {
      limit: params?.limit,
      page: params?.page,
      name: params?.name,
    });
  }

  async list(params?: AmmosQueryParams): Promise<TimedApiResult<AmmoListResponse>> {
    return this.getAll(params);
  }

  async getById(id: string): Promise<TimedApiResult<AmmoSingleResponse>> {
    return this.getJson(
      `${this.resourcePath}/${encodeURIComponent(id)}`,
      undefined,
      ammoSingleResponseSchema
    );
  }
}