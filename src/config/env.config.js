import dotenv from 'dotenv';

dotenv.config({ quiet: true });

const required = ['PORT', 'MONGODB_URI', 'NODE_ENV'];
const missing = required.filter((key) => !process.env[key]?.trim());

if (missing.length > 0) {
  throw new Error(`Configuración incompleta. Faltan variables obligatorias: ${missing.join(', ')}. Revisá el archivo .env.`);
}

const portValue = process.env.PORT.trim();
const port = Number(portValue);
if (!/^\d+$/.test(portValue) || port < 1 || port > 65535) {
  throw new Error('PORT debe ser un número entero entre 1 y 65535.');
}

const mongodbUri = process.env.MONGODB_URI.trim();
if (!/^mongodb(?:\+srv)?:\/\/[^/?#\s]+(?:[/?][^\s]*)?$/.test(mongodbUri)) {
  throw new Error('MONGODB_URI debe ser una URI válida con esquema mongodb:// o mongodb+srv://.');
}

const nodeEnv = process.env.NODE_ENV.trim();
if (!['development', 'test', 'production'].includes(nodeEnv)) {
  throw new Error('NODE_ENV debe ser development, test o production.');
}

export default Object.freeze({ port, mongodbUri, nodeEnv });
