import { test, expect } from '../../fixtures/api.fixtures';

test.describe('Testes Funcionais e Resiliência - /api/ammos', () => {
  test('deve filtrar munições por nome de forma consistente', async ({ ammosApi }) => {
    const baseList = await ammosApi.getAll({ limit: 20, page: 0 });
    expect(baseList.status).toBe(200);
    const targetName = baseList.parsed?.data[0]?.name;
    expect(targetName).toBeTruthy();

    const term = targetName!.split(' ')[0];
    const filtered = await ammosApi.getAll({ name: term, limit: 20 });

    expect(filtered.status).toBe(200);
    expect(filtered.parseError).toBeUndefined();
    expect(filtered.parsed?.success).toBe(true);
    expect(filtered.parsed?.data.length).toBeGreaterThan(0);

    const matches = filtered.parsed?.data.some((ammo) =>
      ammo.name.toLowerCase().includes(term.toLowerCase())
    );
    expect(matches, `Nenhum resultado conteve "${term}"`).toBe(true);
  });

  test('deve respeitar o parâmetro limit quando houver itens suficientes', async ({ ammosApi }) => {
    const res = await ammosApi.getAll({ limit: 2, page: 0 });
    expect(res.status).toBe(200);
    expect(res.parseError).toBeUndefined();
    expect(res.parsed?.data.length).toBeLessThanOrEqual(2);
    expect(res.parsed?.count).toBe(res.parsed?.data.length);
  });

  test('deve lidar com paginação além do total sem erro interno de servidor', async ({
    ammosApi,
  }) => {
    const res = await ammosApi.getAll({ limit: 10, page: 9999 });
    expect(res.status).not.toBe(500);
    if (res.status === 200) {
      expect(res.parseError).toBeUndefined();
      expect(Array.isArray(res.parsed?.data)).toBe(true);
      expect(res.parsed?.data.length).toBe(0);
    }
  });

  test('deve lidar com ID inexistente retornando erro de cliente (4xx)', async ({ ammosApi }) => {
    const res = await ammosApi.getById('non-existent-ammo-id-999999');
    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(res.status).toBeLessThan(500);
  });

  test('deve responder dentro de latência aceitável para API pública', async ({ ammosApi }) => {
    const res = await ammosApi.getAll({ limit: 10, page: 0 });
    expect(res.status).toBe(200);
    expect(res.durationMs).toBeLessThan(5000);
  });
});