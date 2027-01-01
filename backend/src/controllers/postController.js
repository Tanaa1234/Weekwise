import prisma from '../db/prisma.js';
import { generateTargetedPost, refinePostDraft } from '../services/claudeService.js';
import { repurposeContent } from '../services/nlpService.js';
import { graphicService } from '../services/graphicService.js';

export const getPostsBySchedule = async (req, res, next) => {
    try {
        const posts = await prisma.post.findMany({
            where: { scheduleId: req.params.scheduleId }
        });
        res.json(posts);
    } catch (error) {
        next(error);
    }
};

export const updatePost = async (req, res, next) => {
    try {
        const { draftContent, graphicIdea } = req.body;
        const post = await prisma.post.update({
            where: { id: req.params.id },
            data: { draftContent, graphicIdea }
        });
        res.json(post);
    } catch (error) {
        next(error);
    }
};

export const generateDraft = async (req, res, next) => {
    try {
        const { context, postType } = req.body;
        const post = await prisma.post.findUnique({
            where: { id: req.params.id },
            include: { schedule: true }
        });

        if (!post) {
            return res.status(404).json({ error: 'Post not found' });
        }

        const audience = {
            role: post.schedule.audienceRole,
            region: post.schedule.audienceRegion,
            stage: post.schedule.audienceStage
        };

        const result = await generateTargetedPost(post.topic, audience, context, postType);

        // Update post with generated content and enhanced metadata
        const updatedPost = await prisma.post.update({
            where: { id: req.params.id },
            data: {
                draftContent: result.content,
                graphicIdea: typeof result.graphicConcept === 'string'
                    ? result.graphicConcept
                    : JSON.stringify(result.graphicConcept)
                // Note: metadata is stored in memory only, not persisted to DB
            }
        });

        // Return enhanced response with workflow data
        res.json({
            ...updatedPost,
            workflowData: result.fullWorkflow ? {
                ideaIntelligence: result.ideaIntelligence,
                performancePrediction: result.performancePrediction,
                platformGuidance: result.platformGuidance
            } : null
        });
    } catch (error) {
        next(error);
    }
};

export const refineDraft = async (req, res, next) => {
    try {
        const { instruction } = req.body;
        const post = await prisma.post.findUnique({
            where: { id: req.params.id }
        });

        if (!post || !post.draftContent) {
            return res.status(400).json({ error: 'No draft content to refine' });
        }

        const refinedContent = await refinePostDraft(post.draftContent, instruction);

        const updatedPost = await prisma.post.update({
            where: { id: req.params.id },
            data: { draftContent: refinedContent }
        });

        res.json(updatedPost);
    } catch (error) {
        next(error);
    }
};

export const editPostContent = async (req, res, next) => {
    try {
        const { draftContent } = req.body;
        const post = await prisma.post.findUnique({
            where: { id: req.params.id }
        });

        if (!post) {
            return res.status(404).json({ error: 'Post not found' });
        }

        if (!post.isEditable) {
            return res.status(403).json({ error: 'Post is locked and cannot be edited' });
        }

        const updatedPost = await prisma.post.update({
            where: { id: req.params.id },
            data: { draftContent }
        });

        res.json(updatedPost);
    } catch (error) {
        next(error);
    }
};

export const repurposePost = async (req, res, next) => {
    try {
        const { platform } = req.body;
        const post = await prisma.post.findUnique({
            where: { id: req.params.id }
        });

        if (!post || !post.draftContent) {
            return res.status(400).json({ error: 'No draft content to repurpose' });
        }

        const purposedContent = await repurposeContent(post.draftContent, platform);

        // Ideally we should create a NEW post entry for the new platform, 
        // but for now we'll just return the repurposed content for the frontend to handle
        res.json({ originalId: post.id, platform, content: purposedContent });
    } catch (error) {
        next(error);
    }
};

export const generateGraphic = async (req, res, next) => {
    try {
        const { platform } = req.body;
        const post = await prisma.post.findUnique({
            where: { id: req.params.id }
        });

        if (!post) {
            return res.status(404).json({ error: 'Post not found' });
        }

        const graphicIdea = await graphicService.generateGraphicIdea(post.topic, platform || post.platform);

        // Update the post with this idea if it's the main platform, 
        // otherwise just return it
        if (!platform || platform === post.platform) {
            await prisma.post.update({
                where: { id: post.id },
                data: { graphicIdea: JSON.stringify(graphicIdea) }
            });
        }

        res.json(graphicIdea);
    } catch (error) {
        next(error);
    }
};

/**
 * STEP 6 — Cross-Platform Performance Comparison
 * Analyzes how the same content performs across different platforms
 */
export const comparePlatformPerformance = async (req, res, next) => {
    try {
        const post = await prisma.post.findUnique({
            where: { id: req.params.id }
        });

        if (!post || !post.draftContent) {
            return res.status(400).json({ error: 'No content to analyze' });
        }

        // Call AI to analyze cross-platform performance
        const { callAI } = await import('../services/aiProvider.js');

        const systemPrompt = `You are a Platform Optimization Consultant with multi-platform expertise. You analyze content performance across LinkedIn, X/Twitter, and Instagram.`;

        const userPrompt = `Analyze this content for cross-platform performance:

CONTENT:
"""
${post.draftContent}
"""

TOPIC: ${post.topic}

Compare performance across LinkedIn, X, and Instagram:

1. Predict reach and engagement for each platform
2. Identify platform-specific strengths and weaknesses
3. Analyze retention/drop-off points
4. Provide actionable improvements for each platform:
   - Hook refinement
   - Caption restructuring
   - Thumbnail/visual changes
   - Optimal timing

Return JSON:
{
  "platforms": {
    "linkedin": {
      "predictedReach": "estimate with reasoning",
      "predictedEngagement": "percentage with factors",
      "strengths": ["strength 1", "strength 2"],
      "weaknesses": ["weakness 1", "weakness 2"],
      "improvements": {
        "hook": "specific suggestion",
        "caption": "specific suggestion",
        "visual": "specific suggestion",
        "timing": "best time with reasoning"
      }
    },
    "twitter": { same structure },
    "instagram": { same structure }
  },
  "overallRecommendation": "Which platform suits this content best and why"
}`;

        const response = await callAI(systemPrompt, userPrompt);
        const cleanedResponse = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        const analysis = JSON.parse(cleanedResponse);

        res.json(analysis);
    } catch (error) {
        console.error('Platform comparison error:', error);
        next(error);
    }
};

/**
 * Generate a targeted post from content gap analysis
 */
export const generateTargetedPostFromGap = async (req, res, next) => {
    try {
        const { topic, context, type } = req.body;

        if (!topic) {
            return res.status(400).json({ error: 'Topic is required' });
        }

        // Use default audience for content gap posts
        const audience = {
            role: 'Professional',
            region: 'Global',
            stage: 'Mid-Level Professional'
        };

        // Add trend-based context to make content evergreen and trending
        const trendContext = `${context || ''}. This is a trending topic with high engagement potential. Create content that is timely, relevant, and provides unique insights that will remain valuable over time.`;

        const result = await generateTargetedPost(topic, audience, trendContext, type || 'Educational');

        // Return the generated content with proper field names
        res.json({
            success: true,
            topic,
            content: result.content || result.draftContent,
            draftContent: result.content || result.draftContent,
            graphicConcept: result.graphicConcept,
            ideaIntelligence: result.ideaIntelligence,
            performancePrediction: result.performancePrediction,
            platformGuidance: result.platformGuidance
        });
    } catch (error) {
        console.error('Targeted post generation error:', error);
        next(error);
    }
};
