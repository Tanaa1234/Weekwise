import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import fetch from 'node-fetch';

dotenv.config();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const genAI = GEMINI_API_KEY ? new GoogleGenerativeAI(GEMINI_API_KEY) : null;

export class ImageGenerationService {
    /**
     * Generate an actual image using Gemini Imagen API
     * @param {Object} graphicConcept - The graphic concept from graphicService
     * @param {string} format - Format type (square, landscape, story, thumbnail)
     * @param {Object} brandSettings - Brand customization settings
     * @returns {Promise<string>} - Image URL or base64
     */
    async generateImageFromConcept(graphicConcept, format = 'square', brandSettings = {}) {
        try {
            const conceptData = graphicConcept[format] || graphicConcept.square;
            const style = graphicConcept.style || 'Modern minimalist';
            const colors = graphicConcept.colors || ['#3b82f6', '#ffffff'];

            // Build WIZ-style prompt for Imagen
            const wizPrompt = this.buildWizImagePrompt(conceptData, style, colors, format, brandSettings);

            // Use Imagen 3 via Vertex AI API
            const imageUrl = await this.generateWithImagen(wizPrompt, format);

            return imageUrl;

        } catch (error) {
            console.error('Error generating image:', error);
            // Return null to fallback to canvas-based graphics
            return null;
        }
    }

    /**
     * Build WIZ-style prompt for image generation
     */
    buildWizImagePrompt(conceptData, style, colors, format, brandSettings) {
        const dimensions = this.getFormatDimensions(format);
        
        // Extract brand colors
        const primaryColor = brandSettings.primaryColor || colors[0];
        const secondaryColor = brandSettings.secondaryColor || colors[1];
        const accentColor = brandSettings.accentColor || colors[2] || '#ffffff';
        
        return `Create a professional social media graphic for ${format} format (${dimensions}).

DESIGN STYLE: ${style} with clean, modern aesthetics

MAIN TEXT: "${conceptData.title}"
${conceptData.description ? `SUBTEXT: "${conceptData.description}"` : ''}

COLOR PALETTE:
- Primary: ${primaryColor}
- Secondary: ${secondaryColor}
- Accent: ${accentColor}
- Use gradient transitions between colors for depth

BRAND ELEMENTS:
${brandSettings.brandName ? `- Brand: ${brandSettings.brandName}` : ''}
${brandSettings.stylePreference ? `- Style Guide: ${brandSettings.stylePreference}` : ''}

COMPOSITION REQUIREMENTS:
- Bold, readable typography with strong hierarchy
- Geometric or abstract visual elements (no faces, no people)
- High contrast for social media visibility
- Clean negative space (whitespace strategy)
- Professional, eye-catching design
${format === 'story' ? '- Vertical composition optimized for mobile' : ''}
${format === 'thumbnail' ? '- Bold text, highly readable at small sizes' : ''}
${format === 'landscape' ? '- Horizontal banner layout' : ''}

TECHNICAL SPECS:
- Resolution: ${dimensions} at high DPI
- Sharp, crisp edges
- Suitable for ${this.getFormatContext(format)}
- No watermarks, no stock photo aesthetics
- Modern, 2026 design trends`;
    }

    /**
     * Generate image using Google's Imagen API
     */
    async generateWithImagen(prompt, format) {
        if (!GEMINI_API_KEY) {
            console.warn('Gemini API key not configured for image generation');
            return null;
        }

        try {
            // Use Vertex AI Imagen endpoint
            const endpoint = `https://us-central1-aiplatform.googleapis.com/v1/projects/${process.env.GOOGLE_CLOUD_PROJECT_ID || 'your-project'}/locations/us-central1/publishers/google/models/imagen-3.0-generate-001:predict`;
            
            const dimensions = this.getFormatDimensions(format);
            const [width, height] = dimensions.split('x').map(Number);

            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${GEMINI_API_KEY}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    instances: [{
                        prompt: prompt
                    }],
                    parameters: {
                        sampleCount: 1,
                        aspectRatio: width / height,
                        outputFormat: 'bytes'
                    }
                })
            });

            if (!response.ok) {
                console.log('Imagen API not available, using canvas fallback');
                return null;
            }

            const data = await response.json();
            const imageBytes = data.predictions[0].bytesBase64Encoded;
            
            return `data:image/png;base64,${imageBytes}`;

        } catch (error) {
            console.log('Image generation failed, using canvas fallback:', error.message);
            return null;
        }
    }

    getFormatDimensions(format) {
        const dimensions = {
            square: '1080x1080',
            landscape: '1200x628',
            story: '1080x1920',
            thumbnail: '1280x720',
            carousel: '1080x1080'
        };
        return dimensions[format] || '1080x1080';
    }

    getFormatContext(format) {
        const contexts = {
            square: 'Instagram feed, LinkedIn posts',
            landscape: 'Facebook cover, Twitter header, blog banners',
            story: 'Instagram Stories, Snapchat, mobile-first content',
            thumbnail: 'YouTube thumbnails, video previews',
            carousel: 'Instagram carousel, LinkedIn carousels'
        };
        return contexts[format] || 'social media';
    }

    /**
     * Generate image using a simpler approach - create a data URL with the concept
     * This can be used until Imagen is fully configured
     */
    async generateConceptPreview(graphicConcept, format = 'square') {
        const conceptData = graphicConcept[format] || graphicConcept.square;

        return {
            type: 'concept',
            title: conceptData.title,
            description: conceptData.description,
            style: graphicConcept.style,
            colors: graphicConcept.colors,
            format: format
        };
    }
}

export const imageGenerationService = new ImageGenerationService();
