import { useRef, useState, useEffect } from 'react';
import html2canvas from 'html2canvas';

const FORMATS = {
    square: { width: 1080, height: 1080, label: 'Square (IG/LinkedIn)', icon: '🟦' },
    landscape: { width: 1200, height: 628, label: 'Landscape (Banner)', icon: '▬' },
    story: { width: 1080, height: 1920, label: 'Story (Vertical)', icon: '📱' },
    thumbnail: { width: 1280, height: 720, label: 'Thumbnail (Video)', icon: '▶️' },
    carousel: { width: 1080, height: 1080, label: 'Carousel (Slides)', icon: '📚', slides: 4 },
};

const PALETTES = {
    minimalist: { bg: '#ffffff', text: '#1e293b', accent: '#3b82f6', font: 'Inter, sans-serif' },
    bold: { bg: '#111827', text: '#ffffff', accent: '#f43f5e', font: 'Montserrat, sans-serif' },
    elegant: { bg: '#fdfbf7', text: '#4a4a4a', accent: '#d97706', font: 'Playfair Display, serif' },
    corporate: { bg: 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%)', text: '#ffffff', accent: '#60a5fa', font: 'Roboto, sans-serif' },
    brand: { label: 'Your Brand Colors' } // Dynamic palette from brand settings
};

const GraphicGenerator = ({ graphicData, onClose }) => {
    const canvasRef = useRef(null);
    const [selectedFormat, setSelectedFormat] = useState('square');
    const [currentSlide, setCurrentSlide] = useState(0);
    const [theme, setTheme] = useState('ai-custom');
    const [error, setError] = useState(null);
    const [showBrandSettings, setShowBrandSettings] = useState(false);
    const [regenerating, setRegenerating] = useState(false);
    const [generatedImage, setGeneratedImage] = useState(null);
    
    // Brand customization state
    const [brandSettings, setBrandSettings] = useState(() => {
        const saved = localStorage.getItem('weekwise_brand_settings');
        return saved ? JSON.parse(saved) : {
            brandName: 'Your Brand',
            logoUrl: '',
            primaryColor: '#667eea',
            secondaryColor: '#764ba2',
            accentColor: '#f093fb',
            backgroundColor: '#ffffff',
            fontStyle: 'Modern Sans-serif',
            stylePreference: 'Professional with bold accents'
        };
    });

    const saveBrandSettings = (newSettings) => {
        setBrandSettings(newSettings);
        localStorage.setItem('weekwise_brand_settings', JSON.stringify(newSettings));
    };

    const handleGenerateWithAI = async () => {
        setRegenerating(true);
        setError(null);
        try {
            const response = await fetch(`http://localhost:3001/api/posts/1/generate-image`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    graphicConcept: data,
                    format: selectedFormat,
                    brandSettings: brandSettings
                })
            });
            const result = await response.json();
            
            if (result.imageUrl) {
                setGeneratedImage(result.imageUrl);
                console.log('✅ AI-generated image ready!');
            } else {
                setError(result.message || 'Image generation not available (Imagen API not configured)');
            }
            setRegenerating(false);
        } catch (err) {
            console.error('Image generation failed:', err);
            setError('Failed to generate AI image. Using canvas-based graphic.');
            setRegenerating(false);
        }
    };

    const handleRegenerateWithBrand = async () => {
        setRegenerating(true);
        try {
            const response = await fetch('http://localhost:3001/api/graphics/generate-with-brand', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    topic: data.square?.title || 'Your Topic',
                    brandSettings: brandSettings,
                    format: selectedFormat
                })
            });
            const newGraphic = await response.json();
            // Update the data with new graphic
            Object.assign(data, newGraphic);
            setRegenerating(false);
        } catch (err) {
            console.error('Regeneration failed:', err);
            setError('Failed to regenerate with brand settings');
            setRegenerating(false);
        }
    };

    // Parse enhanced graphic data structure with error handling
    const data = (() => {
        try {
            if (!graphicData) return {};
            if (typeof graphicData === 'string') {
                try {
                    return JSON.parse(graphicData);
                } catch {
                    console.warn('Failed to parse graphicData, using fallback');
                    return {};
                }
            }
            return graphicData;
        } catch (err) {
            console.error('Error processing graphic data:', err);
            setError('Failed to load graphic data');
            return {};
        }
    })();

    // Extract design system if available
    const designSystem = data.designSystem || {};
    const colorPalette = designSystem.colorPalette || {};
    
    // Create palette from brand settings or design system
    const brandPalette = {
        bg: brandSettings.backgroundColor || '#F8F9FA',
        text: '#0A0E27',
        accent: brandSettings.primaryColor || '#6C63FF',
        secondary: brandSettings.secondaryColor || '#764ba2',
        font: brandSettings.fontStyle || 'Inter, sans-serif'
    };

    // Create palette from AI design system
    const aiPalette = colorPalette.primary ? {
        bg: colorPalette.background?.split(' ')[0] || brandSettings.backgroundColor || '#F8F9FA',
        text: colorPalette.primary?.split(' ')[0] || '#0A0E27',
        accent: colorPalette.accent?.split(' ')[0] || brandSettings.primaryColor || '#6C63FF',
        secondary: colorPalette.secondary?.split(' ')[0] || brandSettings.secondaryColor || '#FFD93D',
        font: 'Inter, sans-serif'
    } : null;

    // Helper function to determine if background is dark
    const isBackgroundDark = (bgColor) => {
        if (!bgColor || bgColor.includes('gradient')) return true;
        const hex = bgColor.replace('#', '');
        const r = parseInt(hex.substr(0, 2), 16);
        const g = parseInt(hex.substr(2, 2), 16);
        const b = parseInt(hex.substr(4, 2), 16);
        const brightness = (r * 299 + g * 587 + b * 114) / 1000;
        return brightness < 128;
    };

    // Prioritize brand palette when available, then AI palette, then theme
    let activePalette = (theme === 'ai-custom' && aiPalette) 
        ? aiPalette 
        : theme === 'brand' 
            ? brandPalette 
            : PALETTES[theme] || PALETTES.minimalist;
    
    // Ensure text is readable against background
    const isDark = isBackgroundDark(activePalette.bg);
    activePalette = {
        ...activePalette,
        text: isDark ? '#FFFFFF' : '#0A0E27',
        readableText: isDark ? 'rgba(255,255,255,0.95)' : 'rgba(0,0,0,0.9)'
    };

    // Get content for selected format
    const content = data[selectedFormat] || {
        title: "Your Amazing Headline",
        description: "Compelling content that captures attention"
    };

    // Clean up description - remove design system descriptions
    const cleanDescription = (desc) => {
        if (!desc) return "";
        // If description starts with style descriptions like "Neo-Brutalism", "Tech Noir", etc., 
        // it's likely a design system description, not actual content
        const styleKeywords = ['neo-brutalism', 'tech noir', 'glassmorphism', 'minimalism', 'background:', 'main element:', 'style'];
        const lowerDesc = desc.toLowerCase();
        
        if (styleKeywords.some(keyword => lowerDesc.includes(keyword) && lowerDesc.indexOf(keyword) < 100)) {
            // This is a design description, not content - return empty or extract only actual content
            return "";
        }
        
        // Return first sentence or first 120 characters
        const firstSentence = desc.split(/[.!?]/)[0];
        return firstSentence.length > 120 ? firstSentence.substring(0, 120) + '...' : firstSentence;
    };

    // Handle carousel slides
    const carouselSlides = data.carousel?.slides || [];

    const handleDownload = async () => {
        if (!canvasRef.current) return;

        try {
            const canvas = await html2canvas(canvasRef.current);
            const image = canvas.toDataURL("image/png");

            const link = document.createElement("a");
            link.href = image;
            link.download = `wiz-graphic-${selectedFormat}-${selectedFormat === 'carousel' ? `slide${currentSlide + 1}` : 'final'}.png`;
            link.click();
        } catch (err) {
            console.error("Download failed", err);
        }
    };

    const getContainerStyle = () => {
        const { width, height } = FORMATS[selectedFormat];
        return {
            width: `${width}px`,
            height: `${height}px`,
            position: 'relative',
            background: activePalette.bg,
            color: activePalette.text,
            fontFamily: activePalette.font,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            boxSizing: 'border-box'
        };
    };

    const renderContent = () => {
        const isCarousel = selectedFormat === 'carousel';
        // Use specific carousel data if available, otherwise fallback
        const slideData = isCarousel && carouselSlides ? carouselSlides[currentSlide] : content;

        const title = (isCarousel && slideData) ? (slideData?.title || `Slide ${currentSlide + 1}`) : (content.title || "No Title");
        const rawBody = (isCarousel && slideData) ? (slideData?.content || "") : (content.description || "");
        const body = cleanDescription(rawBody);

        // THUMBNAIL LAYOUT
        if (selectedFormat === 'thumbnail') {
            return (
                <div style={{ width: '100%', height: '100%', display: 'flex', padding: '60px' }}>
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', zIndex: 2 }}>
                        <div style={{
                            background: activePalette.accent,
                            color: '#fff',
                            padding: '10px 20px',
                            borderRadius: '4px',
                            alignSelf: 'flex-start',
                            fontWeight: 'bold',
                            marginBottom: '20px',
                            textTransform: 'uppercase',
                            fontSize: '24px'
                        }}>
                            New Video
                        </div>
                        <h1 style={{ fontSize: '90px', fontWeight: '900', lineHeight: 1.1, marginBottom: '20px', color: activePalette.text, textShadow: '0 4px 10px rgba(0,0,0,0.5)' }}>
                            {title}
                        </h1>
                        {body && body.length > 0 ? (
                            <div style={{ fontSize: '32px', opacity: 0.95, color: activePalette.text }}>
                                {body.substring(0, 80)}
                            </div>
                        ) : (
                            <div style={{ display: 'flex', gap: '15px', marginTop: '20px' }}>
                                <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: activePalette.accent, opacity: 0.4 }}></div>
                                <div style={{ width: '90px', height: '60px', borderRadius: '10px', background: activePalette.secondary || activePalette.accent, opacity: 0.3 }}></div>
                            </div>
                        )}
                    </div>
                    {/* Visual Element Placeholder */}
                    <div style={{ 
                        width: '400px', 
                        height: '400px',
                        background: `linear-gradient(135deg, ${activePalette.accent}40, ${activePalette.secondary || activePalette.accent}20)`, 
                        borderRadius: '20px', 
                        marginLeft: '40px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        <div style={{ width: '250px', height: '250px', borderRadius: '50%', background: activePalette.accent, opacity: 0.3 }}></div>
                    </div>
                </div>
            );
        }

        // CAROUSEL & SQUARE LAYOUT
        return (
            <div style={{ width: '100%', height: '100%', padding: '80px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `2px solid ${activePalette.accent}40`, paddingBottom: '30px' }}>
                    <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                        {brandSettings.logoUrl ? (
                            <img src={brandSettings.logoUrl} alt="Brand Logo" style={{ width: '50px', height: '50px', objectFit: 'contain' }} />
                        ) : (
                            <div style={{ width: '50px', height: '50px', borderRadius: '50%', background: brandSettings.primaryColor || activePalette.accent }}></div>
                        )}
                        <span style={{ fontWeight: '600', fontSize: '24px', color: activePalette.text }}>{brandSettings.brandName}</span>
                    </div>
                    {isCarousel && (
                        <div style={{ fontSize: '24px', opacity: 0.6 }}>
                            {currentSlide + 1} / {content.slides?.length || 4}
                        </div>
                    )}
                </div>

                {/* Main Body */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                    <h1 style={{ fontSize: '72px', fontWeight: '800', lineHeight: 1.2, marginBottom: '40px', color: activePalette.text, textShadow: '0 2px 8px rgba(0,0,0,0.3)' }}>
                        {title}
                    </h1>
                    {body && body.length > 0 ? (
                        <p style={{ fontSize: '36px', lineHeight: 1.5, color: activePalette.text, opacity: 0.95, whiteSpace: 'pre-wrap' }}>
                            {body}
                        </p>
                    ) : (
                        <div style={{ display: 'flex', gap: '30px', marginTop: '20px' }}>
                            <div style={{ width: '120px', height: '120px', borderRadius: '50%', background: activePalette.accent, opacity: 0.3 }}></div>
                            <div style={{ width: '180px', height: '120px', borderRadius: '20px', background: activePalette.secondary || activePalette.accent, opacity: 0.2 }}></div>
                            <div style={{ width: '120px', height: '120px', borderRadius: '50%', background: activePalette.accent, opacity: 0.15 }}></div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div style={{ borderTop: `1px solid ${activePalette.text}20`, paddingTop: '30px', display: 'flex', justifyContent: 'space-between', opacity: 0.8, fontSize: '20px', color: activePalette.text }}>
                    <span>{brandSettings.website || 'www.yourwebsite.com'}</span>
                    <span>{brandSettings.handle || '@yourhandle'}</span>
                </div>

                {/* Carousel Swipe Indicator */}
                {isCarousel && currentSlide < (content.slides?.length || 4) - 1 && (
                    <div style={{ position: 'absolute', bottom: '30px', right: '30px', fontSize: '40px', color: activePalette.accent, animation: 'bounce 2s infinite' }}>
                        →
                    </div>
                )}
            </div>
        );
    };

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.95)', zIndex: 200,
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            gap: '1.5rem',
            overflow: 'auto',
            padding: '2rem'
        }} onClick={onClose}>

            {error && (
                <div style={{
                    position: 'absolute',
                    top: '2rem',
                    background: 'rgba(239, 68, 68, 0.2)',
                    color: '#FCA5A5',
                    padding: '1rem 2rem',
                    borderRadius: '8px',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    zIndex: 201
                }} onClick={e => e.stopPropagation()}>
                    ⚠️ {error}
                </div>
            )}

            {/* Close Button */}
            <button
                onClick={onClose}
                style={{
                    position: 'absolute',
                    top: '1rem',
                    right: '1rem',
                    padding: '0.5rem 1.5rem',
                    border: 'none',
                    borderRadius: '8px',
                    background: 'rgba(255,255,255,0.1)',
                    color: 'white',
                    cursor: 'pointer',
                    fontSize: '1rem',
                    fontWeight: 'bold',
                    zIndex: 201,
                    transition: 'all 0.2s'
                }}
                onMouseOver={(e) => e.target.style.background = 'rgba(255,255,255,0.2)'}
                onMouseOut={(e) => e.target.style.background = 'rgba(255,255,255,0.1)'}
            >
                Close ✕
            </button>

            {/* Brand Settings Button */}
            <button
                onClick={() => setShowBrandSettings(!showBrandSettings)}
                style={{
                    position: 'absolute',
                    top: '1rem',
                    right: '9rem',
                    padding: '0.5rem 1.5rem',
                    border: 'none',
                    borderRadius: '8px',
                    background: showBrandSettings ? 'rgba(102, 126, 234, 0.3)' : 'rgba(255,255,255,0.1)',
                    color: 'white',
                    cursor: 'pointer',
                    fontSize: '1rem',
                    fontWeight: 'bold',
                    zIndex: 201,
                    transition: 'all 0.2s'
                }}
                onMouseOver={(e) => e.target.style.background = showBrandSettings ? 'rgba(102, 126, 234, 0.4)' : 'rgba(255,255,255,0.2)'}
                onMouseOut={(e) => e.target.style.background = showBrandSettings ? 'rgba(102, 126, 234, 0.3)' : 'rgba(255,255,255,0.1)'}
            >
                🎨 Brand
            </button>

            {/* Brand Settings Panel */}
            {showBrandSettings && (
                <div style={{
                    position: 'absolute',
                    top: '5rem',
                    right: '1rem',
                    background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
                    padding: '2rem',
                    borderRadius: '16px',
                    border: '1px solid rgba(255,255,255,0.1)',
                    width: '400px',
                    maxHeight: '70vh',
                    overflowY: 'auto',
                    zIndex: 202,
                    boxShadow: '0 20px 60px rgba(0,0,0,0.5)'
                }} onClick={e => e.stopPropagation()}>
                    <h3 style={{ color: 'white', marginBottom: '1.5rem', fontSize: '1.5rem', fontWeight: 'bold' }}>Brand Customization</h3>
                    
                    {/* Brand Name */}
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem', display: 'block', marginBottom: '0.5rem' }}>Brand Name</label>
                        <input
                            type="text"
                            value={brandSettings.brandName}
                            onChange={(e) => saveBrandSettings({ ...brandSettings, brandName: e.target.value })}
                            style={{
                                width: '100%',
                                padding: '0.75rem',
                                background: 'rgba(255,255,255,0.05)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '8px',
                                color: 'white',
                                fontSize: '1rem'
                            }}
                            placeholder="Your Brand"
                        />
                    </div>

                    {/* Logo URL */}
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem', display: 'block', marginBottom: '0.5rem' }}>Logo URL</label>
                        <input
                            type="text"
                            value={brandSettings.logoUrl}
                            onChange={(e) => saveBrandSettings({ ...brandSettings, logoUrl: e.target.value })}
                            style={{
                                width: '100%',
                                padding: '0.75rem',
                                background: 'rgba(255,255,255,0.05)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '8px',
                                color: 'white',
                                fontSize: '1rem'
                            }}
                            placeholder="https://your-logo.png"
                        />
                        {brandSettings.logoUrl && (
                            <div style={{ marginTop: '0.5rem', padding: '0.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <img src={brandSettings.logoUrl} alt="Logo preview" style={{ maxWidth: '100px', maxHeight: '100px', objectFit: 'contain' }} />
                            </div>
                        )}
                    </div>

                    {/* Primary Color */}
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem', display: 'block', marginBottom: '0.5rem' }}>Primary Color</label>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                            <input
                                type="color"
                                value={brandSettings.primaryColor}
                                onChange={(e) => saveBrandSettings({ ...brandSettings, primaryColor: e.target.value })}
                                style={{ width: '60px', height: '40px', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
                            />
                            <input
                                type="text"
                                value={brandSettings.primaryColor}
                                onChange={(e) => saveBrandSettings({ ...brandSettings, primaryColor: e.target.value })}
                                style={{
                                    flex: 1,
                                    padding: '0.75rem',
                                    background: 'rgba(255,255,255,0.05)',
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    borderRadius: '8px',
                                    color: 'white',
                                    fontSize: '1rem'
                                }}
                            />
                        </div>
                    </div>

                    {/* Secondary Color */}
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem', display: 'block', marginBottom: '0.5rem' }}>Secondary Color</label>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                            <input
                                type="color"
                                value={brandSettings.secondaryColor}
                                onChange={(e) => saveBrandSettings({ ...brandSettings, secondaryColor: e.target.value })}
                                style={{ width: '60px', height: '40px', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
                            />
                            <input
                                type="text"
                                value={brandSettings.secondaryColor}
                                onChange={(e) => saveBrandSettings({ ...brandSettings, secondaryColor: e.target.value })}
                                style={{
                                    flex: 1,
                                    padding: '0.75rem',
                                    background: 'rgba(255,255,255,0.05)',
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    borderRadius: '8px',
                                    color: 'white',
                                    fontSize: '1rem'
                                }}
                            />
                        </div>
                    </div>

                    {/* Accent Color */}
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem', display: 'block', marginBottom: '0.5rem' }}>Accent Color</label>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                            <input
                                type="color"
                                value={brandSettings.accentColor}
                                onChange={(e) => saveBrandSettings({ ...brandSettings, accentColor: e.target.value })}
                                style={{ width: '60px', height: '40px', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
                            />
                            <input
                                type="text"
                                value={brandSettings.accentColor}
                                onChange={(e) => saveBrandSettings({ ...brandSettings, accentColor: e.target.value })}
                                style={{
                                    flex: 1,
                                    padding: '0.75rem',
                                    background: 'rgba(255,255,255,0.05)',
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    borderRadius: '8px',
                                    color: 'white',
                                    fontSize: '1rem'
                                }}
                            />
                        </div>
                    </div>

                    {/* Background Color */}
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem', display: 'block', marginBottom: '0.5rem' }}>Background Color</label>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                            <input
                                type="color"
                                value={brandSettings.backgroundColor}
                                onChange={(e) => saveBrandSettings({ ...brandSettings, backgroundColor: e.target.value })}
                                style={{ width: '60px', height: '40px', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
                            />
                            <input
                                type="text"
                                value={brandSettings.backgroundColor}
                                onChange={(e) => saveBrandSettings({ ...brandSettings, backgroundColor: e.target.value })}
                                style={{
                                    flex: 1,
                                    padding: '0.75rem',
                                    background: 'rgba(255,255,255,0.05)',
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    borderRadius: '8px',
                                    color: 'white',
                                    fontSize: '1rem'
                                }}
                            />
                        </div>
                    </div>

                    {/* Website */}
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem', display: 'block', marginBottom: '0.5rem' }}>Website</label>
                        <input
                            type="text"
                            value={brandSettings.website || ''}
                            onChange={(e) => saveBrandSettings({ ...brandSettings, website: e.target.value })}
                            style={{
                                width: '100%',
                                padding: '0.75rem',
                                background: 'rgba(255,255,255,0.05)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '8px',
                                color: 'white',
                                fontSize: '1rem'
                            }}
                            placeholder="www.yourwebsite.com"
                        />
                    </div>

                    {/* Social Handle */}
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem', display: 'block', marginBottom: '0.5rem' }}>Social Handle</label>
                        <input
                            type="text"
                            value={brandSettings.handle || ''}
                            onChange={(e) => saveBrandSettings({ ...brandSettings, handle: e.target.value })}
                            style={{
                                width: '100%',
                                padding: '0.75rem',
                                background: 'rgba(255,255,255,0.05)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '8px',
                                color: 'white',
                                fontSize: '1rem'
                            }}
                            placeholder="@yourhandle"
                        />
                    </div>

                    {/* Font Style */}
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem', display: 'block', marginBottom: '0.5rem' }}>Font Style</label>
                        <select
                            value={brandSettings.fontStyle}
                            onChange={(e) => saveBrandSettings({ ...brandSettings, fontStyle: e.target.value })}
                            style={{
                                width: '100%',
                                padding: '0.75rem',
                                background: 'rgba(255,255,255,0.05)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '8px',
                                color: 'white',
                                fontSize: '1rem'
                            }}
                        >
                            <option value="Modern Sans-serif">Modern Sans-serif</option>
                            <option value="Bold Display">Bold Display</option>
                            <option value="Elegant Serif">Elegant Serif</option>
                            <option value="Corporate Professional">Corporate Professional</option>
                            <option value="Playful Rounded">Playful Rounded</option>
                        </select>
                    </div>

                    {/* Style Preference */}
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem', display: 'block', marginBottom: '0.5rem' }}>Style Preference (for AI)</label>
                        <textarea
                            value={brandSettings.stylePreference}
                            onChange={(e) => saveBrandSettings({ ...brandSettings, stylePreference: e.target.value })}
                            style={{
                                width: '100%',
                                padding: '0.75rem',
                                background: 'rgba(255,255,255,0.05)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '8px',
                                color: 'white',
                                fontSize: '1rem',
                                minHeight: '80px',
                                resize: 'vertical'
                            }}
                            placeholder="E.g., Clean and minimal with bold headlines, tech-forward, professional but approachable"
                        />
                    </div>

                    {/* Apply Brand Button */}
                    <button
                        onClick={() => {
                            setTheme('ai-custom');
                            setShowBrandSettings(false);
                        }}
                        style={{
                            width: '100%',
                            padding: '1rem',
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            border: 'none',
                            borderRadius: '8px',
                            color: 'white',
                            fontSize: '1rem',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            transition: 'transform 0.2s'
                        }}
                        onMouseOver={(e) => e.target.style.transform = 'scale(1.02)'}
                        onMouseOut={(e) => e.target.style.transform = 'scale(1)'}
                    >
                        Apply to Current Graphic
                    </button>
                </div>
            )}

            {/* Toolbar */}
            <div style={{ display: 'flex', gap: '2rem', alignItems: 'center', background: '#1e293b', padding: '1rem 2rem', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)' }} onClick={e => e.stopPropagation()}>

                {/* Format Selector */}
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {Object.entries(FORMATS).map(([key, config]) => (
                        <button
                            key={key}
                            onClick={() => { setSelectedFormat(key); setCurrentSlide(0); }}
                            style={{
                                padding: '0.6rem 1rem',
                                border: 'none',
                                borderRadius: '8px',
                                background: selectedFormat === key ? 'var(--accent-primary)' : 'rgba(255,255,255,0.1)',
                                color: 'white',
                                cursor: 'pointer',
                                fontSize: '0.9rem',
                                display: 'flex', gap: '6px', alignItems: 'center'
                            }}
                        >
                            <span>{config.icon}</span>
                            {config.label.split(' ')[0]}
                        </button>
                    ))}
                </div>

                <div style={{ width: '1px', height: '30px', background: 'rgba(255,255,255,0.2)' }}></div>

                {/* Theme Selector */}
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {/* AI Custom Theme Toggle */}
                    {data.colors && (
                        <div
                            onClick={() => setTheme('ai-custom')}
                            style={{
                                width: '30px', height: '30px', borderRadius: '50%',
                                background: `linear-gradient(45deg, ${data.colors[0]}, ${data.colors[1]})`,
                                border: theme === 'ai-custom' ? '2px solid white' : '2px solid transparent',
                                cursor: 'pointer',
                                position: 'relative',
                                boxShadow: '0 0 10px rgba(255,255,255,0.2)'
                            }}
                            title="AI Recommended"
                        ></div>
                    )}
                    {Object.keys(PALETTES).filter(t => t !== 'brand').map(t => (
                        <div
                            key={t}
                            onClick={() => setTheme(t)}
                            style={{
                                width: '30px', height: '30px', borderRadius: '50%',
                                background: PALETTES[t].text === '#fff' ? PALETTES[t].bg : PALETTES[t].bg,
                                border: theme === t ? '2px solid white' : '2px solid transparent',
                                cursor: 'pointer',
                                position: 'relative'
                            }}
                            title={t}
                        >
                            {PALETTES[t].text === '#1e293b' && <div style={{ position: 'absolute', inset: 0, background: PALETTES[t].text, opacity: 0.1, borderRadius: '50%' }}></div>}
                        </div>
                    ))}
                    {/* Brand Colors Theme */}
                    <div
                        onClick={() => setTheme('brand')}
                        style={{
                            width: '30px', height: '30px', borderRadius: '50%',
                            background: `linear-gradient(135deg, ${brandSettings.primaryColor}, ${brandSettings.secondaryColor})`,
                            border: theme === 'brand' ? '2px solid white' : '2px solid transparent',
                            cursor: 'pointer',
                            position: 'relative',
                            boxShadow: '0 0 10px rgba(255,255,255,0.2)'
                        }}
                        title="Your Brand Colors"
                    >
                        <span style={{ position: 'absolute', top: '-2px', right: '-2px', fontSize: '10px' }}>🎨</span>
                    </div>
                </div>

                <div style={{ width: '1px', height: '30px', background: 'rgba(255,255,255,0.2)' }}></div>

                {/* Generate with AI Button */}
                <button 
                    onClick={handleGenerateWithAI}
                    disabled={regenerating}
                    style={{ 
                        padding: '0.6rem 1.5rem', 
                        borderRadius: '8px',
                        background: regenerating ? 'rgba(102, 126, 234, 0.3)' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        border: 'none',
                        color: 'white',
                        cursor: regenerating ? 'not-allowed' : 'pointer',
                        fontWeight: 'bold',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        transition: 'all 0.2s'
                    }}
                >
                    {regenerating ? '⏳ Generating...' : '🎨 Generate with AI'}
                </button>

                <button onClick={handleDownload} className="btn-primary" style={{ padding: '0.6rem 1.5rem', borderRadius: '8px' }}>
                    Download PNG
                </button>
                <button onClick={onClose} style={{ padding: '0.6rem 1.5rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.3)', background: 'transparent', color: 'white', cursor: 'pointer' }}>
                    Close
                </button>
            </div>

            {/* Canvas Preview Area */}
            <div style={{
                position: 'relative',
                width: '100%',
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden'
            }} onClick={e => e.stopPropagation()}>

                {/* AI Generated Image Display */}
                {generatedImage && (
                    <div style={{
                        position: 'absolute',
                        top: '20px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        background: 'rgba(102, 126, 234, 0.9)',
                        padding: '1rem 2rem',
                        borderRadius: '12px',
                        zIndex: 200,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '1rem',
                        boxShadow: '0 10px 40px rgba(0,0,0,0.5)'
                    }}>
                        <span style={{ color: 'white', fontWeight: 'bold' }}>✨ AI Image Generated!</span>
                        <button
                            onClick={() => window.open(generatedImage, '_blank')}
                            style={{
                                padding: '0.5rem 1rem',
                                background: 'white',
                                border: 'none',
                                borderRadius: '6px',
                                color: '#667eea',
                                fontWeight: 'bold',
                                cursor: 'pointer'
                            }}
                        >
                            View Full Image
                        </button>
                        <button
                            onClick={() => setGeneratedImage(null)}
                            style={{
                                padding: '0.5rem',
                                background: 'transparent',
                                border: 'none',
                                color: 'white',
                                cursor: 'pointer',
                                fontSize: '1.2rem'
                            }}
                        >
                            ✕
                        </button>
                    </div>
                )}

                {selectedFormat === 'carousel' && (
                    <div style={{ position: 'absolute', left: '20px', zIndex: 10, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {content.slides?.map((_, idx) => (
                            <button
                                key={idx}
                                onClick={() => setCurrentSlide(idx)}
                                style={{
                                    width: '40px', height: '40px',
                                    borderRadius: '50%',
                                    border: 'none',
                                    background: currentSlide === idx ? 'var(--accent-primary)' : 'rgba(255,255,255,0.2)',
                                    color: 'white',
                                    cursor: 'pointer',
                                    fontWeight: 'bold'
                                }}
                            >
                                {idx + 1}
                            </button>
                        ))}
                    </div>
                )}

                <div style={{
                    transform: 'scale(0.45)', // Fixed scale for preview visibility
                    transformOrigin: 'center',
                    boxShadow: '0 50px 100px rgba(0,0,0,0.5)',
                    border: '1px solid rgba(255,255,255,0.1)'
                }}>
                    <div ref={canvasRef} style={getContainerStyle()}>
                        {renderContent()}
                    </div>
                </div>
            </div>

            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem' }}>
                Previewing: {FORMATS[selectedFormat].label} ({FORMATS[selectedFormat].width}x{FORMATS[selectedFormat].height}px)
            </p>
        </div>
    );
};

export default GraphicGenerator;
