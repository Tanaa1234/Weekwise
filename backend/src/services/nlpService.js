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

export default {
    analyzeSentiment,
    extractEntities,
    classifyContent,
    analyzeSyntax,
    analyzeContent,
    extractTopics,
    generateInsights,
};
