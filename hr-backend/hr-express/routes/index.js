import { Router } from 'express';
import leaveCalendarRoutes from './leaveCalendar.routes.js';

const router = Router();

router.use('/leave-calendar', leaveCalendarRoutes);

export default router;
