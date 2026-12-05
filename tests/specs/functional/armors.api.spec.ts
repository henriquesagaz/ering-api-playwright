import { test, expect } from '../../fixtures/api.fixtures';

test.describe('Testes Funcionais e Resiliência - /api/armors', () => {
  test('deve filtrar armaduras por nome de forma consistente', async ({ armorsApi }) => {
    const baseList = await armorsApi.getAll({ limit: 20, page: 0 });
    expect(baseList.status).toBe(200);
    const targetName = baseList.parsed?.data[0]?.name;
    expect(targetName).toBeTruthy();

    const term = targetName!.split(' ')[0];
    const filtered = await armorsApi.getAll({ name: term, limit: 20 });

    expect(filtered.status).toBe(200);
    expect(filtered.parseError).toBeUndefined();
    expect(filtered.parsed?.success).toBe(true);
    expect(filtered.parsed?.data.length).toBeGreaterThan(0);

    const matches = filtered.parsed?.data.some((armor) =>
      armor.name.toLowerCase().includes(term.toLowerCase())
    );
    expect(matches, `Nenhum resultado conteve "${term}"`).toBe(true);
  });

  test('deve encontrar a armadura pelo nome completo e retornar o item esperado', async ({
    armorsApi,
  }) => {
    const baseList = await armorsApi.getAll({ limit: 5, page: 0 });
    expect(baseList.status).toBe(200);
    const target = baseList.parsed?.data[0];
    expect(target).toBeDefined();

    const filtered = await armorsApi.getAll({ name: target!.name, limit: 20 });
    expect(filtered.status).toBe(200);
    expect(filtered.parseError).toBeUndefined();

    const found = filtered.parsed?.data.some((armor) => armor.id === target!.id);
    expect(found, `"${target!.name}" não foi retornada ao filtrar pelo nome completo`).toBe(true);
  });

  test('deve lidar com busca por nome inexistente sem erro interno de servidor', async ({
    armorsApi,
  }) => {
    const res = await armorsApi.getAll({ name: 'zzz-armadura-inexistente-999999', limit: 10 });
    expect(res.status).not.toBe(500);
    if (res.status === 200) {
      expect(res.parseError).toBeUndefined();
      expect(Array.isArray(res.parsed?.data)).toBe(true);
      expect(res.parsed?.data.length).toBe(0);
    }
  });

  test('deve respeitar o parâmetro limit quando houver itens suficientes', async ({
    armorsApi,
  }) => {
    const res = await armorsApi.getAll({ limit: 2, page: 0 });
    expect(res.status).toBe(200);
    expect(res.parseError).toBeUndefined();
    expect(res.parsed?.data.length).toBeLessThanOrEqual(2);
    expect(res.parsed?.count).toBe(res.parsed?.data.length);
  });

  test('deve lidar com paginação além do total sem erro interno de servidor', async ({
    armorsApi,
  }) => {
    const res = await armorsApi.getAll({ limit: 10, page: 9999 });
    expect(res.status).not.toBe(500);
    if (res.status === 200) {
      expect(res.parseError).toBeUndefined();
      expect(Array.isArray(res.parsed?.data)).toBe(true);
      expect(res.parsed?.data.length).toBe(0);
    }
  });

  test('deve lidar com ID inexistente retornando erro de cliente (4xx)', async ({ armorsApi }) => {
    const res = await armorsApi.getById('non-existent-armor-id-999999');
    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(res.status).toBeLessThan(500);
  });

  test('deve responder dentro de latência aceitável para API pública', async ({ armorsApi }) => {
    const res = await armorsApi.getAll({ limit: 10, page: 0 });
    expect(res.status).toBe(200);
    expect(res.durationMs).toBeLessThan(5000);
  });
});