import { ServiceError } from '../services/service-error.js';

const statusByCode = Object.freeze({
  INVALID_INPUT: 400,
  NOT_FOUND: 404,
  CONFLICT: 409,
});

export function routeNotFound(_req, res) {
  res.status(404).json({ error: 'Ruta inexistente.' });
}

export function handleError(error, _req, res, next) {
  if (res.headersSent) {
    return next(error);
  }
  if (error instanceof ServiceError) {
    return res.status(statusByCode[error.code]).json({ error: error.message });
  }
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo debe contener JSON válido.' });
  }
  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ error: 'No se pudo procesar la solicitud.' });
  }

  console.error('Error al procesar la solicitud:', error.name);
  return res.status(500).json({ error: 'Error interno del servidor.' });
}
