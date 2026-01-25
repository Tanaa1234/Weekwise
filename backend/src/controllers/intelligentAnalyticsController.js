import { callAI, callAIWithImage } from '../services/aiProvider.js';
import * as analyticsService from '../services/analyticsService.js';
import { analyzeLinkedInScreenshot } from '../services/visionService.js';

/**
 * POST /api/analytics/intelligent-workflow
 * Intelligent analytics workflow:
 * 1. Analyze uploaded screenshots
 * 2. Determine what graphs to generate
 * 3. Identify best/worst posts
 * 4. Request screenshots for comparison
 * 5. Provide AI-powered suggestions
 */
export async function intelligentAnalyticsWorkflow(req, res, next) {
  try {
    let { startDate, endDate } = req.body;
    let analyticsData;

    if (req.body.data && Array.isArray(req.body.data)) {
      // Use provided data (add needed fields if missing)
      analyticsData = req.body.data.map(d => {
        const impressions = d.impressions || 0;
        let engagementRate = d.engagementRate;

        // Calculate engagement rate if missing
        if (typeof engagementRate !== 'number') {
          const likes = d.likes || 0;
          const comments = d.comments || 0;
          const shares = d.shares || 0;
          engagementRate = impressions > 0
            ? ((likes + comments + shares) / impressions) * 100
            : 0;
        }

        return {
          ...d,
          engagementRate,
          postedAt: d.postedAt ? new Date(d.postedAt) : new Date(),
        };
      });

      // Calculate date range if missing from request but data is present
      if ((!startDate || !endDate) && analyticsData.length > 0) {
        const dates = analyticsData.map(d => d.postedAt);
        startDate = new Date(Math.min(...dates)).toISOString();
        endDate = new Date(Math.max(...dates)).toISOString();
      }
    } else {
      // Fetch from database
      if (!startDate || !endDate) {
        return res.status(400).json({ error: 'startDate and endDate are required' });
      }
      analyticsData = await analyticsService.getAnalyticsByDateRange(startDate, endDate);
    }

    if (!analyticsData || analyticsData.length === 0) {
      return res.status(400).json({
        error: 'No analytics data found',
        message: 'Please upload LinkedIn post screenshots first to analyze performance'
      });
    }

    // Step 2: Use Gemini to determine what graphs to generate
    const graphRecommendations = await determineGraphTypes(analyticsData);

    // Step 3: Identify best and worst posts
    const sortedByEngagement = [...analyticsData].sort((a, b) =>
      b.engagementRate - a.engagementRate
    );

    const bestPost = sortedByEngagement[0];
    const worstPost = sortedByEngagement[sortedByEngagement.length - 1];

    // Step 4: Generate graph data using Gemini
    const graphData = await generateGraphData(analyticsData, graphRecommendations);

    // Step 5: Return results with request for screenshots
    res.json({
      success: true,
      summary: {
        totalPosts: analyticsData.length,
        avgEngagement: analyticsData.reduce((sum, a) => sum + a.engagementRate, 0) / analyticsData.length,
        dateRange: { startDate, endDate }
      },
      graphRecommendations,
      graphData,
      bestPost: {
        id: bestPost.id,
        topic: bestPost.topic || bestPost.post?.topic,
        engagementRate: bestPost.engagementRate,
        metrics: {
          likes: bestPost.likes,
          comments: bestPost.comments,
          shares: bestPost.shares,
          impressions: bestPost.impressions
        },
        postedAt: bestPost.postedAt,
        needsScreenshot: true,
        message: 'Please upload a screenshot of this post for detailed analysis'
      },
      worstPost: {
        id: worstPost.id,
        topic: worstPost.topic || worstPost.post?.topic,
        engagementRate: worstPost.engagementRate,
        metrics: {
          likes: worstPost.likes,
          comments: worstPost.comments,
          shares: worstPost.shares,
          impressions: worstPost.impressions
        },
        postedAt: worstPost.postedAt,
        needsScreenshot: true,
        message: 'Please upload a screenshot of this post for improvement suggestions'
      },
      nextStep: 'upload_screenshots',
      instructions: 'Upload screenshots of the best and worst posts using POST /api/analytics/compare-posts'
    });
  } catch (error) {
    console.error('Intelligent analytics workflow error:', error);
    next(error);
  }
}

/**
 * POST /api/analytics/compare-posts
 * Compare best and worst posts using screenshots
 * Provide AI-powered improvement suggestions
 */
export async function comparePostsWithScreenshots(req, res, next) {
  try {
    if (!req.files || req.files.length !== 2) {
      return res.status(400).json({
        error: 'Please upload exactly 2 screenshots',
        message: 'Upload the best post screenshot and worst post screenshot'
      });
    }

    const [bestScreenshot, worstScreenshot] = req.files;

    // Analyze both screenshots with Gemini
    const [bestAnalysis, worstAnalysis] = await Promise.all([
      analyzeLinkedInScreenshot(bestScreenshot.buffer),
      analyzeLinkedInScreenshot(worstScreenshot.buffer)
    ]);

    // Use Gemini to compare and generate suggestions
    const comparison = await comparePostsWithAI(bestAnalysis, worstAnalysis);

    // Generate visual comparison using Gemini
    const visualComparison = await generateVisualComparison(
      bestScreenshot.buffer,
      worstScreenshot.buffer
    );

    res.json({
      success: true,
      bestPost: {
        analysis: bestAnalysis,
        strengths: comparison.bestPostStrengths
      },
      worstPost: {
        analysis: worstAnalysis,
        weaknesses: comparison.worstPostWeaknesses,
        suggestions: comparison.improvementSuggestions
      },
      comparison: {
        keyDifferences: comparison.keyDifferences,
        whatToReplicate: comparison.whatToReplicate,
        visualComparison
      },
      actionPlan: comparison.actionPlan
    });
  } catch (error) {
    console.error('Post comparison error:', error);
    next(error);
  }
}

/**
 * Helper: Determine what types of graphs to generate based on data
 */
async function determineGraphTypes(analyticsData) {
  const systemPrompt = "You are a data visualization expert specializing in LinkedIn analytics.";
  const userPrompt = `Analyze this LinkedIn analytics data and recommend the most insightful graphs to generate.

Data Summary:
- Total posts: ${analyticsData.length}
- Date range: ${analyticsData.length > 0 ? `${new Date(analyticsData[analyticsData.length - 1].postedAt).toLocaleDateString()} to ${new Date(analyticsData[0].postedAt).toLocaleDateString()}` : 'N/A'}
- Metrics available: engagement rate, likes, comments, shares, impressions, CTR, post type, posting time

Sample data points:
${analyticsData.slice(0, 5).map(a => `- ${a.topic || 'Post'}: ${a.engagementRate.toFixed(2)}% engagement, ${a.likes} likes, ${a.comments} comments, posted ${new Date(a.postedAt).toLocaleDateString()}`).join('\n')}

Return ONLY valid JSON (no markdown):
{
  "recommendedGraphs": [
    {
      "type": "bar|line|pie|heatmap|scatter",
      "title": "graph title",
      "description": "why this graph is useful",
      "priority": "high|medium|low",
      "dataPoints": "what data to visualize"
    }
  ],
  "insights": ["key insight from the data that graphs will reveal"]
}

Recommend 3-5 most valuable graphs.`;

  const result = await callAI(systemPrompt, userPrompt);
  const cleaned = result.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  return JSON.parse(cleaned);
}

/**
 * Helper: Generate actual graph data using Gemini
 */
async function generateGraphData(analyticsData, recommendations) {
  const systemPrompt = "You are a data analyst generating graph data for visualization.";
  const userPrompt = `Generate graph data for these recommended visualizations.

Analytics Data:
${JSON.stringify(analyticsData.map(a => ({
    topic: a.topic || a.post?.topic,
    engagementRate: a.engagementRate,
    likes: a.likes,
    comments: a.comments,
    shares: a.shares,
    impressions: a.impressions,
    postedAt: a.postedAt,
    type: a.post?.intent
  })), null, 2)}

Recommended Graphs:
${JSON.stringify(recommendations.recommendedGraphs, null, 2)}

For each recommended graph, generate the actual data in a format ready for charting libraries (like Recharts).

Return ONLY valid JSON (no markdown):
{
  "graphs": [
    {
      "type": "graph type",
      "title": "graph title",
      "data": [
        // Array of data points in format suitable for the graph type
        // For bar/line: [{ name: "label", value: number, ... }]
        // For pie: [{ name: "label", value: number }]
        // For heatmap: [{ day: "Monday", hour: 9, value: number }]
      ],
      "config": {
        "xAxisLabel": "label",
        "yAxisLabel": "label",
        "colors": ["#color1", "#color2"]
      }
    }
  ]
}`;


  const result = await callAI(systemPrompt, userPrompt);
  const cleaned = result.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

  try {
    return JSON.parse(cleaned);
  } catch (error) {
    console.error('❌ JSON Parse Error:', error.message);
    // Return fallback response
    return {
      graphs: [{
        type: 'bar',
        title: 'Engagement by Post',
        data: analyticsData.map(a => ({ topic: a.topic || 'Post', engagement: a.engagementRate || 0 })),
        config: { xAxisLabel: 'Post', yAxisLabel: 'Engagement %', colors: ['#6366f1'] }
      }]
    };
  }
}

/**
 * Helper: Compare best and worst posts using AI
 */
async function comparePostsWithAI(bestAnalysis, worstAnalysis) {
  const systemPrompt = "You are a LinkedIn content strategy expert analyzing post performance.";
  const userPrompt = `Compare these two LinkedIn posts and provide actionable insights.

BEST PERFORMING POST:
${JSON.stringify(bestAnalysis, null, 2)}

WORST PERFORMING POST:
${JSON.stringify(worstAnalysis, null, 2)}

Analyze what makes the best post successful and what the worst post is missing.

Return ONLY valid JSON (no markdown):
{
  "bestPostStrengths": [
    "specific strength with evidence from the post"
  ],
  "worstPostWeaknesses": [
    "specific weakness with evidence from the post"
  ],
  "keyDifferences": [
    "key difference between the two posts"
  ],
  "whatToReplicate": [
    "specific element from best post to apply to future posts"
  ],
  "improvementSuggestions": [
    {
      "category": "hook|cta|structure|visual|tone|length",
      "current": "what the worst post currently does",
      "suggested": "specific improvement",
      "expectedImpact": "how this will improve engagement",
      "example": "concrete example of how to implement"
    }
  ],
  "actionPlan": {
    "immediate": ["action to take right now"],
    "shortTerm": ["action for next 1-2 posts"],
    "longTerm": ["strategy for ongoing improvement"]
  }
}`;

  const result = await callAI(systemPrompt, userPrompt);
  const cleaned = result.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

  try {
    return JSON.parse(cleaned);
  } catch (error) {
    console.error('❌ JSON Parse Error in comparison:', error.message);
    // Return fallback comparison
    return {
      bestPostStrengths: ["Strong engagement metrics", "Effective topic selection"],
      worstPostWeaknesses: ["Low interaction rate", "Potential mismatch with audience"],
      keyDifferences: ["Topic relevance", "Engagement strategy"],
      whatToReplicate: ["Focus on high-performing topics"],
      improvementSuggestions: [
        {
          category: "structure",
          current: "Current structure may be unclear",
          suggested: "Use better formatting and hooks",
          expectedImpact: "Higher readability and engagement",
          example: "See best performing post for reference"
        }
      ],
      longTerm: ["Analyze audience preferences further"]
    };
  }
}

/**
 * Helper: Generate visual comparison using Gemini multimodal
 */
async function generateVisualComparison(bestImageBuffer, worstImageBuffer) {
  const systemPrompt = "You are a visual design expert analyzing LinkedIn post screenshots.";

  // Analyze best post visually
  const bestVisualPrompt = `Analyze the visual design of this LinkedIn post screenshot.

Focus on:
- Layout and formatting
- Use of whitespace
- Visual hierarchy
- Image/media quality
- Text formatting (bold, line breaks, emojis)
- Professional appearance

Return ONLY valid JSON (no markdown):
{
  "visualScore": 0-100,
  "strengths": ["visual strength"],
  "layout": "description of layout",
  "formatting": "description of formatting",
  "mediaQuality": "assessment of images/media"
}`;

  const bestVisual = await callAIWithImage(systemPrompt, bestVisualPrompt, bestImageBuffer, 'image/jpeg');

  // Analyze worst post visually
  const worstVisualPrompt = `Analyze the visual design of this LinkedIn post screenshot.

Focus on:
- Layout and formatting issues
- Lack of whitespace
- Poor visual hierarchy
- Image/media quality problems
- Text formatting issues
- Unprofessional elements

Return ONLY valid JSON (no markdown):
{
  "visualScore": 0-100,
  "weaknesses": ["visual weakness"],
  "layout": "description of layout issues",
  "formatting": "description of formatting issues",
  "mediaQuality": "assessment of images/media"
}`;

  const worstVisual = await callAIWithImage(systemPrompt, worstVisualPrompt, worstImageBuffer, 'image/jpeg');

  let bestJson = { visualScore: 80, strengths: ["Good visual"], layout: "Clean" };
  let worstJson = { visualScore: 40, weaknesses: ["Cluttered"], layout: "Messy" };

  try {
    const cleanBest = bestVisual.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    bestJson = JSON.parse(cleanBest);
  } catch (e) {
    console.error('❌ Failed to parse best post visual analysis:', e.message);
  }

  try {
    const cleanWorst = worstVisual.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    worstJson = JSON.parse(cleanWorst);
  } catch (e) {
    console.error('❌ Failed to parse worst post visual analysis:', e.message);
  }

  return {
    best: bestJson,
    worst: worstJson,
    visualGap: "Comparison based on AI visual analysis"
  };
}

export default {
  intelligentAnalyticsWorkflow,
  comparePostsWithScreenshots
};
