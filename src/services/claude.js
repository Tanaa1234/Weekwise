import Anthropic from '@anthropic-ai/sdk';

const API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY;

// Initialize Anthropic Client
const anthropic = API_KEY ? new Anthropic({ apiKey: API_KEY }) : null;

/**
 * Generate a 7-day content schedule using Claude
 */
export const generateWeeklyPlan = async (topics, audience) => {
    if (!API_KEY) {
        console.warn("Using Mock Data (No API Key)");
        return mockSchedule(topics, audience);
    }

    const topicsNormalized = topics.map(t => typeof t === 'string' ? { text: t, type: 'General' } : t);

    const systemPrompt = `You are a senior content strategist specializing in LinkedIn scheduling. You create optimized 7-day content calendars based on audience insights and behavioral heuristics.`;

    const userPrompt = `Create a 7-day content schedule for LinkedIn optimized for engagement.

<topics>
${JSON.stringify(topicsNormalized, null, 2)}
</topics>

<audience>
Role: ${audience.role || 'Professional'}
Region: ${audience.region || 'US'}
Stage: ${audience.stage || 'Professional'}
</audience>

<heuristics>
- Educational/Insight: Tuesday-Thursday, Morning
- Question/Discussion: Monday-Wednesday, Mid-day
- Opinion/Hot Take: Wednesday-Friday, Morning
- Fun/Culture/Team: Friday Evening or Saturday
- Professional Update: Monday or Tuesday
- Event/Celebration: Same day, 1-2 hours after event
</heuristics>

<requirements>
1. Assign one topic per day (7 total). If fewer topics provided, repeat intelligently or add related filler.
2. Respect the Post Type heuristics for selecting Day and Time.
3. Provide "reasoning" explaining WHY this topic fits this day/time for this audience.
</requirements>

Return ONLY valid JSON matching this exact schema (no markdown, no explanations):
[{
  "id": "unique_id_1",
  "day": "Day 1 (Mon)",
  "topic": "topic text",
  "intent": "post type",
  "time": "HH:MM AM/PM",
  "reasoning": "explanation",
  "draftContent": null,
  "graphicIdea": null
}]`;

    try {
        const message = await anthropic.messages.create({
            model: "claude-sonnet-4-20250514",
            max_tokens: 2048,
            system: systemPrompt,
            messages: [{
                role: "user",
                content: userPrompt
            }]
        });

        const responseText = message.content[0].text;
        return JSON.parse(responseText);
    } catch (error) {
        console.error("Claude API Error:", error);
        throw error;
    }
};

/**
 * Generate a targeted post draft using Claude
 */
export const generateTargetedPost = async (topic, audience, specificContext, postType) => {
    if (!API_KEY) return mockTargetedPost(topic, specificContext, postType);

    const systemPrompt = `You are an expert LinkedIn ghostwriter who creates high-performing posts tailored to specific audiences and contexts.`;

    const userPrompt = `Write a high-performing LinkedIn post.

<context>
Topic: ${topic}
Audience: ${audience.role} in ${audience.region}
Post Style: ${postType}
Key Information: ${specificContext}
</context>

Return ONLY valid JSON (no markdown, no explanations):
{
  "content": "the full post text",
  "graphicConcept": "visual concept description"
}`;

    try {
        const message = await anthropic.messages.create({
            model: "claude-sonnet-4-20250514",
            max_tokens: 1024,
            system: systemPrompt,
            messages: [{
                role: "user",
                content: userPrompt
            }]
        });

        const responseText = message.content[0].text;
        return JSON.parse(responseText);
    } catch (error) {
        console.error("Claude Targeted Post Error", error);
        throw error;
    }
};

/**
 * Refine an existing post draft using Claude
 */
export const refinePostDraft = async (originalContent, instruction) => {
    if (!API_KEY) return mockRefinement(originalContent, instruction);

    const systemPrompt = `You are a LinkedIn content assistant. You refine existing posts. You never generate content without an existing draft.`;

    const userPrompt = `TASK:
Refine the LinkedIn post below.

POST:
"""
${originalContent}
"""

INSTRUCTION:
${instruction}

RULES:
- Modify ONLY the text inside POST
- Do NOT repeat the instruction
- Do NOT explain changes
- Return ONLY the refined post content
- If POST is empty, respond: "No post content provided."`;

    try {
        const message = await anthropic.messages.create({
            model: "claude-sonnet-4-20250514",
            max_tokens: 1024,
            system: systemPrompt,
            messages: [{
                role: "user",
                content: userPrompt
            }]
        });

        return message.content[0].text;
    } catch (error) {
        console.error("Claude Refine Error", error);
        throw error;
    }
};

// --- MOCKS ---
const mockSchedule = (topicsInput, audience) => {
    const topics = topicsInput.map(t => typeof t === 'string' ? { text: t, type: 'Educational' } : t);

    const usedIndices = new Set();

    const slots = [
        { day: "Day 1 (Mon)", typePref: ["Professional", "Question"] },
        { day: "Day 2 (Tue)", typePref: ["Educational", "Professional"] },
        { day: "Day 3 (Wed)", typePref: ["Educational", "Opinion", "Question"] },
        { day: "Day 4 (Thu)", typePref: ["Educational", "Opinion"] },
        { day: "Day 5 (Fri)", typePref: ["Fun / Culture", "Opinion"] },
        { day: "Day 6 (Sat)", typePref: ["Fun / Culture", "Event", "Behind-the-scenes"] },
        { day: "Day 7 (Sun)", typePref: ["Personal Story", "Opinion"] }
    ];

    return slots.map((slot, i) => {
        let bestTopicIndex = topics.findIndex((t, idx) =>
            !usedIndices.has(idx) && slot.typePref.some(pref => t.type.includes(pref.split(' ')[0]))
        );

        if (bestTopicIndex === -1) {
            bestTopicIndex = topics.findIndex((t, idx) => !usedIndices.has(idx));
        }

        if (bestTopicIndex === -1) {
            bestTopicIndex = i % topics.length;
        } else {
            usedIndices.add(bestTopicIndex);
        }

        const selected = topics[bestTopicIndex];

        return {
            id: `mock_id_${i}`,
            day: slot.day,
            topic: selected.text,
            intent: selected.type,
            time: slot.day.includes("Fri") ? "05:00 PM" : "09:00 AM",
            reasoning: `Scheduled ${selected.type} post on ${slot.day} to align with behavioral patterns.`,
            draftContent: null,
            graphicIdea: null
        };
    });
};

const mockTargetedPost = (topic, context, type) => {
    return new Promise(resolve => {
        setTimeout(() => {
            let content = '';

            // Generate realistic content based on post type
            switch (type) {
                case 'Educational':
                    content = `📚 Let's talk about ${topic}\n\n${context}\n\nHere are 3 key takeaways:\n\n1️⃣ Understanding the fundamentals is crucial\n2️⃣ Real-world application drives results\n3️⃣ Continuous learning keeps you ahead\n\nWhat's your experience with this? Drop a comment below! 👇`;
                    break;

                case 'Story':
                    content = `I'll never forget when I first encountered ${topic}.\n\n${context}\n\nIt taught me that success isn't just about knowledge—it's about execution.\n\nWhat's a lesson you've learned the hard way? 💭`;
                    break;

                case 'Case Study':
                    content = `📊 Real Results: ${topic}\n\n${context}\n\nThe impact?\n✅ Measurable improvement\n✅ Scalable solution\n✅ Proven methodology\n\nWant to know how we did it? Let's connect.`;
                    break;

                case 'Contrarian':
                    content = `Unpopular opinion about ${topic}:\n\n${context}\n\nEveryone's doing it the traditional way. But what if there's a better approach?\n\nAgree or disagree? Let's debate in the comments. 🔥`;
                    break;

                case 'Question':
                    content = `Quick question about ${topic}:\n\n${context}\n\nI'm curious to hear your thoughts on this.\n\nDrop your answer in the comments! 👇`;
                    break;

                case 'Fun / Culture':
                    content = `🎉 ${topic}\n\n${context}\n\nMoments like these remind us why we do what we do.\n\nShout out to the amazing team! 🙌\n\n#TeamCulture #WorkLifeBalance`;
                    break;

                case 'Opinion':
                    content = `Here's what I think about ${topic}:\n\n${context}\n\nThis isn't just theory—it's based on real experience.\n\nWhat's your take? 💬`;
                    break;

                default:
                    content = `Thoughts on ${topic}:\n\n${context}\n\nThis is something worth discussing.\n\nWhat do you think? Share your perspective below.`;
            }

            resolve({
                content: content,
                graphicConcept: `Eye-catching visual featuring ${topic} with modern, professional design elements. Use brand colors and clean typography.`
            });
        }, 1500);
    });
};

const mockRefinement = (content, instruction) => {
    return new Promise(resolve => {
        setTimeout(() => {
            resolve(`[Refined: ${instruction}]\n\n${content}\n\n(Values amplified for LinkedIn)`);
        }, 1000);
    });
};
