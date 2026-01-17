import prisma from '../db/prisma.js';
import { generateWeeklyPlan } from './claudeService.js';

export const createSchedule = async (audience, topics) => {
    // Generate posts using Claude
    const generatedPosts = await generateWeeklyPlan(topics, audience);

    // Create schedule with topics and posts
    const schedule = await prisma.schedule.create({
        data: {
            audienceRole: audience.role || '',
            audienceRegion: audience.region || 'US',
            audienceStage: audience.stage || 'Professional',
            topics: {
                create: topics.map((topic, index) => ({
                    text: topic.text,
                    type: topic.type,
                    orderIndex: index
                }))
            },
            posts: {
                create: generatedPosts.map(post => ({
                    day: post.day,
                    topic: post.topic,
                    intent: post.intent,
                    time: post.time,
                    reasoning: post.reasoning,
                    draftContent: post.draftContent,
                    graphicIdea: post.graphicIdea
                }))
            }
        },
        include: {
            topics: true,
            posts: true
        }
    });

    return schedule;
};

export const getSchedule = async (id) => {
    return await prisma.schedule.findUnique({
        where: { id },
        include: {
            topics: { orderBy: { orderIndex: 'asc' } },
            posts: true
        }
    });
};

export const updateSchedule = async (id, topics) => {
    // Get existing schedule
    const schedule = await prisma.schedule.findUnique({
        where: { id },
        include: { topics: true }
    });

    if (!schedule) {
        throw new Error('Schedule not found');
    }

    const audience = {
        role: schedule.audienceRole,
        region: schedule.audienceRegion,
        stage: schedule.audienceStage
    };

    // Regenerate posts
    const generatedPosts = await generateWeeklyPlan(topics, audience);

    // Update schedule
    return await prisma.schedule.update({
        where: { id },
        data: {
            topics: {
                deleteMany: {},
                create: topics.map((topic, index) => ({
                    text: topic.text,
                    type: topic.type,
                    orderIndex: index
                }))
            },
            posts: {
                deleteMany: {},
                create: generatedPosts.map(post => ({
                    day: post.day,
                    topic: post.topic,
                    intent: post.intent,
                    time: post.time,
                    reasoning: post.reasoning,
                    draftContent: post.draftContent,
                    graphicIdea: post.graphicIdea
                }))
            }
        },
        include: {
            topics: true,
            posts: true
        }
    });
};

export const deleteSchedule = async (id) => {
    return await prisma.schedule.delete({
        where: { id }
    });
};

export const finalizeSchedule = async (id) => {
    return await prisma.schedule.update({
        where: { id },
        data: {
            status: 'finalized',
            finalizedAt: new Date(),
            posts: {
                updateMany: {
                    where: {},
                    data: {
                        status: 'finalized',
                        isEditable: false
                    }
                }
            }
        },
        include: {
            topics: true,
            posts: true
        }
    });
};

export const generateNextWeek = async (id) => {
    const currentSchedule = await prisma.schedule.findUnique({
        where: { id },
        include: { topics: true }
    });

    if (!currentSchedule) {
        throw new Error('Schedule not found');
    }

    const audience = {
        role: currentSchedule.audienceRole,
        region: currentSchedule.audienceRegion,
        stage: currentSchedule.audienceStage
    };

    const topics = currentSchedule.topics.map(t => ({ text: t.text, type: t.type }));
    const generatedPosts = await generateWeeklyPlan(topics, audience);

    return await prisma.schedule.create({
        data: {
            audienceRole: currentSchedule.audienceRole,
            audienceRegion: currentSchedule.audienceRegion,
            audienceStage: currentSchedule.audienceStage,
            weekNumber: currentSchedule.weekNumber + 1,
            status: 'draft',
            topics: {
                create: currentSchedule.topics.map((topic, index) => ({
                    text: topic.text,
                    type: topic.type,
                    orderIndex: index
                }))
            },
            posts: {
                create: generatedPosts.map(post => ({
                    day: post.day,
                    topic: post.topic,
                    intent: post.intent,
                    time: post.time,
                    reasoning: post.reasoning,
                    draftContent: post.draftContent,
                    graphicIdea: post.graphicIdea
                }))
            }
        },
        include: {
            topics: true,
            posts: true
        }
    });
};
