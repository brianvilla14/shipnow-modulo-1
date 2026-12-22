import { Router } from 'express';
import * as mocks from '../controllers/mock.controller.js';

const router = Router();

router.get('/users', mocks.users);
router.get('/couriers', mocks.couriers);
router.get('/orders', mocks.orders);
router.get('/deliveries', mocks.deliveries);
router.post('/seed', mocks.seed);

export default router;
