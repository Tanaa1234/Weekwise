import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

// Initialize Gemini Client
const genAI = new GoogleGenerativeAI(API_KEY || "demo_key");

// Logic for "Reasoning" simulation in Demo mode or actual API call
export const generateWeeklyPlan = async (topics, audience) => {
    if (!API_KEY) {
        console.warn("Using Mock Data (No API Key)");
        return mockSchedule(topics, audience);
    }

    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    const prompt = `
    Role: Senior Content Strategist & Scheduler.
    Goal: Create a 7-day content schedule for LinkedIn optimized for engagement.
    
    Inputs:
    - Topics & Types: ${JSON.stringify(topics.map(t => typeof t === 'string' ? { text: t, type: 'General' } : t))}
    - Audience: ${JSON.stringify(audience)}
    
    Scheduling Heuristics (CRITICAL):
    - "Educational" / "Insight" -> Tuesday, Wednesday, Thursday (Morning).
    - "Question" / "Discussion" -> Monday, Tuesday, Wednesday (Mid-day).
    - "Opinion" / "Hot Take" -> Wednesday, Thursday, Friday (Morning).
    - "Fun" / "Culture" / "Team" / "BTS" -> Friday (Evening) or Saturday.
    - "Professional Update" -> Monday or Tuesday.
    - "Event" / "Celebration" -> Same day (1-2 hours after event) or relevant timing.
    
    Requirements:
    1. Assign one topic per day. If fewer topics than 7, repeat intelligently or add related filler.
    2. Respect the Post Type heuristics for selecting the Day and Time.
    3. "Reasoning": Explain WHY this topic fits this day/time for this audience (e.g. "Scheduled Fun post on Friday for higher PM engagement").
    
    Output Format: JSON Array of objects:
    [{
      "id": "unique_id_1",
      "day": "Day 1",
      "topic": "...",
        "intent": "...",  // The Style/Type
      "time": "...",
      "reasoning": "...",
      "draftContent": null,
      "graphicIdea": null
    }]
  `;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        // Clean code blocks if present
        const jsonStr = text.replace(/```json/g, '').replace(/```/g, '');
        return JSON.parse(jsonStr);
    } catch (error) {
        console.error("Gemini API Error:", error);
        throw error;
    }
};

export const generateTargetedPost = async (topic, audience, specificContext, postType) => {
    if (!API_KEY) return mockTargetedPost(topic, specificContext, postType);

    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    const prompt = `
    Role: Expert LinkedIn Ghostwriter.
    Task: Write a high-performing LinkedIn post.
    
    Context:
    - Topic: ${topic}
    - Audience: ${audience.role} in ${audience.region}
    - Post Style: ${postType} (e.g., Story, Case Study, Contrarian, Educational)
    - Key Information to Include: "${specificContext}"
    
    Output JSON:
    {
      "content": "...",
      "graphicConcept": "..."
    }
    `;

    try {
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const jsonStr = text.replace(/```json/g, '').replace(/```/g, '');
        return JSON.parse(jsonStr);
    } catch (error) {
        console.error("Gemini Targeted Post Error", error);
        throw error;
    }
};

export const refinePostDraft = async (originalContent, instruction, audience, postContext) => {
    if (!API_KEY) return mockRefinement(originalContent, instruction);

    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    const prompt = `
    Role: Expert Copywriter.
    Task: Rewrite the following LinkedIn post based on the user's instruction.
    
    Original Post:
    "${originalContent}"
    
    Role: You are a LinkedIn content assistant. You refine existing posts. You never generate content without an existing draft.

    TASK:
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
    - If POST is empty, respond: "No post content provided."
    `;

    try {
        const result = await model.generateContent(prompt);
        return result.response.text();
    } catch (error) {
        console.error("Gemini Refine Error", error);
        throw error;
    }
};

// --- MOCKS ---
const mockSchedule = (topicsInput, audience) => {
    // Normalize topics
    const topics = topicsInput.map(t => typeof t === 'string' ? { text: t, type: 'Educational' } : t);

    const days = [];
    const usedIndices = new Set();

    // Heuristic Slots
    // 0=Mon, 1=Tue, 2=Wed, 3=Thu, 4=Fri, 5=Sat, 6=Sun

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
        // Find a matching topic
        let bestTopicIndex = -1;

        // 1. Try to find logic match
        bestTopicIndex = topics.findIndex((t, idx) =>
            !usedIndices.has(idx) && slot.typePref.some(pref => t.type.includes(pref.split(' ')[0]))
        );

        // 2. If no match, take any unused
        if (bestTopicIndex === -1) {
            bestTopicIndex = topics.findIndex((t, idx) => !usedIndices.has(idx));
        }

        // 3. If all used, recycle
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
            resolve({
                content: `[${type} Style: ${topic}]\n\nHere is the context you provided: "${context}"\n\nThis is a mock draft generated with your specific inputs.`,
                graphicConcept: `Visual representing ${topic} in a ${type} style.`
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
