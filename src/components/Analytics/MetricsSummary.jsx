export const MetricsSummary = ({ data }) => {
    if (!data || data.length === 0) {
        return null;
    }

    const totalImpressions = data.reduce((sum, d) => sum + d.impressions, 0);
    const totalEngagements = data.reduce((sum, d) => sum + d.likes + d.comments + d.shares, 0);
    const avgEngagement = (totalEngagements / totalImpressions * 100).toFixed(2);
    const totalPosts = data.length;

    const metrics = [
        { label: 'Total Posts', value: totalPosts, icon: '📝', color: '#3B82F6' },
        { label: 'Total Impressions', value: totalImpressions.toLocaleString(), icon: '👁️', color: '#8B5CF6' },
        { label: 'Total Engagement', value: totalEngagements.toLocaleString(), icon: '❤️', color: '#EC4899' },
        { label: 'Avg Engagement Rate', value: `${avgEngagement}%`, icon: '📊', color: '#10B981' },
    ];

    return (
        <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1rem',
            marginBottom: '2rem'
        }}>
            {metrics.map((metric, idx) => (
                <div
                    key={idx}
                    className="glass-panel scale-in"
                    style={{
                        padding: '1.5rem',
                        borderLeft: `4px solid ${metric.color}`,
                        animation: `fadeIn 0.3s ease-out ${idx * 0.1}s both`
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                        <span style={{ fontSize: '1.5rem' }}>{metric.icon}</span>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{metric.label}</span>
                    </div>
                    <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: metric.color }}>
                        {metric.value}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default MetricsSummary;
