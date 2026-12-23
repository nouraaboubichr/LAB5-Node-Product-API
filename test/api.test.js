import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';

let child, base;
before(async () => {
  const server = createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  await new Promise(resolve => server.close(resolve));
  base = 'http://127.0.0.1:' + port;
  child = spawn(process.execPath, ['src/server.js'], { env: { ...process.env, PORT: String(port) }, stdio: ['ignore', 'pipe', 'pipe'] });
  await new Promise((resolve, reject) => {
    let output = '';
    const timer = setTimeout(() => reject(new Error('Démarrage impossible: ' + output)), 20000);
    child.stdout.on('data', chunk => {
      output += chunk;
      if (output.includes('Serveur démarré')) { clearTimeout(timer); resolve(); }
    });
    child.stderr.on('data', chunk => { output += chunk; });
    child.once('exit', code => { clearTimeout(timer); reject(new Error('Serveur arrêté: ' + code + ' ' + output)); });
  });
});
after(() => child?.kill());

async function request(method, path, body, status) {
  const response = await fetch(base + path, { method, ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }) });
  assert.equal(response.status, status);
  return status === 204 ? null : response.json();
}
test('CRUD complet et cas d’erreur', async () => {
  assert.equal((await request('GET', '/api/products', undefined, 200)).count, 3);
  assert.equal((await request('GET', '/api/products/2', undefined, 200)).data.name, 'Souris Sans Fil');
  const created = await request('POST', '/api/products', { name: 'Écran Samsung', price: 2500, stock: 20 }, 201);
  assert.equal(created.data.id, 4);
  const updated = await request('PUT', '/api/products/4', { name: 'Écran 27 pouces', price: 2400, stock: 15 }, 200);
  assert.equal(updated.data.price, 2400);
  const patched = await request('PATCH', '/api/products/4', { stock: 8 }, 200);
  assert.equal(patched.data.stock, 8);
  assert.equal(patched.data.price, 2400);
  await request('DELETE', '/api/products/4', undefined, 204);
  await request('GET', '/api/products/4', undefined, 404);
  await request('GET', '/api/products/1abc', undefined, 400);
  await request('GET', '/api/products/999', undefined, 404);
  const invalid = await request('POST', '/api/products', { name: '', price: -1 }, 400);
  assert.ok(invalid.errors.length >= 3);
  await request('PATCH', '/api/products/1', { stock: -1 }, 400);
  await request('GET', '/api/unknown', undefined, 404);
  const recreated = await request('POST', '/api/products', { name: 'Tapis', price: 10, stock: 5 }, 201);
  assert.equal(recreated.data.id, 5);
});
test('Documentation Swagger', async () => {
  const docs = await request('GET', '/api-docs.json', undefined, 200);
  assert.ok(docs.paths['/api/products'].get);
  assert.ok(docs.paths['/api/products'].post);
  assert.equal(docs.components.schemas.ProductInput.properties.price.type, 'number');
  assert.equal(docs.paths['/api/products/{id}'].get.parameters[0].schema.type, 'integer');
  for (const method of ['get', 'put', 'patch', 'delete']) {
    assert.ok(docs.paths['/api/products/{id}'][method]);
  }
  const ui = await fetch(base + '/api-docs/');
  assert.equal(ui.status, 200);
  assert.match(await ui.text(), /Swagger UI/);
});
