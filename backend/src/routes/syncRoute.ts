import express from 'express';

import { syncInventory, syncSales } from '../controllers/syncController';
import { authenticate, authorize } from '../middlewares/auth';

const router = express.Router();

router.use(authenticate, authorize(['ADMIN', 'STORE_MANAGER']));

router.post('/inventory', syncInventory);
router.post('/sales', syncSales);

export default router;
