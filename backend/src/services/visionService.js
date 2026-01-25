import sharp from 'sharp';
import { callAIWithImage } from './aiProvider.js';
import { getCacheKey, getCached, setCached } from './cacheService.js';

console.log('✅ Using Gemini multimodal API for screenshot analysis');

/**
 * Preprocess image for API
 * Resize and compress to reduce API costs and improve speed
 */
export async function preprocessImage(imageBuffer) {
    try {
        // Resize to max 1920px width, compress to 80% quality
        return await sharp(imageBuffer)
            .resize(1920, null, { withoutEnlargement: true })
            .jpeg({ quality: 80 })
            .toBuffer();
    } catch (error) {
        console.error('Image preprocessing error:', error);
        // Return original if preprocessing fails
        return imageBuffer;
    }
}

/**
 * Enhanced OCR using Gemini multimodal API
 * Extracts text from images with high accuracy
 */
export async function extractTextFromImage(imageBuffer) {
    try {
        const systemPrompt = "You are an expert OCR system. Extract all visible text from images with perfect accuracy.";
        const userPrompt = `Extract ALL visible text from this LinkedIn screenshot. 

Rules:
- Preserve exact formatting, line breaks, and spacing
- Include ALL text: post content, usernames, timestamps, engagement metrics (likes, comments, shares)
- Return ONLY the extracted text, nothing else
- If no text is visible, return an empty string`;

        const result = await callAIWithImage(systemPrompt, userPrompt, imageBuffer, 'image/jpeg');

        return {
            text: result.trim(),
            confidence: 95, // Gemini has high accuracy
            language: 'en',
        };
    } catch (error) {
        console.error('Gemini OCR error:', error);
        throw new Error(`Failed to extract text from image: ${error.message}`);
    }
}

/**
 * Analyze image quality and characteristics using Gemini
 */
export async function analyzeImageQuality(imageBuffer) {
    try {
        const systemPrompt = "You are an image analysis expert specializing in visual quality assessment.";
        const userPrompt = `Analyze this image and provide a detailed quality assessment.

Return ONLY valid JSON (no markdown) with this exact structure:
{
  "dominantColors": [
    {"color": {"red": 0-255, "green": 0-255, "blue": 0-255}, "score": 0-1, "pixelFraction": 0-1}
  ],
  "colorfulness": 0-100,
  "brightness": 0-100,
  "contrast": 0-100,
  "sharpness": 0-100,
  "professionalism": 0-100
}`;

        const result = await callAIWithImage(systemPrompt, userPrompt, imageBuffer, 'image/jpeg');
        const cleaned = result.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        return JSON.parse(cleaned);
    } catch (error) {
        console.error('Image quality analysis error:', error);
        // Return default values on error
        return {
            dominantColors: [],
            colorfulness: 50,
            brightness: 50,
            contrast: 50,
            sharpness: 50,
            professionalism: 50
        };
    }
}

/**
 * Comprehensive LinkedIn screenshot analysis using Gemini
 * OPTIMIZED: With caching and image preprocessing
 */
export async function analyzeLinkedInScreenshot(imageBuffer) {
    try {
        // Generate cache key from image buffer
        const cacheKey = getCacheKey('gemini-vision', imageBuffer.toString('base64').slice(0, 100));
        const cached = getCached(cacheKey);
        if (cached) {
            console.log('✅ Cache HIT: gemini-vision');
            return cached;
        }

        console.log('❌ Cache MISS: gemini-vision');

        // Preprocess image to reduce size and API costs
        const optimizedBuffer = await preprocessImage(imageBuffer);

        const systemPrompt = "You are a LinkedIn analytics expert specializing in post performance analysis.";
        const userPrompt = `Analyze this LinkedIn post screenshot comprehensively.

Extract and analyze:
1. **Post Content**: All visible text in the post
2. **Engagement Metrics**: Likes, comments, shares, reposts (extract exact numbers if visible)
3. **Post Metadata**: Author name, timestamp, post type
4. **Visual Elements**: Images, videos, documents, polls
5. **Content Quality**: Professionalism, clarity, engagement potential
6. **Key Insights**: What makes this post effective or areas for improvement

Return ONLY valid JSON (no markdown) with this exact structure:
{
  "text": "full extracted post content",
  "author": "author name or null",
  "timestamp": "post timestamp or null",
  "metrics": {
    "likes": number or null,
    "comments": number or null,
    "shares": number or null,
    "reposts": number or null
  },
  "postType": "text|image|video|document|poll|article",
  "hasVisuals": true|false,
  "visualQuality": {
    "score": 0-100,
    "professionalism": 0-100,
    "notes": "brief assessment"
  },
  "contentAnalysis": {
    "tone": "professional|casual|inspirational|educational|promotional",
    "length": "short|medium|long",
    "hasHashtags": true|false,
    "hasEmojis": true|false,
    "hasCTA": true|false
  },
  "insights": ["insight 1", "insight 2", "insight 3"],
  "suggestions": ["suggestion 1", "suggestion 2"]
}`;

        const result = await callAIWithImage(systemPrompt, userPrompt, optimizedBuffer, 'image/jpeg');
        const cleaned = result.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        const parsed = JSON.parse(cleaned);

        const finalResult = {
            text: parsed.text || '',
            confidence: 95,
            language: 'en',
            author: parsed.author,
            timestamp: parsed.timestamp,
            metrics: parsed.metrics || {},
            postType: parsed.postType,
            hasVisuals: parsed.hasVisuals,
            imageQuality: parsed.visualQuality,
            contentAnalysis: parsed.contentAnalysis,
            insights: parsed.insights || [],
            suggestions: parsed.suggestions || [],
            timestamp: new Date().toISOString(),
        };

        // Cache for 2 hours
        setCached(cacheKey, finalResult, 7200);
        return finalResult;
    } catch (error) {
        console.error('Screenshot analysis error:', error);
        throw error;
    }
}

/**
 * Detect logos and brands in image using Gemini
 */
export async function detectLogos(imageBuffer) {
    try {
        const systemPrompt = "You are a brand and logo detection expert.";
        const userPrompt = `Identify all visible logos and brands in this image.

Return ONLY valid JSON (no markdown):
{
  "logos": [
    {"name": "brand name", "confidence": 0-100}
  ]
}`;

        const result = await callAIWithImage(systemPrompt, userPrompt, imageBuffer, 'image/jpeg');
        const cleaned = result.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        const parsed = JSON.parse(cleaned);
        return parsed.logos || [];
    } catch (error) {
        console.error('Logo detection error:', error);
        return [];
    }
}

/**
 * Detect faces in image using Gemini
 */
export async function detectFaces(imageBuffer) {
    try {
        const systemPrompt = "You are a face detection and emotion analysis expert.";
        const userPrompt = `Analyze faces in this image.

Return ONLY valid JSON (no markdown):
{
  "faceCount": number,
  "emotions": [
    {"dominant": "joy|neutral|serious|surprised", "confidence": 0-100}
  ]
}`;

        const result = await callAIWithImage(systemPrompt, userPrompt, imageBuffer, 'image/jpeg');
        const cleaned = result.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        const parsed = JSON.parse(cleaned);
        return {
            faceCount: parsed.faceCount || 0,
            emotions: parsed.emotions || []
        };
    } catch (error) {
        console.error('Face detection error:', error);
        return { faceCount: 0, emotions: [] };
    }
}

export default {
    extractTextFromImage,
    analyzeImageQuality,
    detectLogos,
    detectFaces,
    analyzeLinkedInScreenshot,
};
