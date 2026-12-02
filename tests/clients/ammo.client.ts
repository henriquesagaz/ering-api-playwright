import { BaseApiClient } from './base.client';
import { AmmoSchema } from '../schemas/ammo.schema';

export class AmmoClient extends BaseApiClient {
  private readonly endpoint = '/api/ammos';

  async getAllAmmos() {
    // Repassa a responsabilidade de validação para a classe pai
    return this.getAndValidateList(this.endpoint, AmmoSchema);
  }

  async getLimitedAmmos(quantity: number) {
    let filterEndpoint = `${this.endpoint}?limit=${quantity}`;
    return this.getAndValidateList(filterEndpoint, AmmoSchema);
  }
}
