import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware.js';
import {
  getByKey,
  saveData,
  updateData,
  deleteData,
  list,
  listPagination,
  listSearch,
  listCustomized,
} from '../controllers/leaveCalendar.controller.js';

const router = Router();

router.use(authMiddleware);

router.get('/list/search',     listSearch);
router.get('/list/customized', listCustomized);
router.post('/list/pagination', listPagination);

router.get('/',     list);
router.get('/:id',  getByKey);
router.post('/',    saveData);
router.put('/:id',  updateData);
router.delete('/:id', deleteData);

export default router;
