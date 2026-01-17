import vision from '@google-cloud/vision';
import fs from 'fs';

// Initialize Vision API client
const visionClient = new vision.ImageAnnotatorClient({
    keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS,
});

/**
 * Enhanced OCR using Google Vision API
 * Superior to Tesseract.js with better accuracy and language support
 */
export async function extractTextFromImage(imageBuffer) {
    try {
        const [result] = await visionClient.textDetection(imageBuffer);
        const detections = result.textAnnotations;

        if (!detections || detections.length === 0) {
            return { text: '', confidence: 0, language: 'unknown' };
        }

        // First annotation contains full text
        const fullText = detections[0].description;

        // Calculate average confidence from individual words
        const wordConfidences = detections.slice(1).map(d => d.confidence || 0);
        const avgConfidence = wordConfidences.length > 0
            ? wordConfidences.reduce((a, b) => a + b, 0) / wordConfidences.length
            : 0;

        // Detect language
        const language = detections[0].locale || 'en';

        return {
            text: fullText,
            confidence: avgConfidence * 100, // Convert to percentage
            language,
            detections: detections.slice(1), // Individual words/blocks
        };
    } catch (error) {
        console.error('Vision API error:', error);
        throw new Error(`Failed to extract text from image: ${error.message}`);
    }
}

/**
 * Analyze image quality and characteristics
 */
export async function analyzeImageQuality(imageBuffer) {
    try {
        const [result] = await visionClient.imageProperties(imageBuffer);
        const properties = result.imagePropertiesAnnotation;

        // Extract dominant colors
        const dominantColors = properties.dominantColors.colors.slice(0, 5).map(c => ({
            color: {
                red: c.color.red || 0,
                green: c.color.green || 0,
                blue: c.color.blue || 0,
            },
            score: c.score,
            pixelFraction: c.pixelFraction,
        }));

        return {
            dominantColors,
            colorfulness: calculateColorfulness(dominantColors),
        };
    } catch (error) {
        console.error('Image analysis error:', error);
        return null;
    }
}

/**
 * Detect logos and brands in image
 */
export async function detectLogos(imageBuffer) {
    try {
        const [result] = await visionClient.logoDetection(imageBuffer);
        const logos = result.logoAnnotations || [];

        return logos.map(logo => ({
            description: logo.description,
            score: logo.score,
            boundingPoly: logo.boundingPoly,
        }));
    } catch (error) {
        console.error('Logo detection error:', error);
        return [];
    }
}

/**
 * Detect faces in image (for profile analytics)
 */
export async function detectFaces(imageBuffer) {
    try {
        const [result] = await visionClient.faceDetection(imageBuffer);
        const faces = result.faceAnnotations || [];

        return {
            faceCount: faces.length,
            emotions: faces.map(face => ({
                joy: face.joyLikelihood,
                sorrow: face.sorrowLikelihood,
                anger: face.angerLikelihood,
                surprise: face.surpriseLikelihood,
            })),
        };
    } catch (error) {
        console.error('Face detection error:', error);
        return { faceCount: 0, emotions: [] };
    }
}

/**
 * Comprehensive image analysis for LinkedIn posts
 */
export async function analyzeLinkedInScreenshot(imageBuffer) {
    try {
        // Run multiple analyses in parallel
        const [textResult, qualityResult, logoResult] = await Promise.all([
            extractTextFromImage(imageBuffer),
            analyzeImageQuality(imageBuffer),
            detectLogos(imageBuffer),
        ]);

        return {
            text: textResult.text,
            confidence: textResult.confidence,
            language: textResult.language,
            imageQuality: qualityResult,
            logos: logoResult,
            timestamp: new Date().toISOString(),
        };
    } catch (error) {
        console.error('Screenshot analysis error:', error);
        throw error;
    }
}

/**
 * Helper: Calculate colorfulness score
 */
function calculateColorfulness(colors) {
    if (!colors || colors.length === 0) return 0;

    // Calculate variance in RGB values
    const rgbValues = colors.flatMap(c => [c.color.red, c.color.green, c.color.blue]);
    const mean = rgbValues.reduce((a, b) => a + b, 0) / rgbValues.length;
    const variance = rgbValues.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / rgbValues.length;

    // Normalize to 0-100 scale
    return Math.min(100, Math.sqrt(variance) / 2);
}

/**
 * Safe mode fallback (when Vision API is not configured)
 */
export async function extractTextFallback(imageBuffer) {
    console.warn('Google Vision API not configured - using basic extraction');
    return {
        text: '',
        confidence: 0,
        language: 'unknown',
        error: 'Vision API not configured. Please set GOOGLE_APPLICATION_CREDENTIALS.',
    };
}

export default {
    extractTextFromImage,
    analyzeImageQuality,
    detectLogos,
    detectFaces,
    analyzeLinkedInScreenshot,
    extractTextFallback,
};
