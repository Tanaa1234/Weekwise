# AI Image Generation with WIZ + Gemini

## Overview
Weekwise now supports real AI-generated images using Google's Imagen API (via Gemini), combined with WIZ content patterns for professional, brand-aware graphics.

## Features

### 🎨 WIZ-Style Image Generation
- **Professional Prompts**: Uses WIZ design patterns for high-quality outputs
- **Brand Integration**: Automatically applies your brand colors, style, and preferences
- **Format-Specific**: Optimized prompts for each social media format
- **Modern Design**: 2026 design trends, no stock photo aesthetics

### 🎯 Supported Formats
- **Square (1080x1080)**: Instagram feed, LinkedIn posts
- **Landscape (1200x628)**: Facebook cover, Twitter header, blog banners
- **Story (1080x1920)**: Instagram Stories, mobile-first vertical content
- **Thumbnail (1280x720)**: YouTube thumbnails, video previews
- **Carousel (1080x1080)**: Multi-slide content

### 🔧 Brand Customization
All generated images automatically incorporate:
- Brand name and logo
- Custom color palette (primary, secondary, accent)
- Typography preferences
- Style guidelines
- Website and social handles

## How to Use

### 1. Set Up Your Brand
1. Click the **🎨 Brand** button in the graphic generator
2. Fill in your brand details:
   - Brand name
   - Logo URL
   - Color palette (primary, secondary, accent, background)
   - Website and social handle
   - Font style preference
   - Style preference text (e.g., "Clean and minimal with bold headlines")
3. Click **Apply to Current Graphic**

### 2. Generate AI Images
1. Create a post and click **Create Graphic**
2. Select your desired format (Square, Landscape, Story, etc.)
3. Click **🎨 Generate with AI** button
4. Wait for the AI to generate your branded image
5. View the full AI-generated image in a new tab

### 3. Use Canvas-Based Graphics (Fallback)
If Imagen API is not configured, Weekwise uses canvas-based graphics with:
- Your brand colors and logo
- AI-designed layouts
- Professional typography
- Export to PNG capability

## API Configuration

### For Full AI Image Generation
To enable actual image generation (not just canvas rendering):

1. **Set up Google Cloud Project**
   ```bash
   # Enable Vertex AI API in Google Cloud Console
   gcloud services enable aiplatform.googleapis.com
   ```

2. **Add Environment Variables**
   ```bash
   # In backend/.env
   GOOGLE_CLOUD_PROJECT_ID=your-project-id
   GEMINI_API_KEY=your-gemini-api-key
   ```

3. **Note**: Currently uses Gemini API for text generation. Full Imagen integration requires:
   - Google Cloud project with billing enabled
   - Vertex AI API access
   - Imagen 3.0 API enabled
   - Service account credentials

## WIZ Prompt Structure

The system generates images using WIZ design principles:

```
DESIGN STYLE: [Neo-Brutalism/Glassmorphism/Tech Noir/etc.]

MAIN TEXT: "[Post Title]"
SUBTEXT: "[Post Description]"

COLOR PALETTE:
- Primary: #667eea (from brand settings)
- Secondary: #764ba2
- Accent: #f093fb

BRAND ELEMENTS:
- Brand: Your Brand Name
- Style Guide: Professional with bold accents

COMPOSITION REQUIREMENTS:
- Bold, readable typography
- Geometric/abstract elements (no faces)
- High contrast for social media
- Clean negative space
- Professional, eye-catching design
```

## Architecture

### Backend Services
- **imageGenerationService.js**: Core image generation logic
  - `generateImageFromConcept()`: Creates images with WIZ prompts
  - `buildWizImagePrompt()`: Constructs brand-aware prompts
  - `generateWithImagen()`: Calls Imagen API

### Frontend Components
- **GraphicGenerator.jsx**: UI for image preview and generation
  - Brand settings panel with color pickers
  - AI generation button and loading states
  - Generated image preview overlay
  - Canvas-based fallback rendering

### API Endpoints
```
POST /api/posts/:id/generate-image
Body: {
  graphicConcept: {...},
  format: 'square',
  brandSettings: {...}
}
Response: {
  success: true,
  imageUrl: 'data:image/png;base64,...',
  message: 'Image generated successfully'
}
```

## Benefits

✅ **Consistent Branding**: Every image uses your brand identity
✅ **Professional Quality**: WIZ design patterns ensure high-quality outputs
✅ **Time-Saving**: Generate images in seconds, not hours
✅ **Multi-Format**: One click generates format-specific designs
✅ **Fallback Support**: Works even without Imagen API (canvas-based)
✅ **Cost-Effective**: Uses efficient Gemini 2.0 Flash model

## Troubleshooting

### "Using canvas-based graphic" message
- Imagen API is not configured
- Solution: Add Google Cloud credentials OR continue using canvas graphics

### Image generation fails
- Check GEMINI_API_KEY is set in backend/.env
- Verify Google Cloud project has Vertex AI enabled
- Check backend logs for specific error messages

### Brand colors not applying
- Ensure brand settings are saved (localStorage)
- Try clicking "Apply to Current Graphic" again
- Refresh the page if settings don't persist

## Future Enhancements

🔮 **Planned Features**:
- Logo upload and storage
- Multiple brand profiles
- Template library with brand application
- A/B testing different generated images
- Bulk image generation for campaigns
- Custom instruction field for one-off variations
