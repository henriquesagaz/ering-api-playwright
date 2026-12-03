import { test as base } from '@playwright/test';
import { AmmosApi } from '../api/ammosApi';

type ApiFixtures = {
  ammosApi: AmmosApi;
};

export const test = base.extend<ApiFixtures>({
  ammosApi: async ({ request }, use) => {
    const client = new AmmosApi(request);
    await use(client);
  },
});

export { expect } from '@playwright/test';