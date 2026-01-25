export const AIInsights = ({ insights, aiAnalysis }) => {
    if (!insights && !aiAnalysis) return null;

    const { summary, topInsights, concerns, topPerformers, underperformers } = insights || {};

    return (
        <div style={{ marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                Strategic Insights
            </h3>

            {/* Gemini AI Strategic Deep Dive */}
            {aiAnalysis && (
                <div style={{ marginBottom: '2rem' }}>
                    <div style={{
                        fontSize: '0.9rem',
                        fontWeight: '600',
                        color: 'var(--accent-primary)',
                        marginBottom: '1rem',
                        textTransform: 'uppercase',
                        letterSpacing: '1px'
                    }}>
                        Strategic Deep Dive
                    </div>

                    {/* Executive Summary */}
                    {aiAnalysis.summary && (
                        <div className="glass-panel fade-in" style={{
                            padding: '1.5rem',
                            marginBottom: '1.5rem',
                            background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.1), rgba(59, 130, 246, 0.1))',
                            border: '1px solid rgba(139, 92, 246, 0.3)',
                            borderRadius: '12px'
                        }}>
                            <div style={{
                                fontSize: '0.85rem',
                                fontWeight: '600',
                                color: 'var(--accent-primary)',
                                marginBottom: '0.75rem',
                                textTransform: 'uppercase',
                                letterSpacing: '0.5px'
                            }}>
                                Executive Summary
                            </div>
                            <div style={{ fontSize: '1rem', lineHeight: '1.6', color: 'var(--text-primary)' }}>
                                {aiAnalysis.summary}
                            </div>
                        </div>
                    )}

                    {/* Strengths & Weaknesses Grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                        {/* Strengths */}
                        {aiAnalysis.strengths && aiAnalysis.strengths.length > 0 && (
                            <div className="glass-panel fade-in" style={{ padding: '1.5rem' }}>
                                <h4 style={{
                                    fontSize: '1rem',
                                    marginBottom: '1rem',
                                    color: '#10B981',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    fontWeight: '600'
                                }}>
                                    Key Strengths
                                </h4>
                                <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                                    {aiAnalysis.strengths.map((strength, idx) => (
                                        <li key={idx} style={{
                                            padding: '0.75rem',
                                            marginBottom: '0.5rem',
                                            background: 'rgba(16, 185, 129, 0.1)',
                                            borderLeft: '3px solid #10B981',
                                            borderRadius: '4px',
                                            fontSize: '0.9rem',
                                            lineHeight: '1.5'
                                        }}>
                                            {strength}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Weaknesses */}
                        {aiAnalysis.weaknesses && aiAnalysis.weaknesses.length > 0 && (
                            <div className="glass-panel fade-in" style={{ padding: '1.5rem' }}>
                                <h4 style={{
                                    fontSize: '1rem',
                                    marginBottom: '1rem',
                                    color: '#F59E0B',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    fontWeight: '600'
                                }}>
                                    Areas to Address
                                </h4>
                                <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                                    {aiAnalysis.weaknesses.map((weakness, idx) => (
                                        <li key={idx} style={{
                                            padding: '0.75rem',
                                            marginBottom: '0.5rem',
                                            background: 'rgba(245, 158, 11, 0.1)',
                                            borderLeft: '3px solid #F59E0B',
                                            borderRadius: '4px',
                                            fontSize: '0.9rem',
                                            lineHeight: '1.5'
                                        }}>
                                            {weakness}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>

                    {/* Strategic Recommendations */}
                    {aiAnalysis.strategic_recommendations && aiAnalysis.strategic_recommendations.length > 0 && (
                        <div className="glass-panel fade-in" style={{
                            padding: '1.5rem',
                            background: 'rgba(59, 130, 246, 0.05)',
                            border: '1px solid rgba(59, 130, 246, 0.2)',
                            borderRadius: '12px'
                        }}>
                            <h4 style={{
                                fontSize: '1rem',
                                marginBottom: '1rem',
                                color: 'var(--accent-primary)',
                                fontWeight: '600'
                            }}>
                                Strategic Recommendations
                            </h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                {aiAnalysis.strategic_recommendations.map((rec, idx) => (
                                    <div key={idx} style={{
                                        padding: '1rem',
                                        background: 'rgba(255, 255, 255, 0.02)',
                                        borderRadius: '8px',
                                        border: '1px solid rgba(59, 130, 246, 0.2)'
                                    }}>
                                        <div style={{
                                            fontSize: '0.95rem',
                                            fontWeight: '600',
                                            color: 'var(--text-primary)',
                                            marginBottom: '0.5rem'
                                        }}>
                                            {idx + 1}. {rec.title}
                                        </div>
                                        <div style={{
                                            fontSize: '0.85rem',
                                            lineHeight: '1.6',
                                            color: 'var(--text-secondary)'
                                        }}>
                                            {rec.description}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Summary */}
            {summary && (
                <div className="glass-panel fade-in" style={{ padding: '1.5rem', marginBottom: '1.5rem', background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.3)' }}>
                    <div style={{ fontSize: '1rem', lineHeight: '1.6' }}>{summary}</div>
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                {/* Top Insights */}
                {topInsights && topInsights.length > 0 && (
                    <div className="glass-panel fade-in" style={{ padding: '1.5rem' }}>
                        <h4 style={{ fontSize: '1rem', marginBottom: '1rem', color: '#10B981', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            What's Working
                        </h4>
                        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                            {topInsights.map((insight, idx) => (
                                <li key={idx} style={{
                                    padding: '0.75rem',
                                    marginBottom: '0.5rem',
                                    background: 'rgba(16, 185, 129, 0.1)',
                                    borderLeft: '3px solid #10B981',
                                    borderRadius: '4px',
                                    fontSize: '0.9rem'
                                }}>
                                    {insight}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* Concerns */}
                {concerns && concerns.length > 0 && (
                    <div className="glass-panel fade-in" style={{ padding: '1.5rem' }}>
                        <h4 style={{ fontSize: '1rem', marginBottom: '1rem', color: '#F59E0B', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            Areas for Improvement
                        </h4>
                        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                            {concerns.map((concern, idx) => (
                                <li key={idx} style={{
                                    padding: '0.75rem',
                                    marginBottom: '0.5rem',
                                    background: 'rgba(245, 158, 11, 0.1)',
                                    borderLeft: '3px solid #F59E0B',
                                    borderRadius: '4px',
                                    fontSize: '0.9rem'
                                }}>
                                    {concern}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>

            {/* Top & Bottom Performers */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                {topPerformers && topPerformers.length > 0 && (
                    <div className="glass-panel fade-in" style={{ padding: '1.5rem' }}>
                        <h4 style={{ fontSize: '1rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>
                            Top Performers
                        </h4>
                        {topPerformers.map((post, idx) => (
                            <div key={idx} style={{
                                padding: '0.75rem',
                                marginBottom: '0.5rem',
                                background: 'rgba(16, 185, 129, 0.05)',
                                borderRadius: '8px',
                                fontSize: '0.85rem'
                            }}>
                                <div style={{ fontWeight: '500', marginBottom: '0.25rem' }}>{post.topic}</div>
                                <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>
                                    {post.type} • {post.engagement?.toFixed(2)}% engagement
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {underperformers && underperformers.length > 0 && (
                    <div className="glass-panel fade-in" style={{ padding: '1.5rem' }}>
                        <h4 style={{ fontSize: '1rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>
                            Needs Improvement
                        </h4>
                        {underperformers.map((post, idx) => (
                            <div key={idx} style={{
                                padding: '0.75rem',
                                marginBottom: '0.5rem',
                                background: 'rgba(239, 68, 68, 0.05)',
                                borderRadius: '8px',
                                fontSize: '0.85rem'
                            }}>
                                <div style={{ fontWeight: '500', marginBottom: '0.25rem' }}>{post.topic}</div>
                                <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>
                                    {post.type} • {post.engagement?.toFixed(2)}% engagement
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AIInsights;
