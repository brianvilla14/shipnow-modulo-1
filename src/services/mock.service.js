import { Types } from 'mongoose';
import { ORDER_PRIORITY, ORDER_STATUS, USER_ROLE } from '../constants/index.js';
import { insertBatch } from '../repositories/mock.repository.js';
import { ServiceError } from './service-error.js';

const names = ['Ana', 'Luis', 'Julia', 'Diego', 'Mora', 'Nicolás'];
const surnames = ['Pérez', 'Gómez', 'Torres', 'Díaz', 'Silva', 'López'];
const streets = ['Av. Córdoba', 'San Martín', 'Belgrano', 'Lavalle'];
const statuses = [ORDER_STATUS.IN_TRANSIT, ORDER_STATUS.PENDING, ORDER_STATUS.DELIVERED];
const priorities = Object.values(ORDER_PRIORITY);

function quantity(qty = '10') {
  if (typeof qty !== 'string' || !/^[1-9]\d{0,2}$/.test(qty) || Number(qty) > 100) {
    throw new ServiceError('INVALID_INPUT', 'qty debe ser un entero entre 1 y 100.');
  }
  return Number(qty);
}

function pick(values) {
  return values[Math.floor(Math.random() * values.length)];
}

function makeUser(role) {
  const _id = new Types.ObjectId();
  return {
    _id,
    name: `${pick(names)} ${pick(surnames)}`,
    email: `mock.${_id}@example.com`,
    role,
  };
}

export function users(qty) {
  return Array.from({ length: quantity(qty) }, (_, i) =>
    makeUser(i % 2 === 0 ? USER_ROLE.USER : USER_ROLE.COURIER));
}

export function couriers(qty) {
  return Array.from({ length: quantity(qty) }, () => makeUser(USER_ROLE.COURIER));
}

export function orders(qty) {
  return Array.from({ length: quantity(qty) }, (_, i) => ({
    _id: new Types.ObjectId(),
    user: makeUser(USER_ROLE.USER),
    address: `${pick(streets)} ${Math.floor(Math.random() * 4000) + 1}`,
    status: statuses[i % statuses.length],
    priority: pick(priorities),
  }));
}

export function deliveries(qty) {
  return orders(qty).map((order) => ({
    _id: new Types.ObjectId(),
    order,
    status: order.status,
    courier: order.status === ORDER_STATUS.PENDING ? null : makeUser(USER_ROLE.COURIER),
  }));
}

export async function seed({ qty, scope = 'users' }) {
  if (scope === 'users') {
    const batch = users(qty);
    await insertBatch({ users: batch });
    return { insertados: batch.length, coleccion: 'usuarios' };
  }
  if (scope !== 'all') {
    throw new ServiceError('INVALID_INPUT', 'scope debe ser users o all.');
  }

  const batch = deliveries(qty);
  const customers = batch.map(({ order }) => order.user);
  const drivers = batch.map(({ courier }) => courier).filter(Boolean);
  await insertBatch({
    users: [...customers, ...drivers],
    orders: batch.map(({ order }) => ({ ...order, user: order.user._id })),
    deliveries: batch.map(({ order, courier, ...data }) => ({
      ...data, order: order._id, courier: courier?._id ?? null,
    })),
  });

  return {
    insertados: {
      clientes: customers.length,
      repartidores: drivers.length,
      pedidos: batch.length,
      entregas: batch.length,
    },
  };
}
