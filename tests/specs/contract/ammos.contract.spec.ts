import { test, expect } from '../../fixtures/api.fixtures';

test.describe('Contrato da API Pública - /api/ammos', () => {
  test('deve respeitar o envelope comum, tipos e invariantes de lista', async ({ ammosApi }) => {
    const page0 = await ammosApi.getAll({ limit: 10, page: 0 });
    expect(page0.status, 'Status HTTP esperado').toBe(200);
    expect(page0.headers['content-type']).toContain('application/json');
    expect(page0.parseError, `Falha de contrato Zod: ${page0.parseError}`).toBeUndefined();
    expect(page0.parsed?.success).toBe(true);
    expect(page0.parsed?.data.length).toBeGreaterThan(0);

    const total = page0.parsed?.total;
    if (total !== undefined && total > 10) {
      const page1 = await ammosApi.getAll({ limit: 10, page: 1 });
      expect(page1.status).toBe(200);
      expect(
        page1.parseError,
        `Falha de contrato Zod na página 1: ${page1.parseError}`
      ).toBeUndefined();
      expect(page1.parsed?.success).toBe(true);
    }
  });

  test('deve validar o contrato de item individual (/api/ammos/:id) e consistência com a listagem', async ({
    ammosApi,
  }) => {
    const listRes = await ammosApi.getAll({ limit: 5, page: 0 });
    expect(listRes.status).toBe(200);
    expect(listRes.parseError).toBeUndefined();

    const sample = listRes.parsed?.data[0];
    expect(sample).toBeDefined();

    const singleRes = await ammosApi.getById(sample!.id);
    expect(singleRes.status).toBe(200);
    expect(
      singleRes.parseError,
      `Falha de contrato em /ammos/:id: ${singleRes.parseError}`
    ).toBeUndefined();
    expect(singleRes.parsed?.success).toBe(true);
    expect(singleRes.parsed?.data.id).toBe(sample!.id);
    expect(singleRes.parsed?.data.name).toBe(sample!.name);
  });
});