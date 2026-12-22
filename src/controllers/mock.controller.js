import * as mocks from '../services/mock.service.js';

function publicUser({ name, email, role }) {
  return { nombre: name, email, rol: role };
}

export function users(req, res) {
  res.json(mocks.users(req.query.qty).map(publicUser));
}

export function couriers(req, res) {
  res.json(mocks.couriers(req.query.qty).map(publicUser));
}

export function orders(req, res) {
  res.json(mocks.orders(req.query.qty));
}

export function deliveries(req, res) {
  res.json(mocks.deliveries(req.query.qty));
}

export async function seed(req, res) {
  res.status(201).json(await mocks.seed(req.query));
}
