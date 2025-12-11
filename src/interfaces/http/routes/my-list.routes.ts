import { Router } from 'express';
import { MyListController } from '../controllers/my-list.controller';
import { validateBody, validateQuery } from '../middleware/validate.middleware';
import { authMiddleware } from '../middleware/auth.middleware';
import { addToListSchema } from '@application/my-list/dto/add-to-list.dto';
import { paginationSchema } from '@application/my-list/dto/paginated-list.dto';

const router = Router();
const controller = new MyListController();

router.post(
  '/items',
  authMiddleware,
  validateBody(addToListSchema),
  (req, res, next) => controller.addToList(req, res, next)
);

router.delete(
  '/items/:contentId',
  authMiddleware,
  (req, res, next) => controller.removeFromList(req, res, next)
);

router.get(
  '/items',
  authMiddleware,
  validateQuery(paginationSchema),
  (req, res, next) => controller.getMyList(req, res, next)
);

export default router;


