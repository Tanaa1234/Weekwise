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
        'United States': { window: 'Tue-Thu 8-10 AM / 12-1 PM (EST/PST)', timezone: 'America/New_York', offset: -5 },
        'United Kingdom': { window: 'Tue-Thu 8-9 AM / 12 PM (GMT)', timezone: 'Europe/London', offset: 0 },
        'Europe': { window: 'Tue-Thu 8-10 AM (CET)', timezone: 'Europe/Paris', offset: 1 },
        'India': { window: 'Mon-Fri 9-11 AM / 7-9 PM (IST)', timezone: 'Asia/Kolkata', offset: 5.5 },
        'Asia Pacific': { window: 'Tue-Thu Morning local', timezone: 'Asia/Singapore', offset: 8 },
        'Middle East': { window: 'Sun-Thu 9-11 AM (GST)', timezone: 'Asia/Dubai', offset: 4 },
        'Latin America': { window: 'Tue-Thu 10 AM-12 PM (BRT)', timezone: 'America/Sao_Paulo', offset: -3 },
        'Global': { window: 'Tue-Thu Overlapping business hours', timezone: 'UTC', offset: 0 }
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

/**
 * Convert time window string to specific time based on region
 */
function convertToRegionalTime(timeWindow, region, dayIndex) {
    const regionData = SMART_RULES.regions[region] || SMART_RULES.regions['United States'];

    // Time slot variations for better distribution
    const timeSlots = {
        'Early Morning': ['7:00 AM', '7:30 AM', '8:00 AM', '8:30 AM'],
        'Morning': ['9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM'],
        'Late Morning': ['10:30 AM', '11:00 AM', '11:30 AM'],
        'Mid-day': ['12:00 PM', '12:30 PM', '1:00 PM', '1:30 PM'],
        'Midday': ['12:00 PM', '12:30 PM', '1:00 PM', '1:30 PM'],
        'Afternoon': ['2:00 PM', '2:30 PM', '3:00 PM', '3:30 PM'],
        'Evening': ['6:00 PM', '6:30 PM', '7:00 PM', '7:30 PM'],
        'Night': ['8:00 PM', '8:30 PM', '9:00 PM'],
    };

    // Find matching time slot
    for (const [slot, times] of Object.entries(timeSlots)) {
        if (timeWindow.includes(slot)) {
            // Use day index to vary times across the week
            return times[dayIndex % times.length];
        }
    }

    // Default fallback based on day
    const defaultTimes = ['9:00 AM', '10:00 AM', '12:00 PM', '2:00 PM', '4:00 PM', '6:00 PM', '7:00 PM'];
    return defaultTimes[dayIndex % defaultTimes.length];
}

export const generateWeeklyPlan = async (topics, audience) => {
    if (!hasAI) {
        console.warn('No AI provider configured - using mock data');
        return mockGenerateWeeklyPlan(topics, audience);
    }

    const topicsNormalized = topics.map(t => typeof t === 'string' ? { text: t, type: 'General' } : t);

    // Extract applicable rules based on audience
    const roleRule = SMART_RULES.roles[audience.role] || SMART_RULES.roles['CEO / Founder']; // Default fallback
    const regionData = SMART_RULES.regions[audience.region] || SMART_RULES.regions['United States'];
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
   - Window: ${regionData.window}
   - Timezone: ${regionData.timezone}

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

// Style Templates for different post types
const STYLE_TEMPLATES = {
    'Educational': `
1. VALUE (Clear promise):
   "Here's how to [Action] avoiding [Pain]:"

2. STEPS (Actionable & concise):
   "1. Step One
    2. Step Two
    3. Step Three"

3. INSIGHT (The 'Aha' moment):
   "The mistake most people make is X.
   The fix is Y."

4. TAKEAWAY (Summary):
   "Bottom line: [Core lesson]."`,

    'Story': `
1. HOOK (The conflict):
   "I made a mistake that cost me [X].
   Here's what happened."

2. JOURNEY (The struggle):
   "I tried A.
   I tried B.
   Nothing worked."

3. TURNING POINT (The realization):
   "Then I realized..."

4. LESSON (The moral):
   "Success isn't about X.
   It's about Y."`,

    'Case Study': `
1. RESULT (The outcome):
   "How we turned [X] into [Y] in [Time]."

2. PROBLEM (The barrier):
   "We were stuck at [metric].
   The old way wasn't working."

3. SOLUTION (The fix):
   "We shifted focus to [Strategy].
   Here's the breakdown:
   • Action 1
   • Action 2"

4. METRICS (The proof):
   "Result: +X% increase in [Metric]."`,

    'Contrarian': `
1. OPINION (The hot take):
   "Stop doing [Popular Thing].
   It's killing your [Result]."

2. ARGUMENT (The why):
   "Everyone says X.
   But the data shows Y."

3. EVIDENCE (The proof):
   "When you focus on X, you lose Z."

4. CHALLENGE (The call out):
   "Are you brave enough to try [Alternative]?"`,

    'Listicle': `
1. TITLE (The collection):
   "5 tools to 10x your [Result]:"

2. LIST (The items - succinct):
   "1. [Tool/Tip 1]: [Benefit]
    2. [Tool/Tip 2]: [Benefit]
    3. [Tool/Tip 3]: [Benefit]
    4. [Tool/Tip 4]: [Benefit]
    5. [Tool/Tip 5]: [Benefit]"

3. SUMMARY (The best one):
   "If you only pick one, start with #3."`,

    'Default': `
1. HOOK (Contrast):
   "Most teams know the names.
   Few see the map."

2. EMPATHY (Connection):
   "Do you ever feel like..."

3. INSIGHT (The shift):
   "Maybe it's not about X.
   It's about Y."

4. VALUE (The dots):
   "This connects the dots:
    • Point 1
    • Point 2"

5. CLOSE (Action):
   "Once you see it, it makes sense."`
};

export const generateTargetedPost = async (topic, audience, specificContext, postType) => {
    if (!hasAI) {
        return mockTargetedPost(topic, specificContext, postType);
    }

    const systemPrompt = `You are Weekwise AI, operating as a team of domain experts executing a full content workflow.`;

    // Select the best template or fall back to Default
    const selectedTemplate = STYLE_TEMPLATES[postType] || STYLE_TEMPLATES['Default'];

    const userPrompt = `Execute the complete Weekwise expert workflow for this content idea.

<input>
Topic: ${topic}
Audience: ${audience.role} in ${audience.region} (${audience.stage})
Post Style: ${postType}
Key Context: ${specificContext}
</input>

────────────────────────────────
STEP 1 — IDEA INTELLIGENCE
ROLE: Senior Content Strategist (20+ years)

Extract and define:
- Core idea (the ONE message)
- Emotional trigger (what feeling drives sharing?)
- Intended audience reaction (what should they think/do?)
- Strategic differentiation (why THIS angle matters now)

Make the idea sharp, audience-relevant, and differentiated.

────────────────────────────────
STEP 2 — CONTENT CREATION
ROLE: CMO at Fortune 500 company (20+ years)

Structure: ${selectedTemplate}

Create executive-level content that:
- Opens with unexpected insight or bold contrarian statement
- Uses specific examples, data, frameworks (be concrete)
- Shows pattern recognition from deep experience
- Challenges conventional wisdom strategically
- Uses industry-specific terminology naturally
- Feels like exclusive insider knowledge
- Varies voice and energy based on message
- NO generic phrases ("game-changer", "unlock potential")
- Short, punchy lines (max 10-12 words per line)
- Ends with thought-provoking question or challenge

────────────────────────────────
STEP 3 — GRAPHIC DESIGN
ROLE: Senior Graphic Designer at global MNC (25+ years)

Design concept for:
1. LinkedIn carousel (multi-slide breakdown)
2. Single banner/cover image
3. High-CTR thumbnail

Apply expert principles:
- Strong visual hierarchy
- Intentional whitespace (30-40% of space)
- Typography weight for emphasis (bold headers, light body)
- Color contrast aligned with emotion
- Clear focal point per visual
- Message communicates WITHOUT caption

Ensure visuals amplify the idea, not just decorate.

────────────────────────────────
STEP 4 — THUMBNAIL OPTIMIZATION
ROLE: Performance Creative Director (15+ years in growth)

Create scroll-stopping thumbnail:
- ONE clear promise
- ONE dominant focal element
- ONE emotional trigger
- Instant readability (under 1 second)
- Mobile-optimized
- Removes anything weakening clarity

────────────────────────────────
STEP 5 — PERFORMANCE PREDICTION
ROLE: Senior Data & Growth Analyst (10+ years)

Predict:
- Expected engagement rate and reach
- Why this content will succeed/fail
- Content pattern analysis
- Optimal posting time
- Risk factors

Base predictions on content psychology, timing, and audience match.

────────────────────────────────

OUTPUT FORMAT (JSON):
{
  "content": "Complete post text (executive-level, varied voice, ${postType} structure)",
  
  "ideaIntelligence": {
    "coreIdea": "The ONE central message",
    "emotionalTrigger": "Primary emotion driving engagement",
    "audienceReaction": "Intended thought/action",
    "differentiation": "Why this angle matters now"
  },
  
  "graphicConcept": {
    "carousel": {
      "title": "Carousel main title",
      "description": "Visual flow and slide-by-slide breakdown",
      "slides": ["Slide 1 concept", "Slide 2 concept", "..."],
      "designPrinciples": "Hierarchy, whitespace, color strategy"
    },
    "banner": {
      "title": "Single image title",
      "description": "Focal point, typography, color emotion",
      "visualHierarchy": "What the eye sees first/second/third"
    },
    "thumbnail": {
      "title": "Scroll-stopping thumbnail",
      "description": "Single promise, dominant element, clarity under 1 second",
      "focalElement": "The one thing that grabs attention"
    }
  },
  
  "performancePrediction": {
    "expectedEngagement": "Percentage estimate with reasoning",
    "expectedReach": "Reach estimate with factors",
    "successFactors": ["Factor 1", "Factor 2", "..."],
    "riskFactors": ["Risk 1", "Risk 2", "..."],
    "optimalPostTime": "Best time with reasoning"
  },
  
  "platformGuidance": {
    "linkedin": "LinkedIn-specific optimization notes",
    "twitter": "X/Twitter adaptation strategy",
    "instagram": "Instagram visual/caption approach"
  }
}`;

    const response = await callAI(systemPrompt, userPrompt);
    const cleanedResponse = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

    try {
        const result = JSON.parse(cleanedResponse);

        // Return in format expected by existing code, but store extended data
        return {
            content: result.content,
            graphicConcept: JSON.stringify(result.graphicConcept || {}),
            ideaIntelligence: result.ideaIntelligence,
            performancePrediction: result.performancePrediction,
            platformGuidance: result.platformGuidance,
            fullWorkflow: result
        };
    } catch (e) {
        console.error('Failed to parse enhanced workflow response:', e);
        // Fallback to simple format
        return {
            content: cleanedResponse,
            graphicConcept: "Expert visual concept with strong hierarchy and emotional resonance"
        };
    }
};

export const refinePostDraft = async (originalContent, instruction) => {
    if (!hasAI) {
        return mockRefinement(originalContent, instruction);
    }

    const systemPrompt = `You are Wiz, an elite content strategist with 20+ years of marketing leadership experience. You refine posts with the precision of a seasoned CMO—maintaining strategic depth while executing the user's specific instructions. You never dilute the expertise or make content generic.`;

    const userPrompt = `TASK:
Refine this executive-level LinkedIn post based on the user's instruction.

POST:
"""
${originalContent}
"""

USER INSTRUCTION:
"${instruction}"

EXPERT REFINEMENT RULES:
1. Execute the instruction precisely while maintaining executive-level sophistication
2. Keep the insider knowledge, specific examples, and expert perspective
3. Maintain the distinctive voice and authority
4. If shortening: cut fluff but keep concrete details and insights
5. If adding elements: match the existing level of specificity and expertise
6. Preserve any data points, frameworks, or unique angles
7. Keep the post feeling fresh and distinct—avoid generic marketing speak
8. Short, punchy lines (max 10-12 words per line) unless instruction says otherwise
9. Return ONLY the refined post content, nothing else

COMMON INSTRUCTIONS INTERPRETED:
- "Make it shorter" → Cut length by 40%, keep all key insights and specific examples
- "More professional" → Elevate language, remove casual elements, keep authority
- "Add a question" → End with a thought-provoking, strategic question
- "More emojis" → Add sparingly and strategically, maintain sophistication
- "Add urgency" → Use time-sensitive language without losing credibility
- "Simplify" → Clarify without dumbing down; maintain insight depth
- "Make it bolder" → Amplify contrarian or provocative angles
- Custom instructions → Execute exactly while preserving expert quality

OUTPUT FORMAT:
Return ONLY the refined post text. No explanations, no meta-commentary, no introduction.

Return ONLY the refined post content:`;

    const response = await callAI(systemPrompt, userPrompt);
    return response;
};

// --- MOCKS ---
const mockGenerateWeeklyPlan = (topicsInput, audience) => {
    const topics = topicsInput.map(t => typeof t === 'string' ? { text: t, type: 'Educational' } : t);

    // Extract applicable rules based on audience
    const roleRule = SMART_RULES.roles[audience.role] || SMART_RULES.roles['CEO / Founder'];
    const regionData = SMART_RULES.regions[audience.region] || SMART_RULES.regions['United States'];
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

        // Generate specific posting time using the new conversion function
        const timeWindow = roleRule.time;
        const intent = selected.type;
        const specificTime = convertToRegionalTime(timeWindow, audience.region, i);

        return {
            id: `mock_id_${i}`,
            day: slot.day,
            topic: selected.text,
            intent: intent,
            time: specificTime,
            reasoning: `Scheduled ${intent} on ${slot.day} at ${specificTime} to optimize for ${audience.role} (${roleRule.reason}). Aligns with ${audience.region} peak hours (${regionData.window}).`,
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
