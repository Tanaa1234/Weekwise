import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

/**
 * TrendAnalysis Component
 * Shows engagement trend over time with predictions
 */
export const TrendAnalysis = ({ trendData, analyticsData }) => {
    if (!trendData || trendData.trend === 'insufficient_data') {
        return null;
    }

    const { trend, slope, predictions, confidence } = trendData;

    // Prepare chart data combining historical and predicted
    const historicalData = analyticsData
        .sort((a, b) => new Date(a.postedAt) - new Date(b.postedAt))
        .map((post, index) => ({
            index,
            engagement: post.engagementRate,
            type: 'historical',
            label: `Post ${index + 1}`,
        }));

    const predictedData = predictions.map((pred, index) => ({
        index: historicalData.length + index,
        engagement: pred.predictedEngagement,
        type: 'predicted',
        label: `+${pred.daysAhead}d`,
    }));

    const chartData = [...historicalData, ...predictedData];

    // Trend indicator
    const getTrendIcon = () => {
        if (trend === 'growing') return '📈';
        if (trend === 'declining') return '📉';
        return '➡️';
    };

    const getTrendColor = () => {
        if (trend === 'growing') return '#10B981';
        if (trend === 'declining') return '#EF4444';
        return '#F59E0B';
    };

    const getTrendText = () => {
        if (trend === 'growing') return 'Growing';
        if (trend === 'declining') return 'Declining';
        return 'Stable';
    };

    return (
        <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h4 style={{
                    fontSize: '1rem',
                    color: 'var(--text-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    margin: 0,
                }}>
                    {getTrendIcon()} Engagement Trend Analysis
                </h4>
                <div style={{
                    padding: '0.5rem 1rem',
                    background: `${getTrendColor()}20`,
                    border: `1px solid ${getTrendColor()}`,
                    borderRadius: '8px',
                    fontSize: '0.85rem',
                    fontWeight: '600',
                    color: getTrendColor(),
                }}>
                    {getTrendText()} Trend
                </div>
            </div>

            <p style={{
                fontSize: '0.85rem',
                color: 'var(--text-secondary)',
                marginBottom: '1.5rem',
                opacity: 0.8
            }}>
                Based on {historicalData.length} posts, predicting next 7 days with {Math.round(confidence * 100)}% confidence
            </p>

            <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis
                        dataKey="label"
                        stroke="var(--text-secondary)"
                        style={{ fontSize: '0.75rem' }}
                    />
                    <YAxis
                        stroke="var(--text-secondary)"
                        style={{ fontSize: '0.75rem' }}
                        label={{ value: 'Engagement %', angle: -90, position: 'insideLeft', style: { fill: 'var(--text-secondary)' } }}
                    />
                    <Tooltip
                        contentStyle={{
                            background: 'linear-gradient(135deg, rgba(30, 30, 30, 0.98) 0%, rgba(20, 20, 20, 0.98) 100%)',
                            border: '1px solid rgba(139, 92, 246, 0.5)',
                            borderRadius: '8px',
                        }}
                    />

                    {/* Reference line separating historical from predicted */}
                    <ReferenceLine
                        x={historicalData[historicalData.length - 1]?.label}
                        stroke="rgba(255, 255, 255, 0.3)"
                        strokeDasharray="5 5"
                        label={{ value: 'Prediction →', position: 'top', fill: 'var(--text-secondary)' }}
                    />

                    {/* Historical data line */}
                    <Line
                        type="monotone"
                        dataKey="engagement"
                        data={historicalData}
                        stroke="#3B82F6"
                        strokeWidth={3}
                        dot={{ fill: '#3B82F6', r: 4 }}
                        name="Historical"
                        connectNulls
                    />

                    {/* Predicted data line */}
                    <Line
                        type="monotone"
                        dataKey="engagement"
                        data={predictedData}
                        stroke="#8B5CF6"
                        strokeWidth={2}
                        strokeDasharray="5 5"
                        dot={{ fill: '#8B5CF6', r: 3 }}
                        name="Predicted"
                        connectNulls
                    />
                </LineChart>
            </ResponsiveContainer>

            {/* Trend insights */}
            <div style={{
                marginTop: '1.5rem',
                padding: '1rem',
                background: 'rgba(255, 255, 255, 0.03)',
                borderRadius: '8px',
                fontSize: '0.85rem',
            }}>
                <div style={{ marginBottom: '0.5rem', fontWeight: '600', color: '#fff' }}>
                    📊 Trend Insights
                </div>
                <div style={{ color: 'var(--text-secondary)' }}>
                    {trend === 'growing' && (
                        <p style={{ margin: '0.25rem 0' }}>
                            ✅ Your engagement is <span style={{ color: '#10B981', fontWeight: '600' }}>increasing</span> over time.
                            Keep posting consistently with similar content strategies.
                        </p>
                    )}
                    {trend === 'declining' && (
                        <p style={{ margin: '0.25rem 0' }}>
                            ⚠️ Your engagement is <span style={{ color: '#EF4444', fontWeight: '600' }}>decreasing</span>.
                            Consider experimenting with different content types, posting times, or topics.
                        </p>
                    )}
                    {trend === 'stable' && (
                        <p style={{ margin: '0.25rem 0' }}>
                            ➡️ Your engagement is <span style={{ color: '#F59E0B', fontWeight: '600' }}>stable</span>.
                            Try new strategies to boost growth or maintain consistency.
                        </p>
                    )}
                    <p style={{ margin: '0.25rem 0', opacity: 0.7 }}>
                        Slope: {slope} (rate of change per post)
                    </p>
                </div>
            </div>
        </div>
    );
};

export default TrendAnalysis;
