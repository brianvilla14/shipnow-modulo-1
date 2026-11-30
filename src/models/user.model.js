import { Schema, model } from 'mongoose';
import { USER_ROLE } from '../constants/index.js';

const userSchema = new Schema(
  {
    name: { type: String, required: true, maxlength: 120 },
    email: { type: String, required: true, unique: true, maxlength: 254 },
    role: { type: String, required: true, enum: Object.values(USER_ROLE) },
  },
  { timestamps: true },
);

export const User = model('User', userSchema);
