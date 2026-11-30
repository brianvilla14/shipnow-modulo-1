import { Product } from '../models/product.model.js';

const projection = '_id name price stock status createdAt updatedAt';

export function getAll({ status } = {}) {
  const filter = status ? { status } : {};
  return Product.find(filter).select(projection).sort({ createdAt: -1, _id: -1 }).lean().exec();
}

export function getById(id) {
  return Product.findById(id).select(projection).lean().exec();
}

export async function create(data) {
  const product = await Product.create(data);
  return product.toObject({ versionKey: false });
}
