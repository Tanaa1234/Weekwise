import { callAI } from '../services/aiProvider.js';

/**
 * POST /api/analytics/analyze-uploaded
 * Analyze uploaded CSV data directly using Gemini (without database)
 */
export async function analyzeUploadedData(req, res, next) {
    try {
        const { data } = req.body; // Array of analytics data from CSV

        if (!data || !Array.isArray(data) || data.length === 0) {
            return res.status(400).json({ error: 'Data array is required' });
        }

        // Calculate metrics from uploaded data
        const totalPosts = data.length;
        const totalImpressions = data.reduce((sum, d) => sum + (d.impressions || 0), 0);
        const totalLikes = data.reduce((sum, d) => sum + (d.likes || 0), 0);
        const totalComments = data.reduce((sum, d) => sum + (d.comments || 0), 0);
        const totalShares = data.reduce((sum, d) => sum + (d.shares || 0), 0);
        const totalClicks = data.reduce((sum, d) => sum + (d.clicks || 0), 0);

        // Calculate engagement rates
        const dataWithEngagement = data.map(post => {
            const impressions = post.impressions || 0;
            const engagementRate = impressions > 0
                ? ((post.likes + post.comments + post.shares) / impressions) * 100
                : 0;
            const ctr = impressions > 0 ? (post.clicks / impressions) * 100 : 0;
            return { ...post, engagementRate, ctr };
        });

        const avgEngagement = dataWithEngagement.reduce((sum, d) => sum + d.engagementRate, 0) / totalPosts;

        // Find top and bottom performers
        const sorted = [...dataWithEngagement].sort((a, b) => b.engagementRate - a.engagementRate);
        const topPerformers = sorted.slice(0, 3);
        const underperformers = sorted.slice(-3);

        // Group by topic
        const byTopic = dataWithEngagement.reduce((acc, item) => {
            const topic = item.topic || 'Unknown';
            if (!acc[topic]) {
                acc[topic] = { count: 0, totalEngagement: 0 };
            }
            acc[topic].count++;
            acc[topic].totalEngagement += item.engagementRate;
            return acc;
        }, {});

        const typePerformance = Object.entries(byTopic)
            .map(([topic, data]) => ({
                type: topic,
                count: data.count,
                avgEngagement: data.totalEngagement / data.count,
            }))
            .sort((a, b) => b.avgEngagement - a.avgEngagement);

        const topTopics = typePerformance.slice(0, 3).map(t => t.type).join(', ');

        // Generate Gemini AI Analysis
        const prompt = `Analyze this LinkedIn performance data from a CSV upload and provide strategic insights.
        
        Data Summary:
        - Total Posts: ${totalPosts}
        - Total Impressions: ${totalImpressions}
        - Average Engagement Rate: ${avgEngagement.toFixed(2)}%
        - Total Engagement Actions: ${totalLikes + totalComments + totalShares}
        - Top Performing Topics: ${topTopics}
        
        Top 3 Posts:
        ${topPerformers.map((p, i) => `${i + 1}. "${p.topic}" - ${p.engagementRate.toFixed(2)}% engagement (${p.likes} likes, ${p.comments} comments, ${p.shares} shares, ${p.impressions} impressions)`).join('\n')}
        
        Bottom 3 Posts:
        ${underperformers.map((p, i) => `${i + 1}. "${p.topic}" - ${p.engagementRate.toFixed(2)}% engagement (${p.likes} likes, ${p.comments} comments, ${p.shares} shares, ${p.impressions} impressions)`).join('\n')}
        
        Topic Performance:
        ${typePerformance.map(t => `- ${t.type}: ${t.count} posts, ${t.avgEngagement.toFixed(2)}% avg engagement`).join('\n')}
        
        Provide a JSON response with this structure:
        {
            "summary": "1-2 sentence executive summary comparing ${avgEngagement.toFixed(2)}% to LinkedIn benchmarks (2-3% average, 3-6% good, 6%+ excellent)",
            "strengths": ["Specific strength with numbers", "Another strength"],
            "weaknesses": ["Specific weakness with data", "Another area for improvement"],
            "strategic_recommendations": [
                {
                    "title": "Actionable Strategy Title",
                    "description": "Detailed explanation based on the actual data"
                }
            ]
        }`;

        let aiAnalysis;
        try {
            const rawAiResponse = await callAI(prompt);
            const cleaned = rawAiResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
            aiAnalysis = JSON.parse(cleaned);
        } catch (aiError) {
            console.error("Gemini Analysis Failed:", aiError);
            aiAnalysis = {
                summary: `Analysis of ${totalPosts} posts with ${avgEngagement.toFixed(2)}% average engagement.`,
                strengths: ["Data uploaded successfully"],
                weaknesses: ["Limited analysis available"],
                strategic_recommendations: []
            };
        }

        // Build traditional insights
        const insights = {
            summary: `${avgEngagement.toFixed(2)}% engagement across ${totalPosts} posts.`,
            topInsights: [
                `Top post: "${topPerformers[0]?.topic}" with ${topPerformers[0]?.engagementRate.toFixed(2)}% engagement`,
                `Average engagement: ${avgEngagement.toFixed(2)}%`,
                `Total reach: ${totalImpressions.toLocaleString()} impressions`
            ],
            concerns: [
                `Lowest post: "${underperformers[0]?.topic}" with ${underperformers[0]?.engagementRate.toFixed(2)}% engagement`
            ],
            topPerformers: topPerformers.map(p => ({
                topic: p.topic,
                type: p.topic,
                engagement: p.engagementRate,
            })),
            underperformers: underperformers.map(p => ({
                topic: p.topic,
                type: p.topic,
                engagement: p.engagementRate,
            })),
            typePerformance,
        };

        const recommendations = [
            {
                priority: "high",
                action: `Replicate "${topPerformers[0]?.topic}" format`,
                reason: `Highest engagement at ${topPerformers[0]?.engagementRate.toFixed(2)}%`,
                expectedImpact: `Could boost overall engagement to ${(avgEngagement * 1.3).toFixed(2)}%`
            }
        ];

        res.json({
            totalPosts,
            avgEngagement,
            totalImpressions,
            insights,
            recommendations,
            aiAnalysis,
            createdAt: new Date().toISOString()
        });
    } catch (error) {
        next(error);
    }
}
