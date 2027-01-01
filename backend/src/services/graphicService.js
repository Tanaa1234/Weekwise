import { callAI } from './aiProvider.js';

export class GraphicService {
    async generateGraphicIdea(topic, platform = 'LinkedIn') {
        try {
            const systemPrompt = `You are a world-class Creative Director with 25+ years at top agencies (Apple, Nike, Google). You create viral, scroll-stopping graphics that blend cutting-edge design with psychological triggers.`;
            
            const userPrompt = `Create a professional, viral-worthy graphic concept for ${platform}.

TOPIC: "${topic}"

Design this with the mindset of a Creative Director who has:
- Led campaigns that generated millions in engagement
- Deep understanding of color psychology and visual hierarchy
- Mastery of modern design trends (Neo-brutalism, Glassmorphism, Tech Noir, Y2K Revival)
- Knowledge of what makes people stop scrolling

REQUIREMENTS:
1. **Square (1080x1080)**: Main LinkedIn/Instagram post
   - Bold, data-driven headline or provocative question
   - Strong visual metaphor or unexpected imagery
   - Professional yet attention-grabbing

2. **Landscape (1200x628)**: Banner/Cover
   - Wide-format storytelling
   - Clean hierarchy with breathing room
   - Premium brand feel

3. **Story (1080x1920)**: Vertical mobile
   - Thumb-stopping hook at top third
   - Scannable in under 2 seconds
   - FOMO or curiosity trigger

4. **Thumbnail (1280x720)**: Video thumbnail
   - Facial emotion OR bold text contrast
   - One dominant element
   - Clickbait-worthy but ethical

5. **Carousel (4-6 slides)**: Educational series
   - Clear narrative arc
   - Each slide = one insight
   - Visual consistency with progression

STYLE GUIDE:
- Choose modern design style: Neo-Brutalism (bold, chaotic), Glassmorphism (depth, transparency), Tech Noir (dark, futuristic), Clean Minimalism (luxury, spacious), or Y2K Revival (nostalgic, bold)
- Color psychology: Match colors to emotional intent
- Typography: Hierarchy must be CRYSTAL clear
- Whitespace: 30-40% breathing room
- Iconography: Simple, recognizable, purpose-driven

Return ONLY valid JSON:
{
  "square": {
    "title": "Scroll-stopping headline (max 8 words)",
    "description": "Visual concept: background, main element, text placement, color mood",
    "textHierarchy": "What text appears where and in what size",
    "visualMetaphor": "Unexpected imagery or concept that hooks attention"
  },
  "landscape": {
    "title": "Professional banner headline",
    "description": "Wide-format visual description with left/right balance",
    "keyElements": ["Element 1", "Element 2", "Element 3"]
  },
  "story": {
    "title": "Top-third hook (3-5 words)",
    "description": "Full vertical visual with top hook, middle context, bottom CTA",
    "hookPlacement": "Exact positioning of attention-grabber"
  },
  "thumbnail": {
    "title": "Clickbait headline (3-5 words max)",
    "description": "ONE dominant visual element + text overlay strategy",
    "psychologicalTrigger": "What makes this irresistible to click"
  },
  "carousel": {
    "theme": "Overarching visual theme",
    "slides": [
      {"title": "Slide 1: Hook", "visual": "Visual description", "keyMessage": "Main point"},
      {"title": "Slide 2: Problem", "visual": "Visual description", "keyMessage": "Main point"},
      {"title": "Slide 3: Solution", "visual": "Visual description", "keyMessage": "Main point"},
      {"title": "Slide 4: Proof", "visual": "Visual description", "keyMessage": "Main point"},
      {"title": "Slide 5: Action", "visual": "Visual description", "keyMessage": "CTA"}
    ]
  },
  "designSystem": {
    "style": "Neo-Brutalism | Glassmorphism | Tech Noir | Clean Minimalism | Y2K Revival",
    "colorPalette": {
      "primary": "#HEX (with emotion reason)",
      "secondary": "#HEX (with purpose)",
      "accent": "#HEX (for CTAs)",
      "background": "#HEX (mood setter)"
    },
    "typography": {
      "headline": "Font style and weight (e.g., Bold Geometric Sans, 72pt)",
      "body": "Font style for readability",
      "accent": "Special text treatment"
    },
    "mood": "One word: Urgent, Inspiring, Mysterious, Bold, Calm, Electric"
  },
  "proTips": ["Design tip 1", "Design tip 2", "Design tip 3"]
}`;

            const response = await callAI(systemPrompt, userPrompt);
            const cleanResponse = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
            const parsed = JSON.parse(cleanResponse);
            
            return parsed;
        } catch (error) {
            console.error('Error generating graphic idea:', error);
            
            // Professional fallback with actual design thinking
            return {
                square: { 
                    title: `${topic.substring(0, 50)}`,
                    description: "Bold gradient background (navy to purple), large white text with yellow accent underline, subtle grid pattern overlay, modern sans-serif typography",
                    textHierarchy: "72pt headline top-center, 24pt subtext bottom-left, icon top-right",
                    visualMetaphor: "Ascending arrow made of data points symbolizing growth"
                },
                landscape: { 
                    title: `The Future of ${topic.substring(0, 40)}`,
                    description: "Split layout: left 60% = bold headline with gradient, right 40% = abstract geometric shapes in brand colors",
                    keyElements: ["Headline with shadow depth", "Geometric accent shapes", "Subtle brand watermark"]
                },
                story: {
                    title: "STOP SCROLLING",
                    description: "Top: Bold text on solid color block, Middle: Key stat or insight with icon, Bottom: Swipe up CTA with arrow",
                    hookPlacement: "Top 25% of frame, high contrast colors"
                },
                thumbnail: {
                    title: "This Changes Everything",
                    description: "Close-up of surprised face (or bold text if no face), high saturation background, text in contrasting color box",
                    psychologicalTrigger: "Curiosity gap + social proof"
                },
                carousel: {
                    theme: "Modern card-style slides with consistent left accent bar",
                    slides: [
                        {title: "The Hook", visual: "Big number or question on solid background", keyMessage: "Capture attention immediately"},
                        {title: "The Problem", visual: "Icon representing pain point", keyMessage: "Build relatability"},
                        {title: "The Solution", visual: "Before/after split visual", keyMessage: "Show transformation"},
                        {title: "The Proof", visual: "Stats or testimonial quote", keyMessage: "Build credibility"},
                        {title: "The CTA", visual: "Clear action button design", keyMessage: "Drive engagement"}
                    ]
                },
                designSystem: {
                    style: "Modern Minimalism with Bold Accents",
                    colorPalette: {
                        primary: "#0A0E27 (Authority & Trust)",
                        secondary: "#6C63FF (Innovation & Energy)",
                        accent: "#FFD93D (Optimism & Action)",
                        background: "#F8F9FA (Clean & Professional)"
                    },
                    typography: {
                        headline: "Bold Geometric Sans (Inter/Poppins), 64-72pt",
                        body: "Clean Sans-serif (Inter), 18-24pt, 1.6 line height",
                        accent: "All caps for labels, slight letter spacing"
                    },
                    mood: "Confident"
                },
                proTips: [
                    "Use 40% whitespace for luxury feel",
                    "Limit to 3 colors max for visual harmony",
                    "One focal point per graphic - direct the eye",
                    "Test readability at thumbnail size"
                ]
            };
        }
    }

    async generateImageTemplate(topic, platform) {
        return this.generateGraphicIdea(topic, platform);
    }
}

export const graphicService = new GraphicService();
