import prisma from '../db/prisma.js';
import { generateTargetedPost, refinePostDraft } from '../services/claudeService.js';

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

        // Update post with generated content
        const updatedPost = await prisma.post.update({
            where: { id: req.params.id },
            data: {
                draftContent: result.content,
                graphicIdea: result.graphicConcept
            }
        });

        res.json(updatedPost);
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
