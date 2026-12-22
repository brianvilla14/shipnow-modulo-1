import assert from 'node:assert/strict';
import { once } from 'node:events';
import { after, before, test } from 'node:test';
import { MongoMemoryServer } from 'mongodb-memory-server-core';
import { createApp } from '../src/app.js';
import { ORDER_PRIORITY, ORDER_STATUS, USER_ROLE } from '../src/constants/index.js';
import { User } from '../src/models/user.model.js';
import { Order } from '../src/models/order.model.js';
import { Delivery } from '../src/models/delivery.model.js';
import { connectDatabase, disconnectDatabase } from '../src/repositories/database.js';

let mongo;

async function start(env, context) {
  const server = createApp(env).listen(0, '127.0.0.1');
  context.after(() => new Promise((resolve) => server.close(resolve)));
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}/api/mocks`;
  return async (path, method = 'GET', status = 200) => {
    const response = await fetch(base + path, { method });
    assert.equal(response.status, status);
    return response.json();
  };
}

before(async () => {
  mongo = await MongoMemoryServer.create();
  await connectDatabase(mongo.getUri());
});

after(async () => {
  await disconnectDatabase();
  await mongo?.stop();
});

async function counts() {
  return Promise.all([User, Order, Delivery].map((model) => model.countDocuments()));
}

function checkDelivery({ order, courier, status }) {
  assert.equal(order.user.role, USER_ROLE.USER);
  assert.ok(Object.values(ORDER_PRIORITY).includes(order.priority));
  assert.ok(Object.values(ORDER_STATUS).includes(status));
  assert.equal(status, order.status);
  if (status === ORDER_STATUS.PENDING) assert.equal(courier, null);
  else assert.equal(courier.role, USER_ROLE.COURIER);
}

test('las vistas previas incluyen relaciones y no escriben en MongoDB', async (t) => {
  const request = await start('test', t);
  const initial = await counts();
  const users = await request('/users?qty=2');
  assert.deepEqual(users.map((user) => user.rol), [USER_ROLE.USER, USER_ROLE.COURIER]);
  assert.ok(users.every((user) => user.nombre && user.email));
  const couriers = await request('/couriers');
  assert.equal(couriers.length, 10);
  assert.ok(couriers.every((user) => user.rol === USER_ROLE.COURIER));
  assert.equal((await request('/orders?qty=100')).length, 100);
  const deliveries = await request('/deliveries?qty=3');
  assert.equal(deliveries.length, 3);
  deliveries.forEach(checkDelivery);
  assert.deepEqual(await counts(), initial);
});

test('los parámetros inválidos no generan escrituras', async (t) => {
  const request = await start('test', t);
  const initial = await counts();
  for (const query of ['qty=', 'qty=-1', 'qty=0', 'qty=1.5', 'qty=101', 'qty=1&qty=2', 'scope=x']) {
    await request('/seed?' + query, 'POST', 400);
  }
  await request('/orders?qty=abc', 'GET', 400);
  assert.deepEqual(await counts(), initial);
});

test('la carga básica se puede repetir sin duplicar correos', async (t) => {
  const request = await start('test', t);
  const [users, orders, deliveries] = await counts();
  for (let i = 0; i < 2; i++) {
    assert.deepEqual(await request('/seed?qty=10', 'POST', 201), {
      insertados: 10, coleccion: 'usuarios',
    });
  }
  assert.deepEqual(await counts(), [users + 20, orders, deliveries]);
});

test('la carga completa guarda referencias resolubles y coherentes', async (t) => {
  const request = await start('test', t);
  const [users, orders, deliveries] = await counts();
  assert.deepEqual(await request('/seed?scope=all&qty=3', 'POST', 201), {
    insertados: { clientes: 3, repartidores: 2, pedidos: 3, entregas: 3 },
  });
  assert.deepEqual(await counts(), [users + 5, orders + 3, deliveries + 3]);
  const saved = await Delivery.find().populate('courier').populate({
    path: 'order', populate: { path: 'user' },
  });
  saved.forEach(checkDelivery);
});

test('producción no expone el router de mocks', async (t) => {
  const production = await start('production', t);
  await production('/users', 'GET', 404);
  await production('/seed', 'POST', 404);
});
