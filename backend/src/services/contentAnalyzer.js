/**
 * Content Analyzer Service
 * Deep analysis of LinkedIn post content for quality, structure, and effectiveness
 */

/**
 * Detect hook in the first 3 lines of content
 */
export function detectHook(content) {
    if (!content) return { hasHook: false, hook: '', type: 'none' };

    const lines = content.split('\n').filter(l => l.trim().length > 0);
    const firstThreeLines = lines.slice(0, 3).join('\n');

    // Hook patterns
    const hookPatterns = {
        question: /^[^.!]*\?/,
        statistic: /\d+%|\d+x|#\d+/,
        bold_statement: /^(I|We|You|They)\s+(never|always|must|should|can't|won't)/i,
        curiosity: /(secret|truth|reality|nobody|everyone|mistake|wrong)/i,
        personal: /^(I|My|When I|Last|Today|Yesterday)/i,
        controversy: /(unpopular|controversial|disagree|wrong|myth)/i,
    };

    let hookType = 'none';
    for (const [type, pattern] of Object.entries(hookPatterns)) {
        if (pattern.test(firstThreeLines)) {
            hookType = type;
            break;
        }
    }

    return {
        hasHook: hookType !== 'none',
        hook: firstThreeLines,
        type: hookType,
        length: firstThreeLines.length,
    };
}

/**
 * Detect Call-to-Action (CTA)
 */
export function detectCTA(content) {
    if (!content) return { hasCTA: false, cta: '', type: 'none' };

    const ctaPatterns = {
        comment: /(what do you think|share your|comment below|let me know|thoughts\?)/i,
        share: /(share this|repost|tag someone|spread the word)/i,
        link: /(link in|check out|visit|learn more|read more|dm me)/i,
        follow: /(follow me|follow for|subscribe|connect with)/i,
        question: /\?$/m,
    };

    let ctaType = 'none';
    let ctaText = '';

    // Check last 3 lines for CTA
    const lines = content.split('\n').filter(l => l.trim().length > 0);
    const lastThreeLines = lines.slice(-3).join('\n');

    for (const [type, pattern] of Object.entries(ctaPatterns)) {
        const match = lastThreeLines.match(pattern);
        if (match) {
            ctaType = type;
            ctaText = match[0];
            break;
        }
    }

    return {
        hasCTA: ctaType !== 'none',
        cta: ctaText,
        type: ctaType,
    };
}

/**
 * Analyze storytelling structure
 */
export function analyzeStructure(content) {
    if (!content) return { score: 0, elements: [] };

    const elements = [];
    let score = 0;

    // Check for problem-solution structure
    if (/(problem|challenge|struggle|issue)/i.test(content) &&
        /(solution|answer|fix|resolve)/i.test(content)) {
        elements.push('problem-solution');
        score += 20;
    }

    // Check for before-after
    if (/(before|used to|was)/i.test(content) &&
        /(now|after|today|currently)/i.test(content)) {
        elements.push('before-after');
        score += 20;
    }

    // Check for numbered list/steps
    if (/\d+\.|Step \d+|#\d+/i.test(content)) {
        elements.push('numbered-list');
        score += 15;
    }

    // Check for personal story
    if (/(I|my|me)\s+(learned|realized|discovered|found)/i.test(content)) {
        elements.push('personal-story');
        score += 15;
    }

    // Check for social proof
    if (/(client|customer|team|company|people)\s+(said|told|achieved|got)/i.test(content)) {
        elements.push('social-proof');
        score += 15;
    }

    // Check for emotional language
    if (/(excited|proud|grateful|frustrated|amazed|shocked)/i.test(content)) {
        elements.push('emotional');
        score += 10;
    }

    // Check for actionable takeaway
    if (/(key takeaway|lesson|remember|tip|advice)/i.test(content)) {
        elements.push('takeaway');
        score += 15;
    }

    return {
        score: Math.min(score, 100),
        elements,
        hasStructure: elements.length > 0,
    };
}

/**
 * Calculate readability score (Flesch Reading Ease approximation)
 */
export function calculateReadability(content) {
    if (!content) return { score: 0, level: 'unreadable' };

    const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const words = content.split(/\s+/).filter(w => w.trim().length > 0);
    const syllables = words.reduce((sum, word) => sum + countSyllables(word), 0);

    if (sentences.length === 0 || words.length === 0) {
        return { score: 0, level: 'unreadable', wordCount: 0, sentenceCount: 0 };
    }

    const avgWordsPerSentence = words.length / sentences.length;
    const avgSyllablesPerWord = syllables / words.length;

    // Flesch Reading Ease formula
    const score = 206.835 - (1.015 * avgWordsPerSentence) - (84.6 * avgSyllablesPerWord);
    const clampedScore = Math.max(0, Math.min(100, score));

    let level = 'difficult';
    if (clampedScore >= 80) level = 'easy';
    else if (clampedScore >= 60) level = 'standard';
    else if (clampedScore >= 30) level = 'difficult';
    else level = 'very-difficult';

    return {
        score: Math.round(clampedScore),
        level,
        wordCount: words.length,
        sentenceCount: sentences.length,
        avgWordsPerSentence: Math.round(avgWordsPerSentence * 10) / 10,
    };
}

/**
 * Count syllables in a word (approximation)
 */
function countSyllables(word) {
    word = word.toLowerCase().replace(/[^a-z]/g, '');
    if (word.length <= 3) return 1;

    const vowels = 'aeiouy';
    let count = 0;
    let previousWasVowel = false;

    for (let i = 0; i < word.length; i++) {
        const isVowel = vowels.includes(word[i]);
        if (isVowel && !previousWasVowel) {
            count++;
        }
        previousWasVowel = isVowel;
    }

    // Adjust for silent e
    if (word.endsWith('e')) count--;

    return Math.max(1, count);
}

/**
 * Analyze sentiment of content
 */
export function analyzeSentiment(content) {
    if (!content) return { sentiment: 'neutral', score: 0, confidence: 0 };

    const positiveWords = [
        'great', 'amazing', 'excellent', 'fantastic', 'wonderful', 'love', 'best',
        'excited', 'happy', 'proud', 'grateful', 'success', 'win', 'achieve',
        'growth', 'improve', 'better', 'perfect', 'awesome', 'brilliant'
    ];

    const negativeWords = [
        'bad', 'terrible', 'awful', 'worst', 'hate', 'fail', 'failure', 'problem',
        'issue', 'mistake', 'wrong', 'difficult', 'hard', 'struggle', 'challenge',
        'frustrated', 'disappointed', 'sad', 'angry', 'poor'
    ];

    const lowerContent = content.toLowerCase();
    let positiveCount = 0;
    let negativeCount = 0;

    positiveWords.forEach(word => {
        const regex = new RegExp(`\\b${word}\\b`, 'g');
        const matches = lowerContent.match(regex);
        if (matches) positiveCount += matches.length;
    });

    negativeWords.forEach(word => {
        const regex = new RegExp(`\\b${word}\\b`, 'g');
        const matches = lowerContent.match(regex);
        if (matches) negativeCount += matches.length;
    });

    const totalSentimentWords = positiveCount + negativeCount;
    const score = totalSentimentWords > 0
        ? ((positiveCount - negativeCount) / totalSentimentWords) * 100
        : 0;

    let sentiment = 'neutral';
    if (score > 20) sentiment = 'positive';
    else if (score < -20) sentiment = 'negative';

    const confidence = Math.min(totalSentimentWords * 10, 100);

    return {
        sentiment,
        score: Math.round(score),
        confidence: Math.round(confidence),
        positiveCount,
        negativeCount,
    };
}

/**
 * Extract hashtags and analyze effectiveness
 */
export function analyzeHashtags(content) {
    if (!content) return { count: 0, hashtags: [], placement: 'none' };

    const hashtagRegex = /#[\w]+/g;
    const hashtags = content.match(hashtagRegex) || [];

    // Determine placement
    let placement = 'none';
    if (hashtags.length > 0) {
        const lines = content.split('\n');
        const lastLine = lines[lines.length - 1];
        const firstLine = lines[0];

        if (lastLine.includes(hashtags[0])) placement = 'end';
        else if (firstLine.includes(hashtags[0])) placement = 'beginning';
        else placement = 'inline';
    }

    return {
        count: hashtags.length,
        hashtags: hashtags.map(h => h.toLowerCase()),
        placement,
        optimal: hashtags.length >= 3 && hashtags.length <= 5,
    };
}

/**
 * Calculate overall content quality score
 */
export function calculateQualityScore(content) {
    if (!content) return { score: 0, breakdown: {} };

    const hook = detectHook(content);
    const cta = detectCTA(content);
    const structure = analyzeStructure(content);
    const readability = calculateReadability(content);
    const sentiment = analyzeSentiment(content);
    const hashtags = analyzeHashtags(content);

    // Scoring weights
    const scores = {
        hook: hook.hasHook ? 20 : 0,
        cta: cta.hasCTA ? 15 : 0,
        structure: structure.score * 0.2, // Max 20 points
        readability: readability.score * 0.15, // Max 15 points
        length: calculateLengthScore(readability.wordCount), // Max 15 points
        hashtags: hashtags.optimal ? 10 : (hashtags.count > 0 ? 5 : 0),
        sentiment: sentiment.sentiment === 'positive' ? 5 : 0,
    };

    const totalScore = Object.values(scores).reduce((sum, s) => sum + s, 0);

    return {
        score: Math.round(totalScore),
        breakdown: scores,
        grade: getGrade(totalScore),
        analysis: {
            hook,
            cta,
            structure,
            readability,
            sentiment,
            hashtags,
        },
    };
}

/**
 * Calculate score based on content length
 */
function calculateLengthScore(wordCount) {
    // Optimal LinkedIn post: 150-300 words
    if (wordCount >= 150 && wordCount <= 300) return 15;
    if (wordCount >= 100 && wordCount < 150) return 12;
    if (wordCount >= 50 && wordCount < 100) return 8;
    if (wordCount > 300 && wordCount <= 500) return 10;
    return 5;
}

/**
 * Get letter grade from score
 */
function getGrade(score) {
    if (score >= 90) return 'A+';
    if (score >= 85) return 'A';
    if (score >= 80) return 'A-';
    if (score >= 75) return 'B+';
    if (score >= 70) return 'B';
    if (score >= 65) return 'B-';
    if (score >= 60) return 'C+';
    if (score >= 55) return 'C';
    if (score >= 50) return 'C-';
    return 'D';
}

/**
 * Comprehensive content analysis
 */
export function analyzeContent(content) {
    const quality = calculateQualityScore(content);

    return {
        ...quality,
        recommendations: generateRecommendations(quality.analysis),
    };
}

/**
 * Generate recommendations based on analysis
 */
function generateRecommendations(analysis) {
    const recommendations = [];

    if (!analysis.hook.hasHook) {
        recommendations.push({
            priority: 'high',
            category: 'hook',
            message: 'Add a strong hook in the first 3 lines (question, statistic, or bold statement)',
        });
    }

    if (!analysis.cta.hasCTA) {
        recommendations.push({
            priority: 'high',
            category: 'cta',
            message: 'Add a call-to-action at the end (ask a question or encourage engagement)',
        });
    }

    if (analysis.readability.score < 60) {
        recommendations.push({
            priority: 'medium',
            category: 'readability',
            message: 'Simplify language - use shorter sentences and simpler words',
        });
    }

    if (analysis.readability.wordCount < 100) {
        recommendations.push({
            priority: 'medium',
            category: 'length',
            message: 'Expand content to 150-300 words for better engagement',
        });
    } else if (analysis.readability.wordCount > 500) {
        recommendations.push({
            priority: 'low',
            category: 'length',
            message: 'Consider shortening - posts over 500 words may lose reader attention',
        });
    }

    if (analysis.hashtags.count === 0) {
        recommendations.push({
            priority: 'low',
            category: 'hashtags',
            message: 'Add 3-5 relevant hashtags to increase discoverability',
        });
    } else if (analysis.hashtags.count > 5) {
        recommendations.push({
            priority: 'low',
            category: 'hashtags',
            message: 'Reduce hashtags to 3-5 for optimal performance',
        });
    }

    if (analysis.structure.elements.length === 0) {
        recommendations.push({
            priority: 'medium',
            category: 'structure',
            message: 'Add structure with numbered lists, before/after, or problem-solution format',
        });
    }

    return recommendations;
}
