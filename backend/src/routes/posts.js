import express from 'express';
import * as postController from '../controllers/postController.js';
import { imageGenerationService } from '../services/imageGenerationService.js';

const router = express.Router();

router.get('/schedules/:scheduleId/posts', postController.getPostsBySchedule);
router.put('/:id', postController.updatePost);
router.put('/:id/content', postController.editPostContent);
router.post('/:id/generate', postController.generateDraft);
router.post('/:id/refine', postController.refineDraft);
router.post('/:id/repurpose', postController.repurposePost);
router.post('/:id/graphic', postController.generateGraphic);
router.get('/:id/platform-analysis', postController.comparePlatformPerformance);

// Generate targeted post (e.g., from content gaps)
router.post('/generate-targeted', postController.generateTargetedPostFromGap);

// Generate real image with WIZ + Gemini
router.post('/:id/generate-image', async (req, res) => {
    try {
        const { graphicConcept, format, brandSettings } = req.body;
        
        const imageUrl = await imageGenerationService.generateImageFromConcept(
            graphicConcept,
            format,
            brandSettings
        );

        res.json({ 
            success: !!imageUrl,
            imageUrl,
            message: imageUrl ? 'Image generated successfully' : 'Using canvas-based graphic (Imagen API not configured)'
        });
    } catch (error) {
        console.error('Error generating image:', error);
        res.status(500).json({ error: error.message });
    }
});

export default router;
