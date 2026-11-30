import express from 'express';
import productRoutes from './routes/product.routes.js';
import userRoutes from './routes/user.routes.js';
import { handleError, routeNotFound } from './controllers/http-errors.js';

export function createApp(nodeEnv) {
  const app = express();
  app.set('env', nodeEnv);
  app.disable('x-powered-by');
  app.use(express.json());
  app.use('/api/products', productRoutes);
  app.use('/api/users', userRoutes);
  app.use(routeNotFound);
  app.use(handleError);
  return app;
}
