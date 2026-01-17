import Anthropic from '@anthropic-ai/sdk';
import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from '@google/generative-ai';
import OpenAI from 'openai';

// Determine which AI provider to use
const AI_PROVIDER = process.env.AI_PROVIDER || 'gemini'; // Default to Gemini for hackathon
const ANTHROPIC_KEY = process.env.ANTHROPIC_API_KEY;
const GEMINI_KEY = process.env.GEMINI_API_KEY;
const OPENAI_KEY = process.env.OPENAI_API_KEY;

// Initialize clients
const anthropic = ANTHROPIC_KEY ? new Anthropic({ apiKey: ANTHROPIC_KEY }) : null;
const gemini = GEMINI_KEY ? new GoogleGenerativeAI(GEMINI_KEY) : null;
const openai = OPENAI_KEY ? new OpenAI({ apiKey: OPENAI_KEY }) : null;

console.log('🔧 AI Provider Configuration:');
console.log('  Provider:', AI_PROVIDER);
console.log('  Anthropic Key:', ANTHROPIC_KEY ? 'Set' : 'Not set');
console.log('  Gemini Key:', GEMINI_KEY ? 'Set' : 'Not set');
console.log('  OpenAI Key:', OPENAI_KEY ? 'Set' : 'Not set');

// Gemini safety settings (optimized for content creation)
const safetySettings = [
    {
        category: HarmCategory.HARM_CATEGORY_HARASSMENT,
        threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
    },
    {
        category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
        threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
    },
    {
        category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
        threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
    },
    {
        category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
        threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
    },
];

// Universal AI call function
async function callAI(systemPrompt, userPrompt, options = {}) {
    console.log(`📡 Calling AI with provider: ${AI_PROVIDER}`);
    switch (AI_PROVIDER) {
        case 'anthropic':
            if (!anthropic) throw new Error('Anthropic API key not configured');
            const anthropicResponse = await anthropic.messages.create({
                model: "claude-sonnet-4-20250514",
                max_tokens: options.maxTokens || 2048,
                system: systemPrompt,
                messages: [{ role: "user", content: userPrompt }]
            });
            return anthropicResponse.content[0].text;

        case 'gemini':
            if (!gemini) throw new Error('Gemini API key not configured');

            // Use Gemini 2.0 Flash for 3x faster responses
            const modelName = options.useVision ? "gemini-2.0-flash-exp" : "gemini-2.0-flash-exp";
            const geminiModel = gemini.getGenerativeModel({
                model: modelName,
                safetySettings,
                generationConfig: {
                    temperature: options.temperature || 0.7,
                    topK: options.topK || 40,
                    topP: options.topP || 0.95,
                    maxOutputTokens: options.maxTokens || 2048,
                },
            });

            const geminiPrompt = `${systemPrompt}\n\n${userPrompt}`;
            const geminiResponse = await geminiModel.generateContent(geminiPrompt);
            return geminiResponse.response.text();

        case 'openai':
            if (!openai) throw new Error('OpenAI API key not configured');
            const openaiResponse = await openai.chat.completions.create({
                model: "gpt-4o-mini",
                messages: [
                    { role: "system", content: systemPrompt },
                    { role: "user", content: userPrompt }
                ],
                max_tokens: options.maxTokens || 2048,
                temperature: options.temperature || 0.7,
            });
            return openaiResponse.choices[0].message.content;

        default:
            throw new Error(`Unknown AI provider: ${AI_PROVIDER}`);
    }
}

/**
 * Multimodal AI call with image support (Gemini only)
 */
async function callAIWithImage(systemPrompt, userPrompt, imageData, mimeType = 'image/jpeg') {
    if (AI_PROVIDER !== 'gemini') {
        throw new Error('Multimodal analysis only supported with Gemini');
    }

    if (!gemini) throw new Error('Gemini API key not configured');

    const model = gemini.getGenerativeModel({
        model: "gemini-2.0-flash-exp",
        safetySettings,
    });

    const imagePart = {
        inlineData: {
            data: imageData.toString('base64'),
            mimeType,
        },
    };

    const prompt = `${systemPrompt}\n\n${userPrompt}`;
    const result = await model.generateContent([prompt, imagePart]);
    return result.response.text();
}

/**
 * Grounded generation with Google Search (Gemini only)
 * Provides real-time, up-to-date information
 */
async function callAIWithGrounding(systemPrompt, userPrompt) {
    if (AI_PROVIDER !== 'gemini') {
        // Fallback to regular call
        return callAI(systemPrompt, userPrompt);
    }

    if (!gemini) throw new Error('Gemini API key not configured');

    const model = gemini.getGenerativeModel({
        model: "gemini-2.0-flash-exp",
        safetySettings,
        tools: [{
            googleSearchRetrieval: {
                dynamicRetrievalConfig: {
                    mode: "MODE_DYNAMIC",
                    dynamicThreshold: 0.3,
                },
            },
        }],
    });

    const prompt = `${systemPrompt}\n\n${userPrompt}`;
    const result = await model.generateContent(prompt);
    return result.response.text();
}

export { callAI, callAIWithImage, callAIWithGrounding, AI_PROVIDER };

