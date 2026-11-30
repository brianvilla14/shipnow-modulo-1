import { once } from 'node:events';
import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './repositories/database.js';

async function start() {
  const { default: config } = await import('./config/index.js');
  await connectDatabase(config.mongodbUri);

  const server = createApp(config.nodeEnv).listen(config.port);
  try {
    await once(server, 'listening');
  } catch (error) {
    await disconnectDatabase();
    if (error.code === 'EADDRINUSE') {
      throw new Error(`PORT ${config.port} ya está en uso.`);
    }
    throw error;
  }
  console.log(`ShipNow escuchando en http://localhost:${config.port}`);
}

start().catch((error) => {
  console.error(`No se pudo iniciar ShipNow. ${error.message}`);
  process.exitCode = 1;
});
