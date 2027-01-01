import { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import * as api from '../../services/api';
import toast from 'react-hot-toast';
import confetti from 'canvas-confetti';
import PlatformComparison from '../Analytics/PlatformComparison';
import GraphicGenerator from '../Graphics/GraphicGenerator';
import WizSmartSuggestions from '../Wiz/WizSmartSuggestions';
import WizQuickActions from '../Wiz/WizQuickActions';
import WizTonePresets from '../Wiz/WizTonePresets';
import { generateCalendarLink } from '../../utils/calendar';

const PostView = ({ item, onClose }) => {
    const { audience, updateScheduleItem, schedule } = useApp();

    // Always use the latest version of the item from the global schedule
    const liveItem = schedule?.find(i => i.id === item.id) || item;

    // Generator State
    const [genContext, setGenContext] = useState('');
    const [postType, setPostType] = useState('Educational');
    const [isGenerating, setIsGenerating] = useState(false);

    // Style Selection State
    const [styles, setStyles] = useState([
        'Educational', 'Story', 'Case Study', 'Contrarian', 'Question',
        'Listicle', 'How-to', 'Industry News', 'Prediction', 'Deep Dive'
    ]);
    const [isAddingStyle, setIsAddingStyle] = useState(false);
    const [newStyle, setNewStyle] = useState('');

    const handleAddStyle = () => {
        if (newStyle.trim()) {
            setStyles([...styles, newStyle.trim()]);
            setPostType(newStyle.trim());
            setNewStyle('');
            setIsAddingStyle(false);
        }
    };

    // Bot State
    const [isRefining, setIsRefining] = useState(false);
    const [instruction, setInstruction] = useState('');

    // Platform State
    const [selectedPlatform, setSelectedPlatform] = useState('LinkedIn');
    const [isRepurposing, setIsRepurposing] = useState(false);
    const [platformContent, setPlatformContent] = useState({}); // Cache repurposed content
    const [showGraphicGenerator, setShowGraphicGenerator] = useState(false);

    // Workflow data state
    const [workflowData, setWorkflowData] = useState(null);
    const [showWorkflowInsights, setShowWorkflowInsights] = useState(false);
    const [platformAnalysis, setPlatformAnalysis] = useState(null);
    const [showPlatformAnalysis, setShowPlatformAnalysis] = useState(false);

    // Placeholder for prediction functionality (can be enhanced later)
    const handlePredict = (content) => {
        // Optional: Add analytics prediction logic here
        console.log('Predicting performance for:', content?.substring(0, 50) + '...');
    };

    const handleAnalyzePlatforms = async () => {
        if (!liveItem.draftContent) {
            toast.error('Generate a draft first');
            return;
        }

        setShowPlatformAnalysis(true); // Show loading state immediately
        const toastId = toast.loading('Analyzing cross-platform performance...');
        try {
            const response = await fetch(`http://localhost:3001/api/posts/${liveItem.id}/platform-analysis`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const analysis = await response.json();
            console.log('Platform analysis result:', analysis);
            setPlatformAnalysis(analysis);
            toast.success('Analysis complete!', { id: toastId });
        } catch (err) {
            console.error('Platform analysis failed:', err);
            toast.error('Analysis failed: ' + err.message, { id: toastId });
            setShowPlatformAnalysis(false); // Hide on error
            setPlatformAnalysis(null);
        }
    };

    const handleGenerate = async () => {
        // ... (existing generate logic)
        if (!genContext) return;
        setIsGenerating(true);
        const toastId = toast.loading('Wiz experts are crafting your post...');
        try {
            const updatedPost = await api.generatePostDraft(liveItem.id, genContext, postType);
            updateScheduleItem(liveItem.id, {
                draftContent: updatedPost.draftContent,
                graphicIdea: updatedPost.graphicIdea
            });

            // Store enhanced workflow data if available
            if (updatedPost.workflowData) {
                setWorkflowData(updatedPost.workflowData);
            }

            toast.success('🎉 Expert workflow complete!', { id: toastId });

            confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
        } catch (err) {
            console.error("Generation failed", err);
            toast.error('Failed to generate post.', { id: toastId });
        } finally {
            setIsGenerating(false);
        }
    };



    const handleRefine = async (quickInstruction = null) => {
        const finalInstruction = quickInstruction || instruction;
        if (!finalInstruction || !liveItem.draftContent) return;

        setIsRefining(true);
        const toastId = toast.loading('Wiz is refining your post...');
        try {
            const updatedPost = await api.refinePost(liveItem.id, finalInstruction);
            updateScheduleItem(liveItem.id, {
                draftContent: updatedPost.draftContent
            });
            setInstruction('');
            toast.success('✨ Post refined successfully!', { id: toastId });


        } catch (err) {
            console.error("Refinement failed", err);
            toast.error('Failed to refine post.', { id: toastId });
        } finally {
            setIsRefining(false);
        }
    };

    // ... (rest of existing handlers: handlePlatformChange, handleGenerateGraphic)

    const handlePlatformChange = async (platform) => {
        if (platform === selectedPlatform) return;

        // If it's the original platform (default LinkedIn), revert to original
        if (platform === 'LinkedIn' && liveItem.draftContent) {
            // Save current content if needed
            if (selectedPlatform !== 'LinkedIn' && liveItem.draftContent) {
                setPlatformContent(prev => ({ ...prev, [selectedPlatform]: liveItem.draftContent }));
            }
            // Restore original LinkedIn content
            const originalContent = platformContent['LinkedIn'] || liveItem.draftContent;
            setSelectedPlatform(platform);
            updateScheduleItem(liveItem.id, { draftContent: originalContent });
            handlePredict(originalContent);
            return;
        }

        // If we already have content for this platform, use it
        if (platformContent[platform]) {
            // Save current platform content first
            if (selectedPlatform && liveItem.draftContent) {
                setPlatformContent(prev => ({ ...prev, [selectedPlatform]: liveItem.draftContent }));
            }
            setSelectedPlatform(platform);
            updateScheduleItem(liveItem.id, { draftContent: platformContent[platform] });
            handlePredict(platformContent[platform]);
            return;
        }

        // Otherwise repurpose (only if there's content)
        if (!liveItem.draftContent) {
            // Just switch platform without repurposing if there's no content yet
            setSelectedPlatform(platform);
            return;
        }

        // Save current platform content before switching
        if (selectedPlatform === 'LinkedIn' && !platformContent['LinkedIn']) {
            setPlatformContent(prev => ({ ...prev, LinkedIn: liveItem.draftContent }));
        } else if (selectedPlatform && liveItem.draftContent) {
            setPlatformContent(prev => ({ ...prev, [selectedPlatform]: liveItem.draftContent }));
        }

        setIsRepurposing(true);
        setSelectedPlatform(platform);
        const toastId = toast.loading(`Repurposing for ${platform}...`);
        try {
            console.log('🔄 Repurposing content for:', platform);
            const result = await api.repurposePost(liveItem.id, platform);
            console.log('✅ Repurposed result:', result);
            setPlatformContent(prev => ({ ...prev, [platform]: result.content }));

            // Update visible content
            updateScheduleItem(liveItem.id, { draftContent: result.content });
            toast.success(`✨ Converted for ${platform}!`, { id: toastId });

            // Predict for new content
            handlePredict(result.content);

        } catch (err) {
            console.error("Repurposing failed", err);
            toast.error("Failed to repurpose content", { id: toastId });
            setSelectedPlatform('LinkedIn'); // Revert on error
        } finally {
            setIsRepurposing(false);
        }
    };

    const handleGenerateGraphic = async () => {
        const toastId = toast.loading('Generating visual concept...');
        try {
            const result = await api.generateGraphic(liveItem.id, selectedPlatform);
            updateScheduleItem(liveItem.id, { graphicIdea: JSON.stringify(result) });
            toast.success('Visual concept generated!', { id: toastId });
        } catch (err) {
            console.error("Graphic gen failed", err);
            toast.error("Failed to generate graphic", { id: toastId });
        }
    };

    // Safety check AFTER all hooks
    if (!liveItem) {
        console.error('PostView: liveItem is null or undefined');
        return null;
    }

    const hasDraft = !!liveItem.draftContent;

    // Auto-load platform analysis when draft is available
    // DISABLED: This causes errors because schedule items aren't in the database yet
    // Only works after the schedule is saved/finalized
    // useEffect(() => {
    //     if (hasDraft && !platformAnalysis) {
    //         const timer = setTimeout(() => handleAnalyzePlatforms(), 500);
    //         return () => clearTimeout(timer);
    //     }
    // }, [hasDraft]);


    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)',
            zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center',
            animation: 'fadeIn 0.2s ease-out'
        }} onClick={onClose}>

            <div
                className="glass-panel slide-in-right"
                onMouseDown={(e) => e.stopPropagation()}
                onClick={(e) => e.stopPropagation()}
                style={{
                    width: '95%',
                    maxWidth: '1400px',
                    height: '90vh',
                    padding: '2rem',
                    display: 'grid',
                    gridTemplateColumns: hasDraft ? '1fr 1.2fr 1fr' : '1fr 2fr',
                    gap: '1.5rem',
                    overflowY: 'auto'
                }}
            >
                {/* Left: Details & Graphic */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {/* ... (Existing Left column content: Header, Tabs, Reason, PlatformComparison) */}
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                            <h2 style={{ fontSize: '1.5rem', margin: 0 }}>{liveItem.day}: {liveItem.topic}</h2>
                            <button
                                onClick={() => window.open(generateCalendarLink(liveItem), '_blank')}
                                style={{
                                    padding: '0.5rem 1rem',
                                    borderRadius: '8px',
                                    border: 'none',
                                    background: 'var(--accent-primary)',
                                    color: 'white',
                                    cursor: 'pointer',
                                    fontSize: '0.85rem',
                                    fontWeight: '600',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    transition: 'all 0.2s ease',
                                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                                }}
                            >
                                Add to Calendar
                            </button>
                        </div>

                        {/* Platform Tabs */}
                        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', background: 'rgba(255,255,255,0.05)', padding: '0.5rem', borderRadius: '12px' }}>
                            {['LinkedIn', 'X', 'Instagram'].map(platform => (
                                <button
                                    key={platform}
                                    onClick={() => handlePlatformChange(platform)}
                                    disabled={isRepurposing}
                                    style={{
                                        flex: 1,
                                        padding: '0.5rem',
                                        borderRadius: '8px',
                                        border: 'none',
                                        background: selectedPlatform === platform ? 'var(--accent-primary)' : 'transparent',
                                        color: selectedPlatform === platform ? 'white' : 'var(--text-secondary)',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s ease',
                                        fontWeight: selectedPlatform === platform ? '600' : 'normal'
                                    }}
                                >
                                    {platform}
                                </button>
                            ))}
                        </div>

                        {/* Expert Workflow Insights */}
                        {workflowData && (
                            <div style={{ background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1), rgba(139, 92, 246, 0.1))', padding: '1rem', borderRadius: '12px', border: '1px solid var(--accent-primary)', marginBottom: '1rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                    <h4 style={{ margin: 0, fontSize: '0.9rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                        🎯 Expert Insights
                                    </h4>
                                    <button
                                        onClick={() => setShowWorkflowInsights(!showWorkflowInsights)}
                                        style={{ fontSize: '0.8rem', background: 'transparent', border: 'none', color: 'var(--accent-primary)', cursor: 'pointer', fontWeight: '600' }}
                                    >
                                        {showWorkflowInsights ? 'Hide' : 'Show'}
                                    </button>
                                </div>

                                {showWorkflowInsights && (
                                    <div style={{ fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.8rem', marginTop: '0.8rem' }}>
                                        {workflowData.ideaIntelligence && (
                                            <div>
                                                <strong style={{ color: 'var(--accent-primary)' }}>💡 Core Idea:</strong>
                                                <p style={{ margin: '0.3rem 0 0 0', color: 'var(--text-secondary)' }}>{workflowData.ideaIntelligence.coreIdea}</p>
                                                <p style={{ margin: '0.3rem 0 0 0', fontSize: '0.8rem', fontStyle: 'italic' }}>
                                                    Triggers: {workflowData.ideaIntelligence.emotionalTrigger}
                                                </p>
                                            </div>
                                        )}

                                        {workflowData.performancePrediction && (
                                            <div>
                                                <strong style={{ color: 'var(--accent-primary)' }}>📊 Predicted Performance:</strong>
                                                <p style={{ margin: '0.3rem 0 0 0', color: 'var(--text-secondary)' }}>
                                                    Engagement: {workflowData.performancePrediction.expectedEngagement}
                                                </p>
                                                <p style={{ margin: '0.3rem 0 0 0', fontSize: '0.8rem' }}>
                                                    Best Time: {workflowData.performancePrediction.optimalPostTime}
                                                </p>
                                            </div>
                                        )}

                                        {workflowData.platformGuidance && (
                                            <div>
                                                <strong style={{ color: 'var(--accent-primary)' }}>🎪 Platform Tips:</strong>
                                                <p style={{ margin: '0.3rem 0 0 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                                    {workflowData.platformGuidance[selectedPlatform.toLowerCase()] || 'Switch platforms to see specific guidance'}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Cross-Platform Analysis */}
                        {hasDraft && (
                            <div style={{ background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.1), rgba(139, 92, 246, 0.1))', padding: '1rem', borderRadius: '12px', border: '1px solid var(--accent-secondary)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                    <h4 style={{ margin: 0, fontSize: '0.9rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                        🎯 Cross-Platform Analysis
                                    </h4>
                                    <button
                                        onClick={handleAnalyzePlatforms}
                                        style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem', background: 'var(--accent-primary)', border: 'none', borderRadius: '6px', cursor: 'pointer', color: 'white', fontWeight: '600' }}
                                    >
                                        {showPlatformAnalysis ? 'Refresh' : 'Analyze'}
                                    </button>
                                </div>

                                {!showPlatformAnalysis && (
                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontStyle: 'italic', margin: '0.5rem 0 0 0' }}>
                                        💡 Save your schedule first, then click Analyze to compare platform performance
                                    </p>
                                )}

                                {showPlatformAnalysis && !platformAnalysis && (
                                    <div style={{ fontSize: '0.85rem', marginTop: '0.8rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                        <div className="spinner" style={{ margin: '1rem auto' }}></div>
                                        <p>Analyzing performance across platforms...</p>
                                    </div>
                                )}

                                {showPlatformAnalysis && platformAnalysis && (
                                    <div style={{ fontSize: '0.85rem', marginTop: '0.8rem' }}>
                                        {Object.entries(platformAnalysis.platforms || {}).map(([platform, data]) => (
                                            <div key={platform} style={{ background: 'rgba(0,0,0,0.2)', padding: '0.8rem', borderRadius: '8px', marginBottom: '0.8rem' }}>
                                                <strong style={{ color: 'var(--accent-primary)', textTransform: 'capitalize' }}>{platform}</strong>
                                                <div style={{ marginTop: '0.5rem', fontSize: '0.8rem' }}>
                                                    <p style={{ margin: '0.2rem 0' }}>📈 Reach: {data.predictedReach}</p>
                                                    <p style={{ margin: '0.2rem 0' }}>💚 Engagement: {data.predictedEngagement}</p>
                                                    {data.improvements && (
                                                        <details style={{ marginTop: '0.5rem' }}>
                                                            <summary style={{ cursor: 'pointer', fontWeight: '600' }}>💡 Improvements</summary>
                                                            <p style={{ margin: '0.3rem 0', fontSize: '0.75rem' }}>Hook: {data.improvements.hook}</p>
                                                            <p style={{ margin: '0.3rem 0', fontSize: '0.75rem' }}>Timing: {data.improvements.timing}</p>
                                                        </details>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                        {platformAnalysis.overallRecommendation && (
                                            <p style={{ marginTop: '0.8rem', fontSize: '0.8rem', color: 'var(--text-tertiary)', fontStyle: 'italic' }}>
                                                ⭐ {platformAnalysis.overallRecommendation}
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-glass)' }}>
                        <h4 style={{ marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Reasoning</h4>
                        <p style={{ fontStyle: 'italic', fontSize: '0.95rem' }}>"{liveItem.reasoning}"</p>
                    </div>

                    <PlatformComparison topic={liveItem.topic} />

                    {hasDraft && (
                        <div style={{ background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.1), rgba(139, 92, 246, 0.1))', padding: '1rem', borderRadius: '12px', border: '1px solid var(--accent-secondary)' }}>
                            <h4 style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'space-between' }}>
                                <span>Expert Visual Concepts</span>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <button
                                        onClick={() => setShowGraphicGenerator(true)}
                                        style={{ fontSize: '0.8rem', padding: '0.2rem 0.6rem', background: 'var(--accent-primary)', border: 'none', borderRadius: '4px', cursor: 'pointer', color: 'white' }}
                                    >
                                        View & Export
                                    </button>
                                    <button
                                        onClick={handleGenerateGraphic}
                                        style={{ fontSize: '0.8rem', padding: '0.2rem 0.6rem', background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: '4px', cursor: 'pointer', color: 'white' }}
                                    >
                                        Regenerate
                                    </button>
                                </div>
                            </h4>
                            <div style={{ fontSize: '0.9rem', whiteSpace: 'pre-wrap' }}>
                                {liveItem.graphicIdea && liveItem.graphicIdea.startsWith('{')
                                    ? (() => {
                                        try {
                                            const graphic = JSON.parse(liveItem.graphicIdea);

                                            // Check if it's the enhanced multi-format structure
                                            if (graphic.carousel || graphic.banner || graphic.thumbnail) {
                                                return (
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                                        {graphic.carousel && (
                                                            <div style={{ background: 'rgba(0,0,0,0.2)', padding: '0.8rem', borderRadius: '8px' }}>
                                                                <strong style={{ color: 'var(--accent-primary)', fontSize: '0.85rem' }}>📊 Carousel:</strong>
                                                                <p style={{ margin: '0.3rem 0', fontSize: '0.85rem' }}>{graphic.carousel.title}</p>
                                                                <p style={{ margin: '0.3rem 0', fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>{graphic.carousel.description}</p>
                                                            </div>
                                                        )}
                                                        {graphic.banner && (
                                                            <div style={{ background: 'rgba(0,0,0,0.2)', padding: '0.8rem', borderRadius: '8px' }}>
                                                                <strong style={{ color: 'var(--accent-primary)', fontSize: '0.85rem' }}>🖼️ Banner:</strong>
                                                                <p style={{ margin: '0.3rem 0', fontSize: '0.85rem' }}>{graphic.banner.title}</p>
                                                                <p style={{ margin: '0.3rem 0', fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>{graphic.banner.description}</p>
                                                            </div>
                                                        )}
                                                        {graphic.thumbnail && (
                                                            <div style={{ background: 'rgba(0,0,0,0.2)', padding: '0.8rem', borderRadius: '8px' }}>
                                                                <strong style={{ color: 'var(--accent-primary)', fontSize: '0.85rem' }}>🎯 Thumbnail:</strong>
                                                                <p style={{ margin: '0.3rem 0', fontSize: '0.85rem' }}>{graphic.thumbnail.title}</p>
                                                                <p style={{ margin: '0.3rem 0', fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>{graphic.thumbnail.focalElement}</p>
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            }

                                            // Fallback to old format
                                            const concept = graphic.square || graphic;
                                            const title = concept.title || graphic.title || 'Untitled';
                                            const description = concept.description || graphic.description || '';
                                            return <div>{title}<br /><br />{description}</div>;
                                        } catch (e) {
                                            console.error('Failed to parse graphic idea:', e);
                                            return <div>{liveItem.graphicIdea}</div>;
                                        }
                                    })()
                                    : (liveItem.graphicIdea || "No concept generated.")}
                            </div>
                        </div>
                    )}
                </div>

                {/* Right: Generator Wizard OR Preview */}
                <div style={{ flex: 1.2, display: 'flex', flexDirection: 'column', gap: '1rem' }}>

                    {!hasDraft ? (
                        // ... (Existing Generator Input)
                        <div style={{
                            background: 'var(--surface-light)',
                            padding: '2rem',
                            borderRadius: '12px',
                            border: '1px solid var(--border-glass)',
                            flex: 1,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '1.5rem'
                        }}>
                            {/* ... (Existing input fields - simplified for brevity of replacement, assuming structure holds) */}
                            <h3 style={{ fontSize: '1.2rem' }}>Create Your Post</h3>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Post Style</label>
                                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                    {styles.map(type => (
                                        <button
                                            key={type}
                                            onClick={() => setPostType(type)}
                                            style={{
                                                padding: '0.5rem 1rem',
                                                borderRadius: '20px',
                                                border: `1px solid ${postType === type ? 'var(--accent-primary)' : 'var(--border-glass)'}`,
                                                background: postType === type ? 'var(--accent-primary)' : 'transparent',
                                                color: 'white',
                                                cursor: 'pointer',
                                                transition: 'all 0.2s ease'
                                            }}
                                        >
                                            {type}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Key Context / Information</label>
                                <textarea
                                    value={genContext}
                                    onChange={(e) => setGenContext(e.target.value)}
                                    placeholder="e.g., We just launched v2.0 with dark mode. It increased engagement by 40%."
                                    style={{ width: '100%', height: '150px', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-glass)', background: 'rgba(0,0,0,0.2)', color: 'white' }}
                                />
                            </div>
                            <button className="btn-primary" onClick={handleGenerate} disabled={isGenerating || !genContext} style={{ padding: '1rem', borderRadius: '8px', fontSize: '1rem', marginTop: 'auto' }}>
                                {isGenerating ? 'Writing Post...' : 'Generate Draft'}
                            </button>
                        </div>
                    ) : null}

                    {/* Wiz Bot Panel - Always visible when draft exists */}
                    {hasDraft && (
                        // ... (Existing Bot Panel - simplified logic passing)
                        <div style={{ background: 'rgba(99, 102, 241, 0.05)', border: '1px solid var(--accent-primary)', borderRadius: '12px', padding: '1.5rem' }}>
                            {/* ... (WizSmartSuggestions, WizQuickActions, etc) */}
                            <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '700', letterSpacing: '1px' }}>WIZ</h3>
                            <WizSmartSuggestions content={liveItem.draftContent} onApplySuggestion={handleRefine} />
                            <WizQuickActions onAction={handleRefine} disabled={isRefining} />
                            <WizTonePresets onToneSelect={handleRefine} disabled={isRefining} />

                            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                                <input
                                    type="text"
                                    placeholder="Ask Wiz to refine your post..."
                                    value={instruction}
                                    onChange={(e) => setInstruction(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && handleRefine()}
                                    style={{ flex: 1, padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-glass)', background: 'rgba(0,0,0,0.3)', color: 'white' }}
                                />
                                <button onClick={() => handleRefine()} disabled={isRefining || !instruction} className="glass-button" style={{ padding: '0.5rem 1rem' }}>Refine</button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Column: Draft Preview & Persistence */}
                {hasDraft && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {/* Header with Regenerate Button */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <h3 style={{ fontSize: '1.2rem', margin: 0 }}>Draft Preview</h3>
                                {isRepurposing && (
                                    <span style={{ fontSize: '0.75rem', color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                        <span className="spinner" style={{ width: '12px', height: '12px', borderWidth: '2px' }}></span>
                                        Repurposing...
                                    </span>
                                )}
                            </div>
                            <button
                                onClick={() => {
                                    updateScheduleItem(liveItem.id, {
                                        draftContent: null,
                                        graphicIdea: null
                                    });
                                    setGenContext('');
                                    setPrediction(null);
                                    setPlatformContent({});
                                    setSelectedPlatform('LinkedIn');
                                }}
                                style={{
                                    padding: '0.5rem 1rem',
                                    borderRadius: '8px',
                                    border: '1px solid rgba(239, 68, 68, 0.3)',
                                    background: 'rgba(239, 68, 68, 0.2)',
                                    color: '#FCA5A5',
                                    cursor: 'pointer',
                                    fontSize: '0.85rem',
                                    fontWeight: '600'
                                }}
                            >
                                Start Over
                            </button>
                        </div>


                        {/* Preview Card */}
                        <div style={{
                            background: 'white',
                            borderRadius: '12px',
                            color: 'black',
                            padding: '1.5rem',
                            fontFamily: 'system-ui',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                            flex: 1,
                            overflowY: 'auto',
                            position: 'relative'
                        }}>
                            {/* Platform Badge */}
                            <div style={{
                                position: 'absolute',
                                top: '1rem',
                                right: '1rem',
                                padding: '0.3rem 0.8rem',
                                background: selectedPlatform === 'LinkedIn' ? '#0077B5' : selectedPlatform === 'X' ? '#000000' : '#E4405F',
                                color: 'white',
                                borderRadius: '12px',
                                fontSize: '0.7rem',
                                fontWeight: '600',
                                textTransform: 'uppercase',
                                letterSpacing: '0.5px'
                            }}>
                                {selectedPlatform}
                            </div>
                            {/* ... (Existing Preview Content) */}
                            <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
                                <div style={{ width: '48px', height: '48px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '1.2rem', fontWeight: 'bold' }}>
                                    {audience.role?.charAt(0) || 'U'}
                                </div>
                                <div>
                                    <div style={{ fontWeight: '600', fontSize: '0.95rem' }}>Your Name</div>
                                    <div style={{ fontSize: '0.8rem', color: '#666' }}>{audience.role}</div>
                                    <div style={{ fontSize: '0.75rem', color: '#999', marginTop: '2px' }}>Just now • 🌍</div>
                                </div>
                            </div>

                            {isRefining ? (
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '200px', color: '#666', flexDirection: 'column', gap: '1rem' }}>
                                    <div className="spinner"></div>
                                    <p>Wiz is refining your post...</p>
                                </div>
                            ) : (
                                <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6', fontSize: '0.95rem', marginBottom: '1rem' }}>
                                    {liveItem.draftContent}
                                </div>
                            )}

                            {/* Character Counter */}
                            {liveItem.draftContent && !isRefining && (
                                <div style={{
                                    marginTop: '12px',
                                    paddingTop: '12px',
                                    borderTop: '1px solid #eee',
                                    fontSize: '0.75rem',
                                    color: liveItem.draftContent.length > 3000 ? '#f59e0b' : '#10b981',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                }}>
                                    <span>{liveItem.draftContent.length} characters</span>
                                    <span>{liveItem.draftContent.length > 3000 ? '⚠️ Consider shortening' : '✓ Good length'}</span>
                                </div>
                            )}

                            <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid #eee', display: 'flex', justifyContent: 'space-around', color: '#666', fontSize: '0.85rem' }}>
                                <span style={{ cursor: 'pointer' }}>👍 Like</span>
                                <span style={{ cursor: 'pointer' }}>💬 Comment</span>
                                <span style={{ cursor: 'pointer' }}>🔄 Repost</span>
                                <span style={{ cursor: 'pointer' }}>📤 Send</span>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {showGraphicGenerator && liveItem.graphicIdea && (
                <GraphicGenerator
                    graphicData={(() => {
                        try { return JSON.parse(liveItem.graphicIdea); }
                        catch (e) { return null; }
                    })()}
                    onClose={() => setShowGraphicGenerator(false)}
                />
            )}
        </div >
    );
};

export default PostView;
