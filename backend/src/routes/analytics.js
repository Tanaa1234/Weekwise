import express from 'express';
import * as analyticsController from '../controllers/analyticsController.js';

const router = express.Router();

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
