import * as analyticsService from '../services/analyticsService.js';
import { analyzeLinkedInScreenshot } from '../services/visionService.js';
import { analyzeContent as analyzeContentNLP, analyzeVideoMetrics as analyzeVideoMetricsNLP } from '../services/nlpService.js';
import { analyzeContent as analyzeContentQuality } from '../services/contentAnalyzer.js';
import { callAI } from '../services/aiProvider.js';


/**
 * POST /api/analytics/video
 * Analyze video metrics using Gemini
 */
export async function analyzeVideoMetrics(req, res, next) {
    try {
        const { metrics } = req.body;
        if (!metrics) return res.status(400).json({ error: 'Metrics are required' });

        const suggestions = await analyzeVideoMetricsNLP(metrics);
        res.json({ suggestions });
    } catch (error) {
        next(error);
    }
}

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

        // 1. Get raw analytics from service
        const report = await analyticsService.analyzePerformance(startDate, endDate);

        // 2. Extract top performing topics from insights
        const topTopics = report.insights?.typePerformance
            ?.slice(0, 3)
            .map(t => t.type)
            .join(', ') || 'N/A';

        // 3. Generate Gemini Deep Dive Analysis
        const prompt = `Analyze this LinkedIn performance data and provide a strategic deep dive.
        
        Data Summary:
        - Period: ${startDate} to ${endDate}
        - Total Posts: ${report.totalPosts}
        - Total Impressions: ${report.totalImpressions}
        - Average Engagement Rate: ${report.avgEngagement?.toFixed(2)}%
        - Top Performing Topics: ${topTopics}
        - Existing Insights: ${report.insights?.summary || 'N/A'}
        
        Provide a JSON response with the following structure:
        {
            "summary": "1-2 sentence executive summary of performance",
            "strengths": ["Key strength 1", "Key strength 2"],
            "weaknesses": ["Area for improvement 1", "Area for improvement 2"],
            "strategic_recommendations": [
                {
                    "title": "Actionable Strategy 1",
                    "description": "Detailed explanation of what to do"
                },
                {
                    "title": "Actionable Strategy 2",
                    "description": "Detailed explanation of what to do"
                }
            ]
        }`;

        try {
            const rawAiResponse = await callAI(prompt);
            // clean potential markdown
            const cleaned = rawAiResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
            const aiAnalysis = JSON.parse(cleaned);

            // Merge AI insights into the report
            report.aiAnalysis = aiAnalysis;
        } catch (aiError) {
            console.error("Gemini Analysis Failed:", aiError);
            // Fallback if AI fails
            report.aiAnalysis = {
                summary: "Performance analysis generated based on available metrics.",
                strengths: ["Consistent posting schedule"],
                weaknesses: ["Engagement rate variability"],
                strategic_recommendations: []
            };
        }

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


/**
 * POST /api/analytics/screenshot
 * Analyze LinkedIn screenshot using Gemini multimodal API
 */
export async function analyzeScreenshot(req, res, next) {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                error: 'No image file provided'
            });
        }

        const imageBuffer = req.file.buffer;

        // Analyze with Gemini multimodal API
        const visionResults = await analyzeLinkedInScreenshot(imageBuffer);

        // If text was extracted, analyze content quality
        let contentAnalysis = null;
        let nlpAnalysis = null;

        if (visionResults.text) {
            contentAnalysis = analyzeContentQuality(visionResults.text);
            nlpAnalysis = await analyzeContentNLP(visionResults.text);
        }

        res.json({
            success: true,
            vision: visionResults,
            contentQuality: contentAnalysis,
            nlp: nlpAnalysis,
            extractedData: visionResults.metrics || {},
        });
    } catch (error) {
        console.error('Screenshot analysis error:', error);

        // Send user-friendly error response
        res.status(500).json({
            success: false,
            error: error.message || 'Failed to analyze screenshot',
            details: 'Please ensure the image is clear and readable, or try uploading a CSV file instead.'
        });
    }
}

/**
 * POST /api/analytics/content
 * Analyze post content using Google NLP and content analyzer
 */
export async function analyzePostContent(req, res, next) {
    try {
        const { content } = req.body;

        if (!content) {
            return res.status(400).json({ error: 'Content is required' });
        }

        // Run content quality analysis
        const qualityAnalysis = analyzeContentQuality(content);

        // Run Google NLP analysis
        const nlpAnalysis = await analyzeContentNLP(content);

        // Generate AI insights with Gemini
        const insightsPrompt = `Analyze this LinkedIn post and provide:
1. Top 3 actionable insights to improve engagement
2. Optimal posting time recommendation
3. Hashtag suggestions (3-5 relevant hashtags)
4. Content strategy tips

Post content:
"${content}"

Provide concise, actionable recommendations.`;

        const aiInsights = await callAI(insightsPrompt);

        res.json({
            success: true,
            quality: qualityAnalysis,
            nlp: nlpAnalysis,
            aiInsights: aiInsights,
        });
    } catch (error) {
        console.error('Content analysis error:', error);
        next(error);
    }
}

/**
 * POST /api/analytics/compare
 * Compare platform performance for a topic
 */
export async function comparePlatforms(req, res, next) {
    try {
        const { topic } = req.body;
        if (!topic) return res.status(400).json({ error: 'Topic is required' });

        const comparison = await analyticsService.comparePlatforms(topic);
        res.json(comparison);
    } catch (error) {
        next(error);
    }
}

/**
 * POST /api/analytics/predict
 * Predict performance for content
 */
export async function predictPerformance(req, res, next) {
    try {
        const { content, platform } = req.body;
        if (!content) return res.status(400).json({ error: 'Content is required' });

        const score = await analyticsService.predictPerformance(content, platform || 'LinkedIn');
        res.json({ score, platform: platform || 'LinkedIn' });
    } catch (error) {
        next(error);
    }
}


