import { test, expect } from '../../fixtures/api.fixtures';

test.describe('Contrato da API Pública - /api/armors', () => {
  test('deve respeitar o envelope comum, tipos e invariantes de lista', async ({ armorsApi }) => {
    const page0 = await armorsApi.getAll({ limit: 10, page: 0 });
    expect(page0.status, 'Status HTTP esperado').toBe(200);
    expect(page0.headers['content-type']).toContain('application/json');
    expect(page0.parseError, `Falha de contrato Zod: ${page0.parseError}`).toBeUndefined();
    expect(page0.parsed?.success).toBe(true);
    expect(page0.parsed?.data.length).toBeGreaterThan(0);

    const total = page0.parsed?.total;
    if (total !== undefined && total > 10) {
      const page1 = await armorsApi.getAll({ limit: 10, page: 1 });
      expect(page1.status).toBe(200);
      expect(
        page1.parseError,
        `Falha de contrato Zod na página 1: ${page1.parseError}`
      ).toBeUndefined();
      expect(page1.parsed?.success).toBe(true);

      const idsPage0 = new Set(page0.parsed?.data.map((armor) => armor.id));
      const overlap = page1.parsed?.data.filter((armor) => idsPage0.has(armor.id)) ?? [];
      expect(overlap, 'Páginas 0 e 1 não devem repetir itens').toHaveLength(0);
    }
  });

  test('deve manter ids únicos dentro de uma mesma página', async ({ armorsApi }) => {
    const res = await armorsApi.getAll({ limit: 20, page: 0 });
    expect(res.status).toBe(200);
    expect(res.parseError).toBeUndefined();

    const ids = res.parsed?.data.map((armor) => armor.id) ?? [];
    expect(new Set(ids).size).toBe(ids.length);
  });

  test('deve respeitar os tipos específicos de armadura (category, weight, dmgNegation, resistance)', async ({
    armorsApi,
  }) => {
    const res = await armorsApi.getAll({ limit: 20, page: 0 });
    expect(res.status).toBe(200);
    expect(res.parseError).toBeUndefined();

    for (const armor of res.parsed?.data ?? []) {
      if (typeof armor.category === 'string') {
        expect(armor.category.length, `category vazia em "${armor.name}"`).toBeGreaterThan(0);
      }

      if (armor.weight !== undefined && armor.weight !== null) {
        const weight = Number(armor.weight);
        expect(Number.isFinite(weight), `weight inválido em "${armor.name}"`).toBe(true);
        expect(weight, `weight negativo em "${armor.name}"`).toBeGreaterThanOrEqual(0);
      }

      for (const field of [armor.dmgNegation, armor.resistance]) {
        if (Array.isArray(field)) {
          for (const entry of field) {
            expect(entry.name.length).toBeGreaterThan(0);
            if (entry.amount !== undefined && entry.amount !== null) {
              expect(
                Number.isFinite(Number(entry.amount)),
                `amount inválido em "${armor.name}" (${entry.name})`
              ).toBe(true);
            }
          }
        }
      }
    }
  });

  test('deve validar o contrato de item individual (/api/armors/:id) e consistência com a listagem', async ({
    armorsApi,
  }) => {
    const listRes = await armorsApi.getAll({ limit: 5, page: 0 });
    expect(listRes.status).toBe(200);
    expect(listRes.parseError).toBeUndefined();

    const sample = listRes.parsed?.data[0];
    expect(sample).toBeDefined();

    const singleRes = await armorsApi.getById(sample!.id);
    expect(singleRes.status).toBe(200);
    expect(
      singleRes.parseError,
      `Falha de contrato em /armors/:id: ${singleRes.parseError}`
    ).toBeUndefined();
    expect(singleRes.parsed?.success).toBe(true);
    expect(singleRes.parsed?.data.id).toBe(sample!.id);
    expect(singleRes.parsed?.data.name).toBe(sample!.name);
    expect(singleRes.parsed?.data.category).toBe(sample!.category);
  });
});