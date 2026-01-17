import express from 'express';
import * as postController from '../controllers/postController.js';

const router = express.Router();

router.get('/schedules/:scheduleId/posts', postController.getPostsBySchedule);
router.put('/:id', postController.updatePost);
router.put('/:id/content', postController.editPostContent);
router.post('/:id/generate', postController.generateDraft);
router.post('/:id/refine', postController.refineDraft);

export default router;
