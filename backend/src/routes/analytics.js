import express from 'express';
import multer from 'multer';
import * as analyticsController from '../controllers/analyticsController.js';
import * as intelligentAnalyticsController from '../controllers/intelligentAnalyticsController.js';
import * as uploadedDataAnalytics from '../controllers/uploadedDataAnalytics.js';

const router = express.Router();

// Configure multer for file uploads (memory storage)
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Intelligent Analytics Workflow (must come before other routes)
router.post('/intelligent-workflow', intelligentAnalyticsController.intelligentAnalyticsWorkflow);
router.post('/compare-posts', upload.array('screenshots', 2), intelligentAnalyticsController.comparePostsWithScreenshots);

// Screenshot analysis (must come before /:postId)
router.post('/screenshot', upload.single('image'), analyticsController.analyzeScreenshot);

// Content analysis (must come before /:postId)
router.post('/content', analyticsController.analyzePostContent);

// Analyze uploaded data directly (must come before /:postId)
router.post('/analyze-uploaded', uploadedDataAnalytics.analyzeUploadedData);

// AI Analysis (must come before /:postId)
router.post('/analyze', analyticsController.analyzePerformance);
router.post('/compare', analyticsController.comparePlatforms);
router.post('/predict', analyticsController.predictPerformance);
router.post('/video', analyticsController.analyzeVideoMetrics);

// Analytics by date range (must come before /:postId)
router.get('/range', analyticsController.getAnalyticsByRange);

// Enhanced analytics with time-of-day, trends, heatmap (must come before /:postId)
router.get('/enhanced', analyticsController.getEnhancedAnalytics);

// Content gaps analysis (must come before /:postId)
router.post('/content-gaps', async (req, res, next) => {
    try {
        const { topics } = req.body;
        const { identifyContentGaps } = await import('../services/analyticsService.js');
        const gaps = await identifyContentGaps(topics || []);
        res.json(gaps);
    } catch (error) {
        next(error);
    }
});

// Performance extremes analysis (must come before /:postId)
router.post('/performance-extremes', async (req, res, next) => {
    try {
        const { bestPost, worstPost } = req.body;
        const { analyzePerformanceExtremes } = await import('../services/analyticsService.js');
        const analysis = await analyzePerformanceExtremes(bestPost, worstPost);
        res.json(analysis);
    } catch (error) {
        next(error);
    }
});

// Reports (must come before /:postId)
router.get('/reports', analyticsController.getReports);
router.get('/reports/:id', analyticsController.getReport);

// Analytics for specific posts (parameterized route must come last)
router.post('/:postId', analyticsController.upsertPostAnalytics);
router.get('/:postId', analyticsController.getPostAnalytics);

export default router;
