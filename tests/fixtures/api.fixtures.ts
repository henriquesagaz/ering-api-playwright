import { test as base } from '@playwright/test';
import { AmmosApi } from '../api/ammosApi';
import { ArmorsApi } from '../api/armorsApi';

type ApiFixtures = {
  ammosApi: AmmosApi;
  armorsApi: ArmorsApi;
};

export const test = base.extend<ApiFixtures>({
  ammosApi: async ({ request }, use) => {
    const client = new AmmosApi(request);
    await use(client);
  },
  armorsApi: async ({ request }, use) => {
    const client = new ArmorsApi(request);
    await use(client);
  },
});

export { expect } from '@playwright/test';