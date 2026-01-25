import { callAI } from './aiProvider.js';
import prisma from '../db/prisma.js';

// Check if any AI provider is configured
const hasAI = process.env.ANTHROPIC_API_KEY || process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY;

// Smart Scheduling Rules based on User's Best Practices
const SMART_RULES = {
    roles: {
        'CEO / Founder': { content: 'Opinion, Strategy, Vision', days: 'Tue-Thu', time: 'Early Morning (7-9 AM)', reason: 'Leadership mindset' },
        'Product Manager': { content: 'Case studies, How-to', days: 'Tue-Thu', time: 'Morning', reason: 'Planning & analysis' },
        'Software Engineer': { content: 'Educational, Technical', days: 'Mon-Wed', time: 'Late Morning', reason: 'Focus windows' },
        'Marketing Professional': { content: 'Trends, Frameworks', days: 'Wed-Fri', time: 'Mid-day', reason: 'High engagement' },
        'Sales Professional': { content: 'Stories, Wins, Tips', days: 'Tue-Thu', time: 'Mid-day', reason: 'Conversational' },
        'Designer': { content: 'Visual, BTS, Process', days: 'Wed-Fri', time: 'Evening', reason: 'Creative browsing' },
        'Data Scientist': { content: 'Insights, Research', days: 'Tue-Thu', time: 'Morning', reason: 'Deep focus' },
        'HR / Recruiter': { content: 'Culture, Hiring', days: 'Mon-Wed', time: 'Mid-day', reason: 'Engagement driven' },
        'Consultant': { content: 'Thought leadership', days: 'Tue-Thu', time: 'Morning', reason: 'Authority building' },
        'Entrepreneur': { content: 'Story + Lessons', days: 'Wed-Fri', time: 'Morning', reason: 'Relatable narratives' }
    },
    regions: {
        'United States': 'Tue-Thu 8-10 AM / 12-1 PM (EST/PST)',
        'United Kingdom': 'Tue-Thu 8-9 AM / 12 PM (GMT)',
        'Europe': 'Tue-Thu 8-10 AM (CET)',
        'India': 'Mon-Fri 9-11 AM / 7-9 PM (IST)',
        'Asia Pacific': 'Tue-Thu Morning local',
        'Middle East': 'Sun-Thu 9-11 AM (GST)',
        'Latin America': 'Tue-Thu 10 AM-12 PM (BRT)',
        'Global': 'Tue-Thu Overlapping business hours'
    },
    stages: {
        'Student / Entry-Level': { content: 'Questions, Learning', time: 'Evening', reason: 'Exploration mindset' },
        'Mid-Level Professional': { content: 'How-to, Growth', time: 'Morning', reason: 'Skill building' },
        'Senior Professional': { content: 'Insights, Strategy', time: 'Morning', reason: 'Authority & focus' },
        'Leadership / Executive': { content: 'Opinion, Vision', time: 'Early Morning', reason: 'Decision windows' },
        'Career Changer': { content: 'Stories, Advice', time: 'Evening', reason: 'Motivation driven' }
    },
    postTypes: {
        'Educational': 'Tue-Thu, Morning (8-10 AM)',
        'Question': 'Mon-Wed, Mid-day (12-2 PM)',
        'Opinion': 'Wed-Fri, Morning (9-11 AM)',
        'Fun / Culture': 'Fri, Evening (6-8 PM)',
        'Team / Party': 'Fri-Sat, Evening',
        'Event': 'Same day, 1-2 hrs after event'
    }
};

export const generateWeeklyPlan = async (topics, audience) => {
    if (!hasAI) {
        console.warn('No AI provider configured - using mock data');
        return mockGenerateWeeklyPlan(topics, audience);
    }

    const topicsNormalized = topics.map(t => typeof t === 'string' ? { text: t, type: 'General' } : t);

    // Extract applicable rules based on audience
    const roleRule = SMART_RULES.roles[audience.role] || SMART_RULES.roles['CEO / Founder']; // Default fallback
    const regionRule = SMART_RULES.regions[audience.region] || SMART_RULES.regions['United States'];
    const stageRule = SMART_RULES.stages[audience.stage] || SMART_RULES.stages['Mid-Level Professional'];

    const systemPrompt = `You are a senior content strategist specializing in LinkedIn scheduling. You create highly targeted content schedules that strictly follow data-backed posting windows.`;

    const userPrompt = `Create a 7-day content schedule for LinkedIn optimized for maximum engagement.

<topics>
${JSON.stringify(topicsNormalized, null, 2)}
</topics>

<audience_profile>
Target: ${audience.role} in ${audience.region} (${audience.stage})
Psychology: ${roleRule.reason} | ${stageRule.reason}
Best Content Styles: ${roleRule.content}
</audience_profile>

<smart_scheduling_rules>
CRITICAL: Use these exact time windows for this specific audience.

1. **Role-Based Best Times**: 
   - Role: ${audience.role}
   - Best Days: ${roleRule.days}
   - Best Time: ${roleRule.time}

2. **Regional Windows** (${audience.region}):
   - Window: ${regionRule}

3. **Career Stage Adjustment** (${audience.stage}):
   - Preference: ${stageRule.time} (${stageRule.reason})

4. **Post Type Defaults** (Override only if Role/Region rules strongly disagree):
   - Educational: Tue-Thu, Morning
   - Question: Mon-Wed, Mid-day
   - Opinion: Wed-Fri, Morning
   - Fun/Culture: Fri Evening
</smart_scheduling_rules>

<requirements>
1. **Prioritize the "Role-Based Best Times"** for high-value content (Opinion, Strategic, Educational).
2. Use "Regional Windows" to convert generic times (e.g., "Morning") into specific hours like "09:00 AM".
3. Assign one topic per day (7 total).
4. The "reasoning" field MUST explain specifically WHY this time was chosen (e.g., "Tuesday 8AM chosen because CEOs are active in Early Morning").
</requirements>

Return ONLY valid JSON (no markdown):
[{
  "id": "unique_id",
  "day": "Day 1 (Mon)",
  "topic": "text",
  "intent": "type",
  "time": "HH:MM AM/PM",
  "reasoning": "data-backed explanation",
  "draftContent": null,
  "graphicIdea": null
}]`;

    const response = await callAI(systemPrompt, userPrompt);
    // Clean up markdown code blocks that some AI providers add
    const cleanedResponse = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(cleanedResponse);
};

export const generateTargetedPost = async (topic, audience, specificContext, postType) => {
    if (!hasAI) {
        return mockTargetedPost(topic, specificContext, postType);
    }

    const systemPrompt = `You are an expert LinkedIn ghostwriter who writes in a distinctive, high-impact style.`;

    const userPrompt = `Write a high-performing LinkedIn post that stops the scroll.

<context>
Topic: ${topic}
Audience: ${audience.role} in ${audience.region}
Post Style: ${postType}
Key Information: ${specificContext}
</context>

<writing_style>
CRITICAL: Use this exact writing pattern:

1. HOOK (2 short lines that create contrast):
   "Most teams know the names.
   Few see the map."

2. EMPATHY (connect with reader's pain):
   "Do you ever feel like you know X…
   but something still doesn't fully click?"

3. PATTERN (show the cycle they're stuck in):
   "You do A.
   You do B.
   You add more C.
   And yet D keeps happening."

4. REFRAME (shift perspective):
   "Maybe it's not about X.
   Maybe it's about Y."

5. INSIGHT (reveal the connection):
   "Show how things connect:
   from A → to B → to C → to D."

6. EXPAND (go beyond the obvious):
   "X goes beyond Y.
   Y is part of the picture, not the whole map."

7. CONTRAST (show what others miss):
   "Most teams do X.
   Attackers/Winners don't."

8. VALUE (what they'll learn):
   "This [content] connects the dots:
    • Point 1
    • Point 2
    • Point 3
    • Point 4
    • Point 5"

9. CLOSE (simple CTA):
   "Once you see it end-to-end, it makes sense.
   👉 [Action]. [Link placeholder]."

10. HASHTAGS (3-5 relevant):
    #Topic #Industry #Strategy

RULES:
- Short lines (max 10-12 words)
- No fluff or filler
- Create contrast and tension
- Use "→" for flow
- Use "•" for lists
- One idea per line
- White space is power
- End with clarity, not hype
</writing_style>

Return ONLY valid JSON:
{
  "content": "the full post text in the style above",
  "graphicConcept": "visual concept matching the metaphor used (e.g., 'Map-style graphic showing MITRE frameworks as interconnected territories with a red path showing attack flow')"
}`;

    const response = await callAI(systemPrompt, userPrompt);
    const cleanedResponse = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(cleanedResponse);
};

export const refinePostDraft = async (originalContent, instruction) => {
    if (!hasAI) {
        return mockRefinement(originalContent, instruction);
    }

    const systemPrompt = `You are Wiz, a LinkedIn content refinement assistant. You modify posts based on user instructions while maintaining the core message and distinctive writing style.`;

    const userPrompt = `TASK:
Refine the LinkedIn post below based on the user's instruction.

POST:
"""
${originalContent}
"""

USER INSTRUCTION:
"${instruction}"

RULES:
1. Modify ONLY the post content based on the instruction
2. Maintain the short, punchy line style (max 10-12 words per line)
3. Keep the core message and key points
4. Do NOT add explanations or meta-commentary
5. Do NOT repeat the instruction in the output
6. Return ONLY the refined post content, nothing else

COMMON INSTRUCTIONS:
- "Make it shorter" → Cut to 60% length, keep impact
- "More professional" → Remove emojis, formal tone
- "Add a question" → End with engagement question
- "More emojis" → Add relevant emojis throughout
- "Add urgency" → Add time-sensitive language
- "Simplify" → Use simpler words, shorter sentences
- Custom instructions → Follow exactly as stated

Return ONLY the refined post content:`;

    const response = await callAI(systemPrompt, userPrompt);
    return response;
};

// --- MOCKS ---
const mockGenerateWeeklyPlan = (topicsInput, audience) => {
    const topics = topicsInput.map(t => typeof t === 'string' ? { text: t, type: 'Educational' } : t);

    // Extract applicable rules based on audience
    const roleRule = SMART_RULES.roles[audience.role] || SMART_RULES.roles['CEO / Founder'];
    const regionRule = SMART_RULES.regions[audience.region] || SMART_RULES.regions['United States'];
    const stageRule = SMART_RULES.stages[audience.stage] || SMART_RULES.stages['Mid-Level Professional'];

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

        // Combine rules for reasoning
        const timeWindow = roleRule.time;
        const intent = selected.type;

        return {
            id: `mock_id_${i}`,
            day: slot.day,
            topic: selected.text,
            intent: intent,
            time: timeWindow, // Use the role-based best time
            reasoning: `Scheduled ${intent} on ${slot.day} at ${timeWindow} to optimized for ${audience.role} (${roleRule.reason}). Aligns with ${audience.region} peak hours.`,
            draftContent: null,
            graphicIdea: null
        };
    });
};

const mockTargetedPost = (topic, context, type) => {
    let content = '';
    let graphicConcept = '';

    switch (type) {
        case 'Educational':
            content = `📚 Let's talk about ${topic}\n\n${context}\n\nHere are 3 key takeaways:\n\n1️⃣ Understanding the fundamentals is crucial\n2️⃣ Real-world application drives results\n3️⃣ Continuous learning keeps you ahead\n\nWhat's your experience with this? Drop a comment below! 👇`;
            graphicConcept = `Infographic-style visual with 3 numbered sections highlighting key points about ${topic}. Use clean icons, modern typography, and a gradient background in brand colors.`;
            break;
        case 'Story':
            content = `I'll never forget when I first encountered ${topic}.\n\n${context}\n\nIt taught me that success isn't just about knowledge—it's about execution.\n\nWhat's a lesson you've learned the hard way? 💭`;
            graphicConcept = `Personal photo or illustration showing a journey/timeline related to ${topic}. Warm, authentic feel with candid imagery and subtle text overlay.`;
            break;
        case 'Case Study':
            content = `📊 Real Results: ${topic}\n\n${context}\n\nThe impact?\n✅ Measurable improvement\n✅ Scalable solution\n✅ Proven methodology\n\nWant to know how we did it? Let's connect.`;
            graphicConcept = `Data visualization showing before/after metrics for ${topic}. Include charts, percentage improvements, and professional color scheme with emphasis on results.`;
            break;
        case 'Contrarian':
            content = `Unpopular opinion about ${topic}:\n\n${context}\n\nEveryone's doing it the traditional way. But what if there's a better approach?\n\nAgree or disagree? Let's debate in the comments. 🔥`;
            graphicConcept = `Bold, attention-grabbing design with contrasting elements representing traditional vs. new approach to ${topic}. Use striking colors and provocative imagery.`;
            break;
        case 'Question':
            content = `Quick question about ${topic}:\n\n${context}\n\nI'm curious to hear your thoughts on this.\n\nDrop your answer in the comments! 👇`;
            graphicConcept = `Simple, clean design with a large question mark or thought bubble featuring ${topic}. Minimal text, inviting colors, focus on engagement.`;
            break;
        case 'Fun / Culture':
            content = `🎉 ${topic}\n\n${context}\n\nMoments like these remind us why we do what we do.\n\nShout out to the amazing team! 🙌\n\n#TeamCulture #WorkLifeBalance`;
            graphicConcept = `Vibrant, energetic photo collage of team moments related to ${topic}. Bright colors, candid shots, celebratory mood with confetti or festive elements.`;
            break;
        case 'Opinion':
            content = `Here's what I think about ${topic}:\n\n${context}\n\nThis isn't just theory—it's based on real experience.\n\nWhat's your take? 💬`;
            graphicConcept = `Professional headshot or portrait with quote overlay about ${topic}. Strong typography, authoritative color palette, emphasis on credibility.`;
            break;
        case 'Listicle':
            content = `Top insights about ${topic}:\n\n${context}\n\nHere's what you need to know:\n\n1. First key point\n2. Second key point\n3. Third key point\n\nWhich resonates most with you?`;
            graphicConcept = `Numbered list design with icons for each point about ${topic}. Scannable layout, consistent visual hierarchy, engaging color blocks.`;
            break;
        case 'How-to':
            content = `How to master ${topic}:\n\n${context}\n\nFollow these steps:\n\n→ Step 1: Start here\n→ Step 2: Build on it\n→ Step 3: Perfect it\n\nSave this for later!`;
            graphicConcept = `Step-by-step visual guide for ${topic}. Use arrows, numbered steps, process flow diagram with clear progression and actionable imagery.`;
            break;
        default:
            content = `Thoughts on ${topic}:\n\n${context}\n\nThis is something worth discussing.\n\nWhat do you think? Share your perspective below.`;
            graphicConcept = `Modern, minimalist design featuring ${topic} with clean typography and professional imagery. Balanced composition with brand-appropriate colors.`;
    }

    return {
        content: content,
        graphicConcept: graphicConcept
    };
};

const mockRefinement = (content, instruction) => {
    const lowerInstruction = instruction.toLowerCase();

    // Make it shorter
    if (lowerInstruction.includes('shorter') || lowerInstruction.includes('concise') || lowerInstruction.includes('brief')) {
        const lines = content.split('\n').filter(line => line.trim());
        // Keep first 60% of lines
        const shortened = lines.slice(0, Math.ceil(lines.length * 0.6)).join('\n');
        return shortened + '\n\nWhat are your thoughts?';
    }

    // Make it more professional
    if (lowerInstruction.includes('professional') || lowerInstruction.includes('formal')) {
        return content
            .replace(/🎉|🔥|💭|👇|🙌/g, '') // Remove emojis
            .replace(/!/g, '.') // Replace exclamation marks
            .replace(/What's your/g, 'What is your')
            .replace(/Let's/g, 'Let us')
            .replace(/Here's/g, 'Here is')
            .trim();
    }

    // Add a question
    if (lowerInstruction.includes('question') || lowerInstruction.includes('engagement')) {
        if (!content.includes('?')) {
            return content + '\n\nWhat has been your experience with this? I\'d love to hear your perspective in the comments.';
        }
        return content;
    }

    // Add more emojis
    if (lowerInstruction.includes('emoji') || lowerInstruction.includes('fun')) {
        return content
            .replace(/\n\n/g, ' ✨\n\n')
            .replace(/\./g, '. 💡')
            .replace(/\?/g, '? 🤔');
    }

    // Make it longer / add more detail
    if (lowerInstruction.includes('longer') || lowerInstruction.includes('detail') || lowerInstruction.includes('expand')) {
        const expanded = content + '\n\nHere\'s why this matters:\n\nIn today\'s fast-paced environment, understanding these nuances can make the difference between success and mediocrity. The key is to stay focused on what truly drives results.\n\nWhat strategies have worked for you?';
        return expanded;
    }

    // Default: slight improvement
    return content.replace(/\n\n/g, '\n\n💡 ') + '\n\n---\nThoughts? Let me know below! 👇';
};
