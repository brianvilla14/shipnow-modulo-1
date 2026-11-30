import { Router } from 'express';
import * as products from '../controllers/product.controller.js';

const router = Router();

router.get('/', products.list);
router.post('/', products.create);
router.get('/:id', products.getById);

export default router;
