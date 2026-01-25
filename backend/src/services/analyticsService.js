import prisma from '../db/prisma.js';
import { generateWeeklyPlan, generateTargetedPost, refinePostDraft } from './claudeService.js';
import { analyzeContent } from './contentAnalyzer.js';

/**
 * Add or update analytics for a post
 */
export async function upsertAnalytics(postId, metricsData) {
    const { impressions, likes, comments, shares, clicks, postedAt, topic } = metricsData;

    // Calculate engagement rate and CTR
    const engagementRate = impressions > 0
        ? ((likes + comments + shares) / impressions) * 100
        : 0;
    const ctr = impressions > 0
        ? (clicks / impressions) * 100
        : 0;

    // For standalone analytics (screenshots), postId might not exist in Post table
    // We create a new record instead of upserting
    if (postId && postId.startsWith('screenshot-')) {
        return await prisma.analytics.create({
            data: {
                postId: null, // No associated post
                topic: topic || 'From Screenshot',
                impressions,
                likes,
                comments,
                shares,
                clicks,
                engagementRate,
                ctr,
                postedAt: new Date(postedAt),
            },
        });
    }

    // For regular posts, use upsert
    return await prisma.analytics.upsert({
        where: { postId },
        update: {
            impressions,
            likes,
            comments,
            shares,
            clicks,
            engagementRate,
            ctr,
            postedAt: new Date(postedAt),
        },
        create: {
            postId,
            topic,
            impressions,
            likes,
            comments,
            shares,
            clicks,
            engagementRate,
            ctr,
            postedAt: new Date(postedAt),
        },
    });
}

/**
 * Get analytics for a specific post
 */
export async function getPostAnalytics(postId) {
    return await prisma.analytics.findUnique({
        where: { postId },
        include: {
            post: true,
        },
    });
}

/**
 * Get all analytics within a date range
 * OPTIMIZED: Only fetches needed fields for better performance
 */
export async function getAnalyticsByDateRange(startDate, endDate, options = {}) {
    const {
        includePost = true,
        limit = 1000,
        select = null
    } = options;

    return await prisma.analytics.findMany({
        where: {
            postedAt: {
                gte: new Date(startDate),
                lte: new Date(endDate),
            },
        },
        ...(select && { select }),
        ...(includePost && {
            include: {
                post: {
                    select: {
                        topic: true,
                        intent: true,
                        draftContent: true,
                    }
                }
            }
        }),
        orderBy: {
            postedAt: 'desc',
        },
        take: limit,
    });
}

/**
 * Get analytics for calculations (minimal fields only)
 * Use this for analytics computations to reduce data transfer
 */
export async function getAnalyticsForCalculations(startDate, endDate) {
    return await prisma.analytics.findMany({
        where: {
            postedAt: {
                gte: new Date(startDate),
                lte: new Date(endDate)
            },
        },
        select: {
            id: true,
            engagementRate: true,
            impressions: true,
            likes: true,
            comments: true,
            shares: true,
            clicks: true,
            ctr: true,
            postedAt: true,
            topic: true,
            post: {
                select: {
                    topic: true,
                    intent: true,
                    draftContent: true,
                }
            }
        },
        orderBy: { postedAt: 'desc' },
    });
}

/**
 * Helper: Calculate average content length
 */
function calculateAvgLength(posts) {
    const lengths = posts.map(p => {
        const text = p.post?.content || p.topic || '';
        return text.split(' ').length;
    }).filter(l => l > 0);
    return lengths.length > 0 ? Math.round(lengths.reduce((a, b) => a + b, 0) / lengths.length) : 0;
}

/**
 * Helper: Detect if post contains a question
 */
function hasQuestion(post) {
    const text = (post.post?.content || post.topic || '').toLowerCase();
    return text.includes('?') ||
        text.includes('what') ||
        text.includes('how') ||
        text.includes('why') ||
        text.includes('when') ||
        text.includes('where');
}

/**
 * Helper: Analyze emoji usage
 */
function countEmojis(text) {
    const emojiRegex = /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu;
    const matches = text.match(emojiRegex);
    return matches ? matches.length : 0;
}

/**
 * Helper: Calculate percentile rank
 */
function calculatePercentile(engagement) {
    if (engagement < 1.5) return "Bottom 50%";
    if (engagement < 2.5) return "Top 50%";
    if (engagement < 4) return "Top 30%";
    if (engagement < 6) return "Top 15%";
    if (engagement < 8) return "Top 10%";
    return "Top 5%";
}

/**
 * Helper: Extract content formula from top performers
 */
function extractContentFormula(topPosts) {
    if (topPosts.length === 0) return null;

    const avgLength = calculateAvgLength(topPosts);
    const questionCount = topPosts.filter(hasQuestion).length;
    const avgEmojis = Math.round(
        topPosts.map(p => countEmojis(p.post?.content || p.topic || '')).reduce((a, b) => a + b, 0) / topPosts.length
    );

    return {
        avgLength,
        hasQuestions: questionCount > topPosts.length / 2,
        questionPercentage: Math.round((questionCount / topPosts.length) * 100),
        avgEmojis,
        avgEngagement: topPosts.reduce((sum, p) => sum + p.engagementRate, 0) / topPosts.length
    };
}

/**
 * Analyze performance and generate insights using AI
 * OPTIMIZED: Uses minimal field selection for better performance
 */
export async function analyzePerformance(startDate, endDate) {
    const analyticsData = await getAnalyticsForCalculations(startDate, endDate);

    if (analyticsData.length === 0) {
        throw new Error('No analytics data found for the specified date range');
    }

    // Calculate summary statistics
    const totalPosts = analyticsData.length;
    const totalImpressions = analyticsData.reduce((sum, a) => sum + a.impressions, 0);
    const avgEngagement = analyticsData.reduce((sum, a) => sum + a.engagementRate, 0) / totalPosts;

    // Group by post type
    const byType = analyticsData.reduce((acc, item) => {
        const type = item.post?.intent || item.topic || 'Unknown';
        if (!acc[type]) {
            acc[type] = { count: 0, totalEngagement: 0, posts: [] };
        }
        acc[type].count++;
        acc[type].totalEngagement += item.engagementRate;
        acc[type].posts.push(item);
        return acc;
    }, {});

    // Calculate averages by type
    const typePerformance = Object.entries(byType).map(([type, data]) => ({
        type,
        count: data.count,
        avgEngagement: data.totalEngagement / data.count,
        posts: data.posts,
    })).sort((a, b) => b.avgEngagement - a.avgEngagement);

    // Find top and bottom performers
    const sortedByEngagement = [...analyticsData].sort((a, b) => b.engagementRate - a.engagementRate);
    const topPerformers = sortedByEngagement.slice(0, 3);
    const underperformers = sortedByEngagement.slice(-3);

    // Analyze patterns
    const questionPosts = analyticsData.filter(hasQuestion);
    const nonQuestionPosts = analyticsData.filter(p => !hasQuestion(p));
    const avgQuestionEngagement = questionPosts.length > 0
        ? questionPosts.reduce((sum, p) => sum + p.engagementRate, 0) / questionPosts.length
        : 0;
    const avgNonQuestionEngagement = nonQuestionPosts.length > 0
        ? nonQuestionPosts.reduce((sum, p) => sum + p.engagementRate, 0) / nonQuestionPosts.length
        : 0;

    // Extract content formula from top performers
    const contentFormula = extractContentFormula(topPerformers);
    const percentileRank = calculatePercentile(avgEngagement);

    // Build AI analysis prompt with detailed context
    const analysisPrompt = `You are a LinkedIn content strategy expert analyzing post performance data. Provide specific, actionable insights based on the actual numbers.

PERFORMANCE DATA:
- Total posts analyzed: ${totalPosts}
- Total impressions: ${totalImpressions.toLocaleString()}
- Average engagement rate: ${avgEngagement.toFixed(2)}%
- Total engagement actions: ${analyticsData.reduce((sum, a) => sum + a.likes + a.comments + a.shares, 0)}

BENCHMARK CONTEXT:
- LinkedIn average engagement rate: 2-3%
- Good engagement rate: 3-6%
- Excellent engagement rate: 6%+
- Average CTR: 0.5-1%
- Competitive position: ${percentileRank} of LinkedIn users
- Your ${avgEngagement.toFixed(2)}% vs average: ${avgEngagement > 3 ? `+${((avgEngagement - 2.5) / 2.5 * 100).toFixed(0)}% above` : `${((2.5 - avgEngagement) / 2.5 * 100).toFixed(0)}% below`}

${contentFormula ? `WINNING FORMULA (from top ${topPerformers.length} posts averaging ${contentFormula.avgEngagement.toFixed(2)}% engagement):
- Average length: ${contentFormula.avgLength} words
- Contains questions: ${contentFormula.questionPercentage}% of top posts
- Average emojis: ${contentFormula.avgEmojis}
- Engagement: ${contentFormula.avgEngagement.toFixed(2)}% vs ${avgEngagement.toFixed(2)}% overall` : ''}

PATTERN ANALYSIS:
- Posts with questions: ${questionPosts.length}/${totalPosts} (${avgQuestionEngagement.toFixed(2)}% avg engagement)
- Posts without questions: ${nonQuestionPosts.length}/${totalPosts} (${avgNonQuestionEngagement.toFixed(2)}% avg engagement)
${questionPosts.length > 0 && nonQuestionPosts.length > 0 ? `- Question impact: ${avgQuestionEngagement > avgNonQuestionEngagement ? `+${((avgQuestionEngagement / avgNonQuestionEngagement - 1) * 100).toFixed(0)}% better` : `${((1 - avgQuestionEngagement / avgNonQuestionEngagement) * 100).toFixed(0)}% worse`}` : ''}


POST TYPE BREAKDOWN:
${typePerformance.map(t => `- ${t.type}: ${t.count} post${t.count > 1 ? 's' : ''}, ${t.avgEngagement.toFixed(2)}% avg engagement`).join('\n')}

${totalPosts >= 3 ? `TOP 3 PERFORMERS:
${topPerformers.map((p, i) => {
        const topic = p.post?.topic || p.topic || 'Unknown';
        const type = p.post?.intent || p.topic || 'Unknown';
        return `${i + 1}. "${topic}" (${type})
   - Engagement: ${p.engagementRate.toFixed(2)}% (${p.likes} likes, ${p.comments} comments, ${p.shares} shares)
   - Impressions: ${p.impressions.toLocaleString()}
   - CTR: ${p.ctr.toFixed(2)}%`;
    }).join('\n\n')}

BOTTOM 3 PERFORMERS:
${underperformers.map((p, i) => {
        const topic = p.post?.topic || p.topic || 'Unknown';
        const type = p.post?.intent || p.topic || 'Unknown';
        return `${i + 1}. "${topic}" (${type})
   - Engagement: ${p.engagementRate.toFixed(2)}% (${p.likes} likes, ${p.comments} comments, ${p.shares} shares)
   - Impressions: ${p.impressions.toLocaleString()}
   - CTR: ${p.ctr.toFixed(2)}%`;
    }).join('\n\n')}` : `POSTS ANALYZED:
${analyticsData.map((p, i) => {
        const topic = p.post?.topic || p.topic || 'Unknown';
        const type = p.post?.intent || p.topic || 'Unknown';
        return `${i + 1}. "${topic}" (${type})
   - Engagement: ${p.engagementRate.toFixed(2)}% (${p.likes} likes, ${p.comments} comments, ${p.shares} shares)
   - Impressions: ${p.impressions.toLocaleString()}
   - CTR: ${p.ctr.toFixed(2)}%`;
    }).join('\n\n')}`}

ANALYSIS REQUIREMENTS:
1. Compare the ${avgEngagement.toFixed(2)}% engagement rate to LinkedIn benchmarks (2-3% average, 3-6% good, 6%+ excellent)
2. Identify specific patterns in what's working (e.g., "Posts with questions get 2x more comments")
3. Provide data-driven recommendations with realistic impact estimates based on the actual numbers
4. If there's only 1 post, acknowledge limited data and suggest what to test next
5. Focus on actionable insights, not generic advice

Return ONLY valid JSON in this exact format:
{
  "summary": "One sentence comparing ${avgEngagement.toFixed(2)}% engagement to benchmarks and overall performance assessment",
  "topInsights": [
    "Specific insight with numbers (e.g., 'Educational posts average 4.2% engagement vs 2.1% for promotional')",
    "Pattern identified in the data (e.g., 'Posts with images get 50% more shares')",
    "Comparison to benchmarks (e.g., 'Your 3.6% engagement is 20% above LinkedIn average')"
  ],
  "concerns": [
    "Specific concern with data (e.g., 'CTR of 0.2% is below 0.5% benchmark')",
    "Area for improvement with numbers (e.g., 'Only 10% of engagement is comments vs 30% industry standard')"
  ],
  "recommendations": [
    {
      "priority": "high",
      "action": "Specific action based on data (e.g., 'Create 3 more educational posts like \"Topic X\" which got 5.2% engagement')",
      "reason": "Why this matters based on the numbers (e.g., 'Educational posts outperform by 2x')",
      "expectedImpact": "Realistic projection based on current ${totalImpressions.toLocaleString()} impressions (e.g., 'Could increase engagement from ${avgEngagement.toFixed(1)}% to ${(avgEngagement * 1.3).toFixed(1)}%')"
    }
  ]
}`;

    // Call AI for analysis (using existing Claude service)
    const aiResponse = await refinePostDraft(analysisPrompt, "Analyze the data and return ONLY valid JSON, no markdown formatting.");

    // Parse AI response
    let insights, recommendations;
    try {
        const parsed = JSON.parse(aiResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim());
        insights = JSON.stringify({
            summary: parsed.summary,
            topInsights: parsed.topInsights,
            concerns: parsed.concerns,
            topPerformers: topPerformers.map(p => ({
                topic: p.post?.topic || p.topic || 'Unknown',
                type: p.post?.intent || p.topic || 'Unknown',
                engagement: p.engagementRate,
            })),
            underperformers: underperformers.map(p => ({
                topic: p.post?.topic || p.topic || 'Unknown',
                type: p.post?.intent || p.topic || 'Unknown',
                engagement: p.engagementRate,
            })),
            typePerformance: typePerformance.map(t => ({
                type: t.type,
                count: t.count,
                avgEngagement: t.avgEngagement,
            })),
        });
        recommendations = JSON.stringify(parsed.recommendations);
    } catch (error) {
        // Fallback if AI doesn't return valid JSON
        insights = JSON.stringify({
            summary: "Performance analysis completed",
            topInsights: [`${typePerformance[0]?.type} posts perform best with ${typePerformance[0]?.avgEngagement.toFixed(1)}% engagement`],
            concerns: [`${typePerformance[typePerformance.length - 1]?.type} posts need improvement`],
            topPerformers: topPerformers.map(p => ({ topic: p.post.topic, engagement: p.engagementRate })),
            underperformers: underperformers.map(p => ({ topic: p.post.topic, engagement: p.engagementRate })),
            typePerformance,
        });
        recommendations = JSON.stringify([
            { priority: "high", action: `Focus more on ${typePerformance[0]?.type} content`, reason: "Highest engagement rate", expectedImpact: "20-30% improvement" }
        ]);
    }

    // Save report
    const report = await prisma.analyticsReport.create({
        data: {
            startDate: new Date(startDate),
            endDate: new Date(endDate),
            insights,
            recommendations,
            totalPosts,
            avgEngagement,
            totalImpressions,
        },
    });

    return {
        ...report,
        insights: JSON.parse(insights),
        recommendations: JSON.parse(recommendations),
    };
}

/**
 * Get all analytics reports
 */
export async function getAnalyticsReports() {
    const reports = await prisma.analyticsReport.findMany({
        orderBy: {
            createdAt: 'desc',
        },
    });

    return reports.map(r => ({
        ...r,
        insights: JSON.parse(r.insights),
        recommendations: JSON.parse(r.recommendations),
    }));
}

/**
 * Get a specific analytics report
 */
export async function getAnalyticsReport(id) {
    const report = await prisma.analyticsReport.findUnique({
        where: { id },
    });

    if (!report) return null;

    return {
        ...report,
        insights: JSON.parse(report.insights),
        recommendations: JSON.parse(report.recommendations),
    };
}

/**
 * NEW: Analyze time-of-day performance
 */
export function analyzeTimeOfDay(analyticsData) {
    const timeSlots = {
        'Early Morning (5-8 AM)': { posts: [], totalEngagement: 0 },
        'Morning (8-11 AM)': { posts: [], totalEngagement: 0 },
        'Midday (11 AM-2 PM)': { posts: [], totalEngagement: 0 },
        'Afternoon (2-5 PM)': { posts: [], totalEngagement: 0 },
        'Evening (5-8 PM)': { posts: [], totalEngagement: 0 },
        'Night (8-11 PM)': { posts: [], totalEngagement: 0 },
        'Late Night (11 PM-5 AM)': { posts: [], totalEngagement: 0 },
    };

    analyticsData.forEach(post => {
        const hour = new Date(post.postedAt).getHours();
        let slot;

        if (hour >= 5 && hour < 8) slot = 'Early Morning (5-8 AM)';
        else if (hour >= 8 && hour < 11) slot = 'Morning (8-11 AM)';
        else if (hour >= 11 && hour < 14) slot = 'Midday (11 AM-2 PM)';
        else if (hour >= 14 && hour < 17) slot = 'Afternoon (2-5 PM)';
        else if (hour >= 17 && hour < 20) slot = 'Evening (5-8 PM)';
        else if (hour >= 20 && hour < 23) slot = 'Night (8-11 PM)';
        else slot = 'Late Night (11 PM-5 AM)';

        timeSlots[slot].posts.push(post);
        timeSlots[slot].totalEngagement += post.engagementRate;
    });

    return Object.entries(timeSlots)
        .map(([slot, data]) => ({
            timeSlot: slot,
            postCount: data.posts.length,
            avgEngagement: data.posts.length > 0 ? data.totalEngagement / data.posts.length : 0,
        }))
        .filter(slot => slot.postCount > 0)
        .sort((a, b) => b.avgEngagement - a.avgEngagement);
}

/**
 * NEW: Analyze day-of-week performance
 */
export function analyzeDayOfWeek(analyticsData) {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayData = days.map(day => ({ day, posts: [], totalEngagement: 0 }));

    analyticsData.forEach(post => {
        const dayIndex = new Date(post.postedAt).getDay();
        dayData[dayIndex].posts.push(post);
        dayData[dayIndex].totalEngagement += post.engagementRate;
    });

    return dayData
        .map(data => ({
            day: data.day,
            postCount: data.posts.length,
            avgEngagement: data.posts.length > 0 ? data.totalEngagement / data.posts.length : 0,
        }))
        .filter(day => day.postCount > 0);
}

/**
 * NEW: Analyze content length vs engagement correlation
 */
export function analyzeContentLength(analyticsData) {
    const lengthBuckets = {
        'Very Short (0-50 words)': { posts: [], totalEngagement: 0 },
        'Short (51-150 words)': { posts: [], totalEngagement: 0 },
        'Medium (151-300 words)': { posts: [], totalEngagement: 0 },
        'Long (301-500 words)': { posts: [], totalEngagement: 0 },
        'Very Long (500+ words)': { posts: [], totalEngagement: 0 },
    };

    analyticsData.forEach(post => {
        const content = post.post?.content || post.topic || '';
        const wordCount = content.split(/\s+/).filter(w => w.length > 0).length;

        let bucket;
        if (wordCount <= 50) bucket = 'Very Short (0-50 words)';
        else if (wordCount <= 150) bucket = 'Short (51-150 words)';
        else if (wordCount <= 300) bucket = 'Medium (151-300 words)';
        else if (wordCount <= 500) bucket = 'Long (301-500 words)';
        else bucket = 'Very Long (500+ words)';

        lengthBuckets[bucket].posts.push(post);
        lengthBuckets[bucket].totalEngagement += post.engagementRate;
    });

    return Object.entries(lengthBuckets)
        .map(([range, data]) => ({
            lengthRange: range,
            postCount: data.posts.length,
            avgEngagement: data.posts.length > 0 ? data.totalEngagement / data.posts.length : 0,
        }))
        .filter(bucket => bucket.postCount > 0)
        .sort((a, b) => b.avgEngagement - a.avgEngagement);
}

/**
 * NEW: Predict engagement trend (simple linear regression)
 */
export function predictTrend(analyticsData) {
    if (analyticsData.length < 3) {
        return { trend: 'insufficient_data', slope: 0, prediction: null };
    }

    // Sort by date
    const sorted = [...analyticsData].sort((a, b) =>
        new Date(a.postedAt) - new Date(b.postedAt)
    );

    // Calculate linear regression
    const n = sorted.length;
    const x = sorted.map((_, i) => i); // Time index
    const y = sorted.map(p => p.engagementRate);

    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = y.reduce((a, b) => a + b, 0);
    const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
    const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    // Predict next 7 days
    const predictions = [];
    for (let i = 1; i <= 7; i++) {
        const predictedEngagement = intercept + slope * (n + i - 1);
        predictions.push({
            daysAhead: i,
            predictedEngagement: Math.max(0, predictedEngagement),
        });
    }

    let trend = 'stable';
    if (slope > 0.1) trend = 'growing';
    else if (slope < -0.1) trend = 'declining';

    return {
        trend,
        slope: slope.toFixed(4),
        predictions,
        confidence: Math.min(n / 10, 1), // More data = higher confidence
    };
}

/**
 * NEW: Analyze hashtag effectiveness
 */
export function analyzeHashtags(analyticsData) {
    const hashtagPerformance = {};

    analyticsData.forEach(post => {
        const content = post.post?.content || post.topic || '';
        const hashtags = content.match(/#[\w]+/g) || [];

        hashtags.forEach(tag => {
            const normalized = tag.toLowerCase();
            if (!hashtagPerformance[normalized]) {
                hashtagPerformance[normalized] = {
                    hashtag: normalized,
                    count: 0,
                    totalEngagement: 0,
                    posts: [],
                };
            }
            hashtagPerformance[normalized].count++;
            hashtagPerformance[normalized].totalEngagement += post.engagementRate;
            hashtagPerformance[normalized].posts.push(post);
        });
    });

    return Object.values(hashtagPerformance)
        .map(data => ({
            hashtag: data.hashtag,
            usageCount: data.count,
            avgEngagement: data.totalEngagement / data.count,
        }))
        .sort((a, b) => b.avgEngagement - a.avgEngagement)
        .slice(0, 10); // Top 10 hashtags
}

/**
 * NEW: Generate heatmap data for posting times
 */
export function generateTimeHeatmap(analyticsData) {
    const heatmap = {};
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    // Initialize heatmap
    days.forEach(day => {
        heatmap[day] = {};
        for (let hour = 0; hour < 24; hour++) {
            heatmap[day][hour] = { posts: [], totalEngagement: 0 };
        }
    });

    // Populate heatmap
    analyticsData.forEach(post => {
        const date = new Date(post.postedAt);
        const day = days[date.getDay()];
        const hour = date.getHours();

        heatmap[day][hour].posts.push(post);
        heatmap[day][hour].totalEngagement += post.engagementRate;
    });

    // Convert to array format
    const heatmapArray = [];
    days.forEach(day => {
        for (let hour = 0; hour < 24; hour++) {
            const data = heatmap[day][hour];
            if (data.posts.length > 0) {
                heatmapArray.push({
                    day,
                    hour,
                    postCount: data.posts.length,
                    avgEngagement: data.totalEngagement / data.posts.length,
                });
            }
        }
    });

    return heatmapArray;
}

/**
 * NEW: Enhanced analytics with all new features
 * OPTIMIZED: Uses minimal field selection
 */
export async function getEnhancedAnalytics(startDate, endDate) {
    const analyticsData = await getAnalyticsForCalculations(startDate, endDate);

    if (analyticsData.length === 0) {
        throw new Error('No analytics data found for the specified date range');
    }

    return {
        summary: {
            totalPosts: analyticsData.length,
            totalImpressions: analyticsData.reduce((sum, a) => sum + a.impressions, 0),
            avgEngagement: analyticsData.reduce((sum, a) => sum + a.engagementRate, 0) / analyticsData.length,
        },
        timeOfDay: analyzeTimeOfDay(analyticsData),
        dayOfWeek: analyzeDayOfWeek(analyticsData),
        contentLength: analyzeContentLength(analyticsData),
        trend: predictTrend(analyticsData),
        hashtags: analyzeHashtags(analyticsData),
        heatmap: generateTimeHeatmap(analyticsData),
    };
}

