import { test, expect } from '@playwright/test';
import { AmmoClient } from '../clients/ammo.client'; 

test('Validar contrato de Ammos', async ({ request }) => {
  const ammoClient = new AmmoClient(request);
  
  // Valida status, envelope, schema do item e devolve tipado.
  const body = await ammoClient.getAllAmmos();
  
  expect(body.data[0].name).toBeDefined();
});
