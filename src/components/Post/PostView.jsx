import { useState } from 'react';
import toast from 'react-hot-toast';
import confetti from 'canvas-confetti';
import { useApp } from '../../context/AppContext';
import * as api from '../../services/api';
import { generateCalendarLink } from '../../utils/calendar';
import WizQuickActions from '../Wiz/WizQuickActions';
import WizTonePresets from '../Wiz/WizTonePresets';
import WizSmartSuggestions from '../Wiz/WizSmartSuggestions';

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

    const handleGenerate = async () => {
        if (!genContext) return;
        setIsGenerating(true);
        const toastId = toast.loading('Wiz is crafting your post...');
        try {
            const updatedPost = await api.generatePostDraft(liveItem.id, genContext, postType);
            updateScheduleItem(liveItem.id, {
                draftContent: updatedPost.draftContent,
                graphicIdea: updatedPost.graphicIdea
            });
            toast.success('🎉 Post generated successfully!', { id: toastId });
            // Confetti celebration
            confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 }
            });
        } catch (err) {
            console.error("Generation failed", err);
            toast.error('Failed to generate post. Please try again.', { id: toastId });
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
            toast.error('Failed to refine post. Please try again.', { id: toastId });
        } finally {
            setIsRefining(false);
        }
    };

    if (!liveItem) return null;

    const hasDraft = !!liveItem.draftContent;

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)',
            zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center',
            animation: 'fadeIn 0.2s ease-out'
        }} onClick={onClose}>

            <div
                className="glass-panel slide-in-right"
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
                onClick={e => e.stopPropagation()}
            >
                {/* Left: Details & Graphic */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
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
                                onMouseEnter={(e) => {
                                    e.target.style.transform = 'translateY(-1px)';
                                    e.target.style.boxShadow = '0 4px 6px rgba(0,0,0,0.2)';
                                }}
                                onMouseLeave={(e) => {
                                    e.target.style.transform = 'translateY(0)';
                                    e.target.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
                                }}
                            >
                                Add to Calendar
                            </button>
                        </div>
                        <div style={{ color: 'var(--accent-primary)', fontSize: '0.9rem' }}>
                            Intent: {liveItem.intent} • Time: {liveItem.time}
                        </div>
                    </div>

                    <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-glass)' }}>
                        <h4 style={{ marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Reasoning</h4>
                        <p style={{ fontStyle: 'italic', fontSize: '0.95rem' }}>"{liveItem.reasoning}"</p>
                    </div>

                    {hasDraft && (
                        <div style={{ background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.1), rgba(139, 92, 246, 0.1))', padding: '1rem', borderRadius: '12px', border: '1px solid var(--accent-secondary)' }}>
                            <h4 style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                Graphic Concept
                            </h4>
                            <p style={{ fontSize: '1rem' }}>{liveItem.graphicIdea || "No concept generated."}</p>
                        </div>
                    )}
                </div>

                {/* Right: Generator Wizard OR Preview */}
                <div style={{ flex: 1.2, display: 'flex', flexDirection: 'column', gap: '1rem' }}>

                    {!hasDraft ? (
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

                                    {isAddingStyle ? (
                                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                            <input
                                                autoFocus
                                                type="text"
                                                value={newStyle}
                                                onChange={(e) => setNewStyle(e.target.value)}
                                                onKeyDown={(e) => e.key === 'Enter' && handleAddStyle()}
                                                onBlur={() => !newStyle && setIsAddingStyle(false)}
                                                placeholder="Style name..."
                                                style={{
                                                    padding: '0.5rem 1rem',
                                                    borderRadius: '20px',
                                                    border: '1px solid var(--accent-primary)',
                                                    background: 'rgba(0,0,0,0.3)',
                                                    color: 'white',
                                                    width: '120px'
                                                }}
                                            />
                                            <button
                                                onClick={handleAddStyle}
                                                style={{
                                                    padding: '0.5rem',
                                                    borderRadius: '50%',
                                                    background: 'var(--accent-primary)',
                                                    border: 'none',
                                                    color: 'white',
                                                    cursor: 'pointer',
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                                                }}
                                            >
                                                ✓
                                            </button>
                                        </div>
                                    ) : (
                                        <button
                                            onClick={() => setIsAddingStyle(true)}
                                            style={{
                                                padding: '0.5rem 1rem',
                                                borderRadius: '20px',
                                                border: '1px dashed var(--text-secondary)',
                                                background: 'transparent',
                                                color: 'var(--text-secondary)',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            + Custom
                                        </button>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Key Context / Information</label>
                                <textarea
                                    value={genContext}
                                    onChange={(e) => setGenContext(e.target.value)}
                                    placeholder="e.g., We just launched v2.0 with dark mode. It increased engagement by 40%."
                                    style={{
                                        width: '100%',
                                        height: '150px',
                                        padding: '1rem',
                                        borderRadius: '8px',
                                        border: '1px solid var(--border-glass)',
                                        background: 'rgba(0,0,0,0.2)',
                                        color: 'white',
                                        fontFamily: 'inherit',
                                        resize: 'vertical'
                                    }}
                                />
                            </div>

                            <button
                                className="btn-primary"
                                onClick={handleGenerate}
                                disabled={isGenerating || !genContext}
                                style={{
                                    padding: '1rem',
                                    borderRadius: '8px',
                                    fontSize: '1rem',
                                    marginTop: 'auto'
                                }}
                            >
                                {isGenerating ? 'Writing Post...' : 'Generate Draft'}
                            </button>
                        </div>
                    ) : null}

                    {/* Wiz Bot Panel - Always visible when draft exists */}
                    {hasDraft && (
                        <div style={{
                            background: 'rgba(99, 102, 241, 0.05)',
                            border: '1px solid var(--accent-primary)',
                            borderRadius: '12px',
                            padding: '1.5rem'
                        }}>
                            <h3 style={{
                                fontSize: '1.2rem',
                                marginBottom: '1rem',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                fontWeight: '700',
                                letterSpacing: '1px'
                            }}>
                                WIZ
                            </h3>

                            {/* Smart Suggestions */}
                            <WizSmartSuggestions
                                content={liveItem.draftContent}
                                onApplySuggestion={handleRefine}
                            />

                            {/* Quick Actions */}
                            <WizQuickActions
                                onAction={handleRefine}
                                disabled={isRefining}
                            />

                            {/* Tone Presets */}
                            <WizTonePresets
                                onToneSelect={handleRefine}
                                disabled={isRefining}
                            />

                            {/* Custom Instruction */}
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: '500' }}>
                                    Custom Instruction
                                </label>
                            </div>
                            <div style={{ marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'flex', justifyContent: 'space-between' }}>
                                {isRefining && <span>Refining...</span>}
                            </div>

                            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                <input
                                    type="text"
                                    placeholder="Ask Wiz to refine your post..."
                                    value={instruction}
                                    onChange={(e) => setInstruction(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && handleRefine()}
                                    style={{
                                        flex: 1,
                                        padding: '0.75rem',
                                        borderRadius: '8px',
                                        border: '1px solid var(--border-glass)',
                                        background: 'rgba(0,0,0,0.3)',
                                        color: 'white',
                                        fontSize: '0.9rem'
                                    }}
                                />
                                <button
                                    onClick={() => handleRefine()}
                                    disabled={isRefining || !instruction}
                                    className="glass-button"
                                    style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
                                >
                                    Refine
                                </button>
                            </div>

                            {/* Quick Actions */}
                            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                {['Make it shorter', 'More professional', 'Add a question', 'More emojis'].map(action => (
                                    <button
                                        key={action}
                                        onClick={() => handleRefine(action)}
                                        disabled={isRefining}
                                        style={{
                                            background: 'rgba(255,255,255,0.05)',
                                            border: '1px solid var(--border-glass)',
                                            borderRadius: '12px',
                                            padding: '0.3rem 0.8rem',
                                            fontSize: '0.8rem',
                                            color: 'var(--text-secondary)',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        {action}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Column: Draft Preview (only shown when draft exists) */}
                {hasDraft && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {/* Header with Regenerate Button */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ fontSize: '1.2rem', margin: 0 }}>Draft Preview</h3>
                            <button
                                onClick={() => {
                                    updateScheduleItem(liveItem.id, {
                                        draftContent: null,
                                        graphicIdea: null
                                    });
                                    setGenContext('');
                                }}
                                style={{
                                    padding: '0.5rem 1rem',
                                    borderRadius: '8px',
                                    border: 'none',
                                    background: 'rgba(239, 68, 68, 0.2)',
                                    color: '#FCA5A5',
                                    cursor: 'pointer',
                                    fontSize: '0.85rem',
                                    fontWeight: '600',
                                    border: '1px solid rgba(239, 68, 68, 0.3)',
                                    transition: 'all 0.2s ease'
                                }}
                                onMouseEnter={(e) => {
                                    e.target.style.background = 'rgba(239, 68, 68, 0.4)';
                                    e.target.style.color = 'white';
                                }}
                                onMouseLeave={(e) => {
                                    e.target.style.background = 'rgba(239, 68, 68, 0.2)';
                                    e.target.style.color = '#FCA5A5';
                                }}
                            >
                                Start Over
                            </button>
                        </div>

                        {/* LinkedIn Preview Card */}
                        <div style={{
                            background: 'white',
                            borderRadius: '12px',
                            color: 'black',
                            padding: '1.5rem',
                            fontFamily: 'system-ui',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                            flex: 1,
                            overflowY: 'auto'
                        }}>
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
        </div >
    );
};

export default PostView;
