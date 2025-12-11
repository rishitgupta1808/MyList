import { Router } from 'express';
import myListRoutes from './my-list.routes';
import { HealthController } from '../controllers/health.controller';

const router = Router();
const healthController = new HealthController();

router.use('/my-list', myListRoutes);
router.get('/health', (req, res) => healthController.check(req, res));

export default router;


