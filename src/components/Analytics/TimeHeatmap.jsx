import { useState } from 'react';

/**
 * TimeHeatmap Component
 * Interactive heatmap showing best posting times (day × hour grid)
 */
export const TimeHeatmap = ({ heatmapData }) => {
    const [hoveredCell, setHoveredCell] = useState(null);

    if (!heatmapData || heatmapData.length === 0) {
        return (
            <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
                <p style={{ color: 'var(--text-secondary)' }}>
                    Not enough data to generate heatmap. Upload more posts with varied posting times.
                </p>
            </div>
        );
    }

    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const hours = Array.from({ length: 24 }, (_, i) => i);

    // Create a map for quick lookup
    const dataMap = {};
    heatmapData.forEach(item => {
        const key = `${item.day}-${item.hour}`;
        dataMap[key] = item;
    });

    // Find min and max engagement for color scaling
    const engagements = heatmapData.map(d => d.avgEngagement);
    const minEngagement = Math.min(...engagements);
    const maxEngagement = Math.max(...engagements);

    // Get color based on engagement rate
    const getColor = (engagement) => {
        if (engagement === 0) return 'rgba(255, 255, 255, 0.05)';

        const normalized = (engagement - minEngagement) / (maxEngagement - minEngagement);

        // Color gradient from blue (low) to purple (medium) to pink (high)
        if (normalized < 0.33) {
            const intensity = normalized / 0.33;
            return `rgba(59, 130, 246, ${0.3 + intensity * 0.4})`; // Blue
        } else if (normalized < 0.66) {
            const intensity = (normalized - 0.33) / 0.33;
            return `rgba(139, 92, 246, ${0.5 + intensity * 0.3})`; // Purple
        } else {
            const intensity = (normalized - 0.66) / 0.34;
            return `rgba(236, 72, 153, ${0.6 + intensity * 0.4})`; // Pink
        }
    };

    // Format hour for display
    const formatHour = (hour) => {
        if (hour === 0) return '12 AM';
        if (hour === 12) return '12 PM';
        if (hour < 12) return `${hour} AM`;
        return `${hour - 12} PM`;
    };

    return (
        <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
            <h4 style={{
                fontSize: '1rem',
                marginBottom: '1rem',
                color: 'var(--text-secondary)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
            }}>
                🔥 Best Posting Times Heatmap
            </h4>
            <p style={{
                fontSize: '0.85rem',
                color: 'var(--text-secondary)',
                marginBottom: '1.5rem',
                opacity: 0.8
            }}>
                Darker colors indicate higher engagement. Hover over cells for details.
            </p>

            <div style={{ overflowX: 'auto' }}>
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: '80px repeat(24, 40px)',
                    gap: '2px',
                    minWidth: '1000px',
                }}>
                    {/* Header row - Hours */}
                    <div></div>
                    {hours.map(hour => (
                        <div key={`hour-${hour}`} style={{
                            fontSize: '0.65rem',
                            color: 'var(--text-secondary)',
                            textAlign: 'center',
                            padding: '4px 0',
                            transform: 'rotate(-45deg)',
                            transformOrigin: 'center',
                            height: '40px',
                            display: 'flex',
                            alignItems: 'flex-end',
                            justifyContent: 'center',
                        }}>
                            {hour}
                        </div>
                    ))}

                    {/* Data rows */}
                    {days.map(day => (
                        <>
                            {/* Day label */}
                            <div key={`label-${day}`} style={{
                                fontSize: '0.75rem',
                                color: 'var(--text-secondary)',
                                display: 'flex',
                                alignItems: 'center',
                                fontWeight: '600',
                                paddingRight: '8px',
                            }}>
                                {day.substring(0, 3)}
                            </div>

                            {/* Hour cells */}
                            {hours.map(hour => {
                                const key = `${day}-${hour}`;
                                const data = dataMap[key];
                                const engagement = data?.avgEngagement || 0;
                                const hasData = !!data;

                                return (
                                    <div
                                        key={key}
                                        onMouseEnter={() => setHoveredCell(data)}
                                        onMouseLeave={() => setHoveredCell(null)}
                                        style={{
                                            width: '40px',
                                            height: '40px',
                                            background: hasData ? getColor(engagement) : 'rgba(255, 255, 255, 0.03)',
                                            border: '1px solid rgba(255, 255, 255, 0.1)',
                                            borderRadius: '4px',
                                            cursor: hasData ? 'pointer' : 'default',
                                            transition: 'all 0.2s',
                                            position: 'relative',
                                            transform: hoveredCell === data ? 'scale(1.1)' : 'scale(1)',
                                            zIndex: hoveredCell === data ? 10 : 1,
                                        }}
                                    >
                                        {hasData && (
                                            <div style={{
                                                position: 'absolute',
                                                top: '50%',
                                                left: '50%',
                                                transform: 'translate(-50%, -50%)',
                                                fontSize: '0.65rem',
                                                fontWeight: '600',
                                                color: '#fff',
                                                textShadow: '0 1px 2px rgba(0,0,0,0.5)',
                                            }}>
                                                {engagement.toFixed(1)}%
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </>
                    ))}
                </div>
            </div>

            {/* Tooltip */}
            {hoveredCell && (
                <div style={{
                    marginTop: '1rem',
                    padding: '1rem',
                    background: 'linear-gradient(135deg, rgba(30, 30, 30, 0.98) 0%, rgba(20, 20, 20, 0.98) 100%)',
                    border: '1px solid rgba(139, 92, 246, 0.5)',
                    borderRadius: '8px',
                    fontSize: '0.9rem',
                }}>
                    <div style={{ fontWeight: '600', marginBottom: '0.5rem', color: '#fff' }}>
                        {hoveredCell.day} at {formatHour(hoveredCell.hour)}
                    </div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        <div>📊 Avg Engagement: <span style={{ color: '#8B5CF6', fontWeight: '600' }}>{hoveredCell.avgEngagement.toFixed(2)}%</span></div>
                        <div>📝 Posts: {hoveredCell.postCount}</div>
                    </div>
                </div>
            )}

            {/* Legend */}
            <div style={{
                marginTop: '1.5rem',
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                fontSize: '0.75rem',
                color: 'var(--text-secondary)',
            }}>
                <span>Low</span>
                <div style={{ display: 'flex', gap: '2px' }}>
                    <div style={{ width: '30px', height: '12px', background: 'rgba(59, 130, 246, 0.4)', borderRadius: '2px' }}></div>
                    <div style={{ width: '30px', height: '12px', background: 'rgba(139, 92, 246, 0.6)', borderRadius: '2px' }}></div>
                    <div style={{ width: '30px', height: '12px', background: 'rgba(236, 72, 153, 0.8)', borderRadius: '2px' }}></div>
                </div>
                <span>High Engagement</span>
            </div>
        </div>
    );
};

export default TimeHeatmap;
