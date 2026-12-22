import { Schema, model } from 'mongoose';
import { ORDER_STATUS } from '../constants/index.js';

const deliverySchema = new Schema(
  {
    order: { type: Schema.Types.ObjectId, ref: 'Order', required: true, unique: true },
    status: { type: String, required: true, enum: Object.values(ORDER_STATUS) },
    courier: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      required() { return this.status !== ORDER_STATUS.PENDING; },
    },
  },
  { timestamps: true },
);

export const Delivery = model('Delivery', deliverySchema);
