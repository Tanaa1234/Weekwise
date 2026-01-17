export const Recommendations = ({ recommendations }) => {
    if (!recommendations || recommendations.length === 0) return null;

    const priorityColors = {
        high: '#EF4444',
        medium: '#F59E0B',
        low: '#3B82F6',
    };

    const priorityIcons = {
        high: '🔴',
        medium: '🟡',
        low: '🔵',
    };

    return (
        <div style={{ marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span>🎯</span> Actionable Recommendations
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {recommendations.map((rec, idx) => (
                    <div
                        key={idx}
                        className="glass-panel scale-in"
                        style={{
                            padding: '1.5rem',
                            borderLeft: `4px solid ${priorityColors[rec.priority] || priorityColors.medium}`,
                            animation: `fadeIn 0.3s ease-out ${idx * 0.1}s both`
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.75rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <span style={{ fontSize: '1.2rem' }}>{priorityIcons[rec.priority] || '🟡'}</span>
                                <span style={{
                                    fontSize: '0.75rem',
                                    padding: '0.25rem 0.75rem',
                                    borderRadius: '12px',
                                    background: `${priorityColors[rec.priority] || priorityColors.medium}20`,
                                    color: priorityColors[rec.priority] || priorityColors.medium,
                                    textTransform: 'uppercase',
                                    fontWeight: '600'
                                }}>
                                    {rec.priority} Priority
                                </span>
                            </div>
                        </div>

                        <div style={{ fontSize: '1.05rem', fontWeight: '500', marginBottom: '0.75rem', lineHeight: '1.4' }}>
                            {rec.action}
                        </div>

                        <div style={{
                            fontSize: '0.9rem',
                            color: 'var(--text-secondary)',
                            marginBottom: '0.75rem',
                            lineHeight: '1.5'
                        }}>
                            <strong>Why:</strong> {rec.reason}
                        </div>

                        {rec.expectedImpact && (
                            <div style={{
                                fontSize: '0.85rem',
                                padding: '0.75rem',
                                background: 'rgba(16, 185, 129, 0.1)',
                                borderRadius: '8px',
                                color: '#10B981',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem'
                            }}>
                                <span>📈</span>
                                <span><strong>Expected Impact:</strong> {rec.expectedImpact}</span>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Recommendations;
