import language from '@google-cloud/language';

// Initialize Natural Language API client
const languageClient = new language.LanguageServiceClient({
    keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS,
});

/**
 * Advanced sentiment analysis using Google Natural Language API
 * More accurate than custom sentiment analysis
 */
export async function analyzeSentiment(text) {
    try {
        const document = {
            content: text,
            type: 'PLAIN_TEXT',
        };

        const [result] = await languageClient.analyzeSentiment({ document });
        const sentiment = result.documentSentiment;

        // Convert Google's score (-1 to 1) to our format
        let sentimentLabel = 'neutral';
        if (sentiment.score > 0.25) sentimentLabel = 'positive';
        else if (sentiment.score < -0.25) sentimentLabel = 'negative';

        return {
            sentiment: sentimentLabel,
            score: Math.round(sentiment.score * 100), // -100 to 100
            magnitude: sentiment.magnitude, // Overall emotional intensity
            confidence: Math.round((1 - Math.abs(sentiment.score)) * 100),
        };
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
 * Extract entities (people, organizations, locations, etc.)
 */
export async function extractEntities(text) {
    try {
        const document = {
            content: text,
            type: 'PLAIN_TEXT',
        };

        const [result] = await languageClient.analyzeEntities({ document });
        const entities = result.entities;

        return entities.map(entity => ({
            name: entity.name,
            type: entity.type,
            salience: entity.salience, // Importance (0-1)
            mentions: entity.mentions.length,
            metadata: entity.metadata,
        })).sort((a, b) => b.salience - a.salience); // Sort by importance
    } catch (error) {
        console.error('Entity extraction error:', error);
        return [];
    }
}

/**
 * Classify content into categories
 */
export async function classifyContent(text) {
    try {
        const document = {
            content: text,
            type: 'PLAIN_TEXT',
        };

        const [result] = await languageClient.classifyText({ document });
        const categories = result.categories || [];

        return categories.map(category => ({
            name: category.name,
            confidence: category.confidence,
        })).sort((a, b) => b.confidence - a.confidence);
    } catch (error) {
        // Classification requires longer text, might fail on short posts
        console.warn('Content classification skipped:', error.message);
        return [];
    }
}

/**
 * Analyze syntax (parts of speech, dependencies)
 */
export async function analyzeSyntax(text) {
    try {
        const document = {
            content: text,
            type: 'PLAIN_TEXT',
        };

        const [result] = await languageClient.analyzeSyntax({ document });
        const tokens = result.tokens;

        // Count parts of speech
        const posCounts = {};
        tokens.forEach(token => {
            const pos = token.partOfSpeech.tag;
            posCounts[pos] = (posCounts[pos] || 0) + 1;
        });

        return {
            tokenCount: tokens.length,
            partOfSpeech: posCounts,
            averageSentenceLength: tokens.length / (text.split(/[.!?]+/).length || 1),
        };
    } catch (error) {
        console.error('Syntax analysis error:', error);
        return null;
    }
}

/**
 * Comprehensive content analysis combining all NLP features
 */
export async function analyzeContent(text) {
    try {
        // Run analyses in parallel
        const [sentiment, entities, categories, syntax] = await Promise.all([
            analyzeSentiment(text),
            extractEntities(text),
            classifyContent(text),
            analyzeSyntax(text),
        ]);

        return {
            sentiment,
            entities,
            categories,
            syntax,
            wordCount: text.split(/\s+/).length,
            characterCount: text.length,
        };
    } catch (error) {
        console.error('Content analysis error:', error);
        throw error;
    }
}

/**
 * Extract key topics and themes
 */
export function extractTopics(entities) {
    // Filter for most salient entities
    const topics = entities
        .filter(e => e.salience > 0.1) // Only significant entities
        .filter(e => ['PERSON', 'ORGANIZATION', 'EVENT', 'WORK_OF_ART', 'CONSUMER_GOOD'].includes(e.type))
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
    if (analysis.sentiment.sentiment === 'positive' && analysis.sentiment.score > 50) {
        insights.push({
            type: 'sentiment',
            message: `Strong positive tone (${analysis.sentiment.score}/100) - great for engagement`,
            priority: 'high',
        });
    } else if (analysis.sentiment.sentiment === 'negative') {
        insights.push({
            type: 'sentiment',
            message: 'Negative sentiment detected - consider reframing for better reception',
            priority: 'medium',
        });
    }

    // Entity insights
    if (analysis.entities.length > 0) {
        const topEntity = analysis.entities[0];
        insights.push({
            type: 'entity',
            message: `Primary focus: ${topEntity.name} (${topEntity.type})`,
            priority: 'low',
        });
    }

    // Category insights
    if (analysis.categories.length > 0) {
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
