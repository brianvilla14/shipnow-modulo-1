import { User } from '../models/user.model.js';

const projection = '_id name email role createdAt updatedAt';

export class DuplicateEmailError extends Error {}

export function getAll() {
  return User.find().select(projection).sort({ createdAt: -1, _id: -1 }).lean().exec();
}

export function getById(id) {
  return User.findById(id).select(projection).lean().exec();
}

export async function create(data) {
  try {
    const user = await User.create(data);
    return user.toObject({ versionKey: false });
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.email) {
      throw new DuplicateEmailError();
    }
    throw error;
  }
}
