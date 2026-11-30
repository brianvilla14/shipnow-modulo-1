import { Router } from 'express';
import * as users from '../controllers/user.controller.js';

const router = Router();

router.get('/', users.list);
router.post('/', users.create);
router.get('/:id', users.getById);

export default router;
