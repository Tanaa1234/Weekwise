import * as analyticsService from '../services/analyticsService.js';

/**
 * POST /api/analytics/:postId
 * Add or update analytics for a post
 */
export async function upsertPostAnalytics(req, res, next) {
    try {
        const { postId } = req.params;
        const metricsData = req.body;

        const analytics = await analyticsService.upsertAnalytics(postId, metricsData);
        res.json(analytics);
    } catch (error) {
        next(error);
    }
}

/**
 * GET /api/analytics/:postId
 * Get analytics for a specific post
 */
export async function getPostAnalytics(req, res, next) {
    try {
        const { postId } = req.params;
        const analytics = await analyticsService.getPostAnalytics(postId);

        if (!analytics) {
            return res.status(404).json({ error: 'Analytics not found' });
        }

        res.json(analytics);
    } catch (error) {
        next(error);
    }
}

/**
 * GET /api/analytics/range?startDate=...&endDate=...
 * Get all analytics within a date range
 */
export async function getAnalyticsByRange(req, res, next) {
    try {
        const { startDate, endDate } = req.query;

        if (!startDate || !endDate) {
            return res.status(400).json({ error: 'startDate and endDate are required' });
        }

        const analytics = await analyticsService.getAnalyticsByDateRange(startDate, endDate);
        res.json(analytics);
    } catch (error) {
        next(error);
    }
}

/**
 * POST /api/analytics/analyze
 * Analyze performance and generate AI insights
 */
export async function analyzePerformance(req, res, next) {
    try {
        const { startDate, endDate } = req.body;

        if (!startDate || !endDate) {
            return res.status(400).json({ error: 'startDate and endDate are required' });
        }

        const report = await analyticsService.analyzePerformance(startDate, endDate);
        res.json(report);
    } catch (error) {
        next(error);
    }
}

/**
 * GET /api/analytics/reports
 * Get all analytics reports
 */
export async function getReports(req, res, next) {
    try {
        const reports = await analyticsService.getAnalyticsReports();
        res.json(reports);
    } catch (error) {
        next(error);
    }
}

/**
 * GET /api/analytics/reports/:id
 * Get a specific analytics report
 */
export async function getReport(req, res, next) {
    try {
        const { id } = req.params;
        const report = await analyticsService.getAnalyticsReport(id);

        if (!report) {
            return res.status(404).json({ error: 'Report not found' });
        }

        res.json(report);
    } catch (error) {
        next(error);
    }
}

/**
 * GET /api/analytics/enhanced?startDate=...&endDate=...
 * Get enhanced analytics with time-of-day, trends, heatmap, etc.
 */
export async function getEnhancedAnalytics(req, res, next) {
    try {
        const { startDate, endDate } = req.query;

        if (!startDate || !endDate) {
            return res.status(400).json({ error: 'startDate and endDate are required' });
        }

        const enhancedData = await analyticsService.getEnhancedAnalytics(startDate, endDate);
        res.json(enhancedData);
    } catch (error) {
        next(error);
    }
}

