import React, { useState } from 'react';
import toast from 'react-hot-toast';
import * as api from '../../services/api';

const ContentGapAnalysis = ({ gaps, onPostGenerated }) => {
    const [generatingIndex, setGeneratingIndex] = useState(null);
    const [generatedPost, setGeneratedPost] = useState(null);
    const [showModal, setShowModal] = useState(false);

    if (!gaps || gaps.length === 0) return null;

    const handleGeneratePost = async (gap, index) => {
        setGeneratingIndex(index);
        const toastId = toast.loading(`Generating post about "${gap.topic}"...`);

        try {
            // Generate a targeted post for this gap topic
            const result = await api.generateTargetedPost(
                gap.topic,
                `High-potential topic identified by AI. ${gap.reason}`,
                'Educational'
            );

            toast.success('Post generated successfully!', { id: toastId });

            // Store the generated post and show modal
            setGeneratedPost({ ...result, topic: gap.topic });
            setShowModal(true);

            // Call parent callback if provided
            if (onPostGenerated) {
                onPostGenerated(result);
            }

            // Show confetti
            if (window.confetti) {
                window.confetti({
                    particleCount: 100,
                    spread: 70,
                    origin: { y: 0.6 }
                });
            }
        } catch (error) {
            console.error('Failed to generate post:', error);
            toast.error('Failed to generate post. Please try again.', { id: toastId });
        } finally {
            setGeneratingIndex(null);
        }
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        toast.success('Copied to clipboard!');
    };

    return (
        <>
            <div style={{
                background: 'rgba(255,255,255,0.03)',
                borderRadius: '12px',
                padding: '1.5rem',
                marginBottom: '2rem',
                border: '1px solid var(--border-glass)'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h3 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontSize: '1.4rem' }}>🎯</span> Content Opportunity Gaps
                    </h3>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>AI-Identified Missing Topics</span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
                    {gaps.map((gap, index) => (
                        <div key={index} style={{
                            background: 'rgba(255,255,255,0.05)',
                            padding: '1rem',
                            borderRadius: '8px',
                            borderLeft: '3px solid var(--accent-primary)',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.5rem'
                        }}>
                            <div style={{ fontWeight: '600', fontSize: '1rem' }}>{gap.topic}</div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                                <span style={{ color: '#aaa' }}>Potential Reach:</span>
                                <span style={{ color: '#4ade80', fontWeight: 'bold' }}>+{gap.potentialReach.toLocaleString()}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                                <span style={{ color: '#aaa' }}>Competition:</span>
                                <span style={{ color: gap.difficulty === 'High' ? '#ef4444' : gap.difficulty === 'Medium' ? '#f59e0b' : '#10b981' }}>
                                    {gap.difficulty}
                                </span>
                            </div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.5rem', fontStyle: 'italic' }}>
                                "{gap.reason}"
                            </div>
                            <button
                                onClick={() => handleGeneratePost(gap, index)}
                                disabled={generatingIndex === index}
                                style={{
                                    marginTop: '0.5rem',
                                    width: '100%',
                                    padding: '0.4rem',
                                    background: generatingIndex === index ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.1)',
                                    border: 'none',
                                    borderRadius: '4px',
                                    color: generatingIndex === index ? '#888' : 'white',
                                    cursor: generatingIndex === index ? 'not-allowed' : 'pointer',
                                    fontSize: '0.8rem',
                                    transition: 'background 0.2s',
                                    fontWeight: '500'
                                }}
                                onMouseEnter={(e) => {
                                    if (generatingIndex !== index) {
                                        e.target.style.background = 'rgba(255,255,255,0.15)';
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    if (generatingIndex !== index) {
                                        e.target.style.background = 'rgba(255,255,255,0.1)';
                                    }
                                }}
                            >
                                {generatingIndex === index ? 'Generating...' : 'Generate Post'}
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            {/* Generated Post Modal */}
            {showModal && generatedPost && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0,0,0,0.8)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                    padding: '2rem'
                }} onClick={() => setShowModal(false)}>
                    <div style={{
                        background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
                        borderRadius: '16px',
                        padding: '2rem',
                        maxWidth: '800px',
                        maxHeight: '90vh',
                        overflow: 'auto',
                        border: '1px solid rgba(255,255,255,0.1)',
                        boxShadow: '0 20px 60px rgba(0,0,0,0.5)'
                    }} onClick={(e) => e.stopPropagation()}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h2 style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <span>✨</span> Generated Post
                            </h2>
                            <button onClick={() => setShowModal(false)} style={{
                                background: 'none',
                                border: 'none',
                                color: 'white',
                                fontSize: '1.5rem',
                                cursor: 'pointer',
                                padding: '0.5rem'
                            }}>×</button>
                        </div>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <div style={{ fontSize: '0.9rem', color: '#888', marginBottom: '0.5rem' }}>Topic</div>
                            <div style={{ fontSize: '1.1rem', fontWeight: '600', color: '#4ade80' }}>{generatedPost.topic}</div>
                        </div>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                <div style={{ fontSize: '0.9rem', color: '#888' }}>Generated Content</div>
                                <button onClick={() => copyToClipboard(generatedPost.content || generatedPost.draftContent)} style={{
                                    background: 'rgba(255,255,255,0.1)',
                                    border: 'none',
                                    color: 'white',
                                    padding: '0.3rem 0.8rem',
                                    borderRadius: '4px',
                                    cursor: 'pointer',
                                    fontSize: '0.8rem'
                                }}>
                                    📋 Copy
                                </button>
                            </div>
                            <div style={{
                                background: 'rgba(255,255,255,0.05)',
                                padding: '1rem',
                                borderRadius: '8px',
                                whiteSpace: 'pre-wrap',
                                lineHeight: '1.6',
                                fontSize: '0.95rem'
                            }}>
                                {generatedPost.content || generatedPost.draftContent}
                            </div>
                        </div>

                        {generatedPost.performancePrediction && (
                            <div style={{ marginBottom: '1.5rem' }}>
                                <div style={{ fontSize: '0.9rem', color: '#888', marginBottom: '0.5rem' }}>📊 Performance Prediction</div>
                                <div style={{
                                    background: 'rgba(74, 222, 128, 0.1)',
                                    padding: '1rem',
                                    borderRadius: '8px',
                                    border: '1px solid rgba(74, 222, 128, 0.3)'
                                }}>
                                    <div style={{ marginBottom: '0.5rem' }}>
                                        <strong>Expected Engagement:</strong> {generatedPost.performancePrediction.expectedEngagement}
                                    </div>
                                    <div style={{ marginBottom: '0.5rem' }}>
                                        <strong>Expected Reach:</strong> {generatedPost.performancePrediction.expectedReach}
                                    </div>
                                    {generatedPost.performancePrediction.optimalPostTime && (
                                        <div>
                                            <strong>Best Time:</strong> {generatedPost.performancePrediction.optimalPostTime}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {generatedPost.ideaIntelligence && (
                            <div style={{ marginBottom: '1.5rem' }}>
                                <div style={{ fontSize: '0.9rem', color: '#888', marginBottom: '0.5rem' }}>💡 Idea Intelligence</div>
                                <div style={{
                                    background: 'rgba(59, 130, 246, 0.1)',
                                    padding: '1rem',
                                    borderRadius: '8px',
                                    border: '1px solid rgba(59, 130, 246, 0.3)',
                                    fontSize: '0.9rem'
                                }}>
                                    <div style={{ marginBottom: '0.5rem' }}>
                                        <strong>Core Idea:</strong> {generatedPost.ideaIntelligence.coreIdea}
                                    </div>
                                    <div style={{ marginBottom: '0.5rem' }}>
                                        <strong>Emotional Trigger:</strong> {generatedPost.ideaIntelligence.emotionalTrigger}
                                    </div>
                                    <div>
                                        <strong>Differentiation:</strong> {generatedPost.ideaIntelligence.differentiation}
                                    </div>
                                </div>
                            </div>
                        )}

                        <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                            <button onClick={() => {
                                copyToClipboard(generatedPost.content || generatedPost.draftContent);
                                setShowModal(false);
                            }} style={{
                                flex: 1,
                                padding: '0.8rem',
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                border: 'none',
                                borderRadius: '8px',
                                color: 'white',
                                cursor: 'pointer',
                                fontWeight: '600',
                                fontSize: '0.95rem'
                            }}>
                                Copy & Close
                            </button>
                            <button onClick={() => setShowModal(false)} style={{
                                padding: '0.8rem 1.5rem',
                                background: 'rgba(255,255,255,0.1)',
                                border: 'none',
                                borderRadius: '8px',
                                color: 'white',
                                cursor: 'pointer',
                                fontWeight: '600',
                                fontSize: '0.95rem'
                            }}>
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default ContentGapAnalysis;
