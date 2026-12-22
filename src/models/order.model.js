import { Schema, model } from 'mongoose';
import { ORDER_PRIORITY, ORDER_STATUS } from '../constants/index.js';

const orderSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    address: { type: String, required: true },
    status: { type: String, required: true, enum: Object.values(ORDER_STATUS) },
    priority: { type: String, required: true, enum: Object.values(ORDER_PRIORITY) },
  },
  { timestamps: true },
);

export const Order = model('Order', orderSchema);
