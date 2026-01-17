export const AIInsights = ({ insights }) => {
    if (!insights) return null;

    const { summary, topInsights, concerns, topPerformers, underperformers } = insights;

    return (
        <div style={{ marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span>🤖</span> AI-Powered Insights
            </h3>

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
                            <span>✅</span> What's Working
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
                            <span>⚠️</span> Areas for Improvement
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
                            🏆 Top Performers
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
                            📉 Needs Improvement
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
