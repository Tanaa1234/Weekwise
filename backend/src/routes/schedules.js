import express from 'express';
import * as scheduleController from '../controllers/scheduleController.js';

const router = express.Router();

router.post('/', scheduleController.create);
router.get('/:id', scheduleController.getById);
router.put('/:id', scheduleController.update);
router.delete('/:id', scheduleController.remove);
router.put('/:id/finalize', scheduleController.finalizeSchedule);
router.post('/:id/next-week', scheduleController.generateNextWeek);

export default router;
