import { USER_ROLE } from '../constants/index.js';
import * as users from '../repositories/user.repository.js';
import { ServiceError } from './service-error.js';

export function list() {
  return users.getAll();
}

export async function getById(id) {
  if (!/^[a-f\d]{24}$/i.test(id)) {
    throw new ServiceError('INVALID_INPUT', 'El ID de usuario debe tener 24 caracteres hexadecimales.');
  }

  const user = await users.getById(id);
  if (!user) {
    throw new ServiceError('NOT_FOUND', 'Usuario inexistente.');
  }

  return user;
}

export async function create({ name: inputName, email: inputEmail, role = USER_ROLE.USER } = {}) {
  const name = typeof inputName === 'string' ? inputName.trim() : '';
  if (!name || name.length > 120) {
    throw new ServiceError('INVALID_INPUT', 'El nombre debe tener entre 1 y 120 caracteres.');
  }

  const email = typeof inputEmail === 'string' ? inputEmail.trim().toLowerCase() : '';
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ServiceError('INVALID_INPUT', 'Ingresá una dirección de correo válida.');
  }
  if (role !== USER_ROLE.USER) {
    throw new ServiceError('INVALID_INPUT', `El alta de usuarios admite únicamente el rol ${USER_ROLE.USER}.`);
  }

  try {
    return await users.create({ name, email, role });
  } catch (error) {
    if (error instanceof users.DuplicateEmailError) {
      throw new ServiceError('CONFLICT', 'Ya existe un usuario con ese correo.');
    }
    throw error;
  }
}
