import { User } from '../models/user.model.js';
import { Order } from '../models/order.model.js';
import { Delivery } from '../models/delivery.model.js';

export async function insertBatch({ users, orders = [], deliveries = [] }) {
  // Validar el lote completo antes de la primera escritura en MongoDB local.
  await Promise.all([
    ...users.map((data) => new User(data).validate()),
    ...orders.map((data) => new Order(data).validate()),
    ...deliveries.map((data) => new Delivery(data).validate()),
  ]);

  await User.insertMany(users);
  if (orders.length) await Order.insertMany(orders);
  if (deliveries.length) await Delivery.insertMany(deliveries);
}
