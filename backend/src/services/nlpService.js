import { callAI } from './aiProvider.js';
import { getCacheKey, getCached, setCached } from './cacheService.js';

console.log('✅ Using Gemini API for NLP analysis');

/**
 * Advanced sentiment analysis using Gemini
 * More accurate and contextual than keyword-based analysis
 */
export async function analyzeSentiment(text) {
    // Check cache first
    const cacheKey = getCacheKey('nlp-sentiment', text);
    const cached = getCached(cacheKey);
    if (cached) return cached;

    try {
        const systemPrompt = "You are a sentiment analysis expert.";
        const userPrompt = `Analyze the sentiment of this text and provide a detailed assessment.

Text: "${text}"

Return ONLY valid JSON (no markdown):
{
  "sentiment": "positive|negative|neutral",
  "score": -100 to 100 (negative to positive),
  "magnitude": 0-10 (emotional intensity),
  "confidence": 0-100
}`;

        const result = await callAI(systemPrompt, userPrompt);
        const cleaned = result.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        const parsed = JSON.parse(cleaned);

        setCached(cacheKey, parsed, 3600);
        return parsed;
    } catch (error) {
        console.error('Sentiment analysis error:', error);
        return {
            sentiment: 'neutral',
            score: 0,
            magnitude: 0,
            confidence: 0,
            error: error.message,
        };
    }
}

/**
 * Extract entities (people, organizations, locations, etc.) using Gemini
 */
export async function extractEntities(text) {
    // Check cache first
    const cacheKey = getCacheKey('nlp-entities', text);
    const cached = getCached(cacheKey);
    if (cached) return cached;

    try {
        const systemPrompt = "You are an entity extraction expert.";
        const userPrompt = `Extract all named entities from this text.

Text: "${text}"

Return ONLY valid JSON (no markdown):
{
  "entities": [
    {
      "name": "entity name",
      "type": "PERSON|ORGANIZATION|LOCATION|EVENT|PRODUCT|OTHER",
      "salience": 0-1 (importance),
      "mentions": number of times mentioned
    }
  ]
}

Sort by salience (most important first).`;

        const result = await callAI(systemPrompt, userPrompt);
        const cleaned = result.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        const parsed = JSON.parse(cleaned);

        const entities = parsed.entities || [];
        setCached(cacheKey, entities, 3600);
        return entities;
    } catch (error) {
        console.error('Entity extraction error:', error);
        return [];
    }
}

/**
 * Classify content into categories using Gemini
 */
export async function classifyContent(text) {
    try {
        const systemPrompt = "You are a content classification expert.";
        const userPrompt = `Classify this LinkedIn post into relevant categories.

Text: "${text}"

Return ONLY valid JSON (no markdown):
{
  "categories": [
    {
      "name": "category name (e.g., /Business & Industrial/Marketing, /Technology/AI)",
      "confidence": 0-1
    }
  ]
}

Provide 1-3 most relevant categories, sorted by confidence.`;

        const result = await callAI(systemPrompt, userPrompt);
        const cleaned = result.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        const parsed = JSON.parse(cleaned);

        return parsed.categories || [];
    } catch (error) {
        console.warn('Content classification error:', error.message);
        return [];
    }
}

/**
 * Analyze syntax (parts of speech, structure) using Gemini
 */
export async function analyzeSyntax(text) {
    try {
        const systemPrompt = "You are a linguistic analysis expert.";
        const userPrompt = `Analyze the syntax and structure of this text.

Text: "${text}"

Return ONLY valid JSON (no markdown):
{
  "tokenCount": number of words,
  "partOfSpeech": {
    "NOUN": count,
    "VERB": count,
    "ADJ": count,
    "ADV": count,
    "PRON": count,
    "DET": count,
    "ADP": count,
    "CONJ": count,
    "NUM": count,
    "PRT": count,
    "X": count,
    "PUNCT": count
  },
  "averageSentenceLength": average words per sentence
}`;

        const result = await callAI(systemPrompt, userPrompt);
        const cleaned = result.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        return JSON.parse(cleaned);
    } catch (error) {
        console.error('Syntax analysis error:', error);
        return null;
    }
}

/**
 * Comprehensive content analysis combining all NLP features
 * OPTIMIZED: Uses single Gemini call + caching
 */
export async function analyzeContent(text, options = {}) {
    const {
        includeSyntax = false,
        includeCategories = true,
        includeEntities = true,
        includeSentiment = true,
    } = options;

    // Check cache first
    const cacheKey = getCacheKey('nlp-full', text);
    const cached = getCached(cacheKey);
    if (cached) return cached;

    try {
        const systemPrompt = "You are a comprehensive NLP analysis expert.";
        const userPrompt = `Perform a complete linguistic analysis of this LinkedIn post.

Text: "${text}"

Analyze and return ONLY valid JSON (no markdown):
{
  "sentiment": {
    "sentiment": "positive|negative|neutral",
    "score": -100 to 100,
    "magnitude": 0-10,
    "confidence": 0-100
  },
  "entities": [
    {
      "name": "entity name",
      "type": "PERSON|ORGANIZATION|LOCATION|EVENT|PRODUCT|OTHER",
      "salience": 0-1,
      "mentions": number
    }
  ],
  "categories": [
    {
      "name": "category name",
      "confidence": 0-1
    }
  ],
  "syntax": ${includeSyntax ? `{
    "tokenCount": number,
    "partOfSpeech": {...},
    "averageSentenceLength": number
  }` : 'null'},
  "wordCount": number of words,
  "characterCount": number of characters
}

${!includeSentiment ? 'Skip sentiment analysis.' : ''}
${!includeEntities ? 'Skip entity extraction.' : ''}
${!includeCategories ? 'Skip category classification.' : ''}
${!includeSyntax ? 'Skip syntax analysis.' : ''}`;

        const result = await callAI(systemPrompt, userPrompt);
        const cleaned = result.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        const parsed = JSON.parse(cleaned);

        // Ensure all fields exist
        const processed = {
            sentiment: includeSentiment ? parsed.sentiment : null,
            entities: includeEntities ? (parsed.entities || []) : [],
            categories: includeCategories ? (parsed.categories || []) : [],
            syntax: includeSyntax ? parsed.syntax : null,
            wordCount: parsed.wordCount || text.split(/\s+/).length,
            characterCount: parsed.characterCount || text.length,
        };

        // Cache for 1 hour
        setCached(cacheKey, processed, 3600);
        return processed;
    } catch (error) {
        console.error('Content analysis error:', error);
        // Return basic analysis on error
        return {
            sentiment: { sentiment: 'neutral', score: 0, magnitude: 0, confidence: 0 },
            entities: [],
            categories: [],
            syntax: null,
            wordCount: text.split(/\s+/).length,
            characterCount: text.length,
        };
    }
}

/**
 * Extract key topics and themes
 */
export function extractTopics(entities) {
    // Filter for most salient entities
    const topics = entities
        .filter(e => e.salience > 0.1) // Only significant entities
        .filter(e => ['PERSON', 'ORGANIZATION', 'EVENT', 'WORK_OF_ART', 'PRODUCT'].includes(e.type))
        .slice(0, 5) // Top 5
        .map(e => e.name);

    return topics;
}

/**
 * Generate content insights summary
 */
export function generateInsights(analysis) {
    const insights = [];

    // Sentiment insights
    if (analysis.sentiment && analysis.sentiment.sentiment === 'positive' && analysis.sentiment.score > 50) {
        insights.push({
            type: 'sentiment',
            message: `Strong positive tone (${analysis.sentiment.score}/100) - great for engagement`,
            priority: 'high',
        });
    } else if (analysis.sentiment && analysis.sentiment.sentiment === 'negative') {
        insights.push({
            type: 'sentiment',
            message: 'Negative sentiment detected - consider reframing for better reception',
            priority: 'medium',
        });
    }

    // Entity insights
    if (analysis.entities && analysis.entities.length > 0) {
        const topEntity = analysis.entities[0];
        insights.push({
            type: 'entity',
            message: `Primary focus: ${topEntity.name} (${topEntity.type})`,
            priority: 'low',
        });
    }

    // Category insights
    if (analysis.categories && analysis.categories.length > 0) {
        const topCategory = analysis.categories[0];
        insights.push({
            type: 'category',
            message: `Content category: ${topCategory.name} (${Math.round(topCategory.confidence * 100)}% confidence)`,
            priority: 'low',
        });
    }

    // Length insights
    if (analysis.wordCount < 50) {
        insights.push({
            type: 'length',
            message: 'Post is quite short - consider expanding for better engagement',
            priority: 'medium',
        });
    } else if (analysis.wordCount > 500) {
        insights.push({
            type: 'length',
            message: 'Post is very long - readers may lose interest',
            priority: 'medium',
        });
    }

    return insights;
}

/**
 * Repurpose content for different platforms
 */
export async function repurposeContent(originalText, targetPlatform) {
    // Check cache
    const cacheKey = getCacheKey('repurpose', `${targetPlatform}:${originalText}`);
    const cached = getCached(cacheKey);
    if (cached) return cached;

    try {
        const systemPrompt = `You are an expert social media content strategist with 20+ years of experience adapting content across platforms. You understand the unique psychology, format, and best practices of each platform.`;
        
        const userPrompt = `Transform this LinkedIn post for ${targetPlatform}. Make it platform-native and highly engaging.

ORIGINAL LINKEDIN POST:
"""
${originalText}
"""

TARGET PLATFORM: ${targetPlatform}

PLATFORM-SPECIFIC GUIDELINES:

${targetPlatform === 'X' || targetPlatform === 'Twitter' ? `
X/TWITTER STRATEGY:
- Ultra-concise: 280 characters MAX
- Hook in first 10 words
- Break into thread if needed (numbered: 1/, 2/, etc.)
- Use 1-2 relevant hashtags max
- No line breaks unless absolutely necessary
- Direct, punchy language
- Remove all fluff
- End with engagement question or call-to-action
` : targetPlatform === 'Instagram' ? `
INSTAGRAM STRATEGY:
- Visual-first caption approach
- Start with an attention-grabbing hook
- Line breaks for readability (every 2-3 lines)
- More emotional and personal tone
- Use 5-10 strategic hashtags at the end
- Emojis for visual breaks (but don't overdo)
- Story-driven narrative
- Call-to-action: "Save this" or "Share with someone who needs this"
` : `
LINKEDIN STRATEGY (refinement):
- Professional yet conversational
- Strategic line breaks for readability
- Story-driven with insights
- 2-4 relevant hashtags
- Clear value proposition
`}

CRITICAL RULES:
1. Completely rewrite for the platform - don't just shorten/lengthen
2. Match the platform's native voice and psychology
3. Maintain the core message and value
4. Make it feel like it was written FOR that platform originally
5. Return ONLY the rewritten post content - no explanations, no labels, no meta-commentary

OUTPUT FORMAT: Just the post text, ready to copy-paste.`;

        const result = await callAI(systemPrompt, userPrompt);
        const rewritten = result.replace(/```/g, '').trim();

        setCached(cacheKey, rewritten, 3600);
        return rewritten;
    } catch (error) {
        console.error('Content repurposing error:', error);
        return originalText; // Fallback
    }
}

/**
 * Analyze video metrics using Gemini to generate improvement suggestions
 */
export async function analyzeVideoMetrics(metrics) {
    try {
        const systemPrompt = "You are a video marketing analytics expert. You analyze performance data to provide actionable optimization tips.";
        const userPrompt = `Analyze the following video performance metrics and provide specific, actionable suggestions to improve retention and reach for each platform.

Metrics:
${JSON.stringify(metrics, null, 2)}

Return ONLY valid JSON (no markdown):
{
  "suggestions": [
     { "platform": "YouTube", "tip": "specific advice based on data" },
     { "platform": "TikTok", "tip": "specific advice based on data" },
     { "platform": "Instagram", "tip": "specific advice based on data" }
  ]
}`;

        const result = await callAI(systemPrompt, userPrompt);
        const cleaned = result.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        const parsed = JSON.parse(cleaned);
        return parsed.suggestions || [];
    } catch (error) {
        console.error('Video analysis error:', error);
        return [
            { platform: "General", tip: "Focus on first 3 seconds to improve retention." }
        ];
    }
}

export default {
    analyzeSentiment,
    extractEntities,
    classifyContent,
    analyzeSyntax,
    analyzeContent,
    extractTopics,
    generateInsights,
    repurposeContent,
    analyzeVideoMetrics
};
