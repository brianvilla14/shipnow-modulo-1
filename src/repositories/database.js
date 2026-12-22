import mongoose from 'mongoose';
import { Order } from '../models/order.model.js';
import { Delivery } from '../models/delivery.model.js';
import { Product } from '../models/product.model.js';
import { User } from '../models/user.model.js';

export async function connectDatabase(uri) {
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    await Promise.all([Product.init(), User.init(), Order.init(), Delivery.init()]);
  } catch {
    await mongoose.disconnect();
    throw new Error('No se pudo inicializar MongoDB. Revisá MONGODB_URI y la disponibilidad de la base de datos.');
  }
}

export function disconnectDatabase() {
  return mongoose.disconnect();
}
