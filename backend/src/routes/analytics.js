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

// Analytics by date range (must come before /:postId)
router.get('/range', analyticsController.getAnalyticsByRange);

// Enhanced analytics with time-of-day, trends, heatmap (must come before /:postId)
router.get('/enhanced', analyticsController.getEnhancedAnalytics);

// Reports (must come before /:postId)
router.get('/reports', analyticsController.getReports);
router.get('/reports/:id', analyticsController.getReport);

// Analytics for specific posts (parameterized route must come last)
router.post('/:postId', analyticsController.upsertPostAnalytics);
router.get('/:postId', analyticsController.getPostAnalytics);

export default router;
