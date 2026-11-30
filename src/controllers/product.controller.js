import * as products from '../services/product.service.js';

export async function list(req, res) {
  res.status(200).json(await products.list(req.query.status));
}

export async function getById(req, res) {
  res.status(200).json(await products.getById(req.params.id));
}

export async function create(req, res) {
  const product = await products.create(req.body);
  res.location(`${req.baseUrl}/${product._id}`).status(201).json(product);
}
