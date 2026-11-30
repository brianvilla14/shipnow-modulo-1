import { PRODUCT_STATUS } from '../constants/index.js';
import * as products from '../repositories/product.repository.js';
import { ServiceError } from './service-error.js';

export function list(status = PRODUCT_STATUS.AVAILABLE) {
  if (!Object.values(PRODUCT_STATUS).includes(status)) {
    throw new ServiceError('INVALID_INPUT', `El estado debe ser ${PRODUCT_STATUS.AVAILABLE} u ${PRODUCT_STATUS.OUT_OF_STOCK}.`);
  }

  return products.getAll({ status });
}

export async function getById(id) {
  if (!/^[a-f\d]{24}$/i.test(id)) {
    throw new ServiceError('INVALID_INPUT', 'El ID de producto debe tener 24 caracteres hexadecimales.');
  }

  const product = await products.getById(id);
  if (!product) {
    throw new ServiceError('NOT_FOUND', 'Producto inexistente.');
  }

  return product;
}

export function create({ name: inputName, price, stock } = {}) {
  const name = typeof inputName === 'string' ? inputName.trim() : '';
  if (!name || name.length > 120) {
    throw new ServiceError('INVALID_INPUT', 'El nombre debe tener entre 1 y 120 caracteres.');
  }
  if (!Number.isFinite(price) || price < 0) {
    throw new ServiceError('INVALID_INPUT', 'El precio debe ser un número mayor o igual a cero.');
  }
  if (!Number.isSafeInteger(stock) || stock < 0) {
    throw new ServiceError('INVALID_INPUT', 'El stock debe ser un entero mayor o igual a cero.');
  }

  const status = stock > 0 ? PRODUCT_STATUS.AVAILABLE : PRODUCT_STATUS.OUT_OF_STOCK;
  return products.create({ name, price, stock, status });
}
