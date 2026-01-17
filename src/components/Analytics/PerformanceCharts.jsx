import { useState } from 'react';
import {
    LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    Area, AreaChart
} from 'recharts';
import { format } from 'date-fns';

// Custom Tooltip Component
const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div style={{
                background: 'linear-gradient(135deg, rgba(30, 30, 30, 0.98) 0%, rgba(20, 20, 20, 0.98) 100%)',
                border: '1px solid rgba(139, 92, 246, 0.5)',
                borderRadius: '12px',
                padding: '12px 16px',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
            }}>
                <p style={{
                    margin: '0 0 8px 0',
                    fontWeight: '600',
                    color: '#fff',
                    fontSize: '0.9rem'
                }}>
                    {label}
                </p>
                {payload.map((entry, index) => (
                    <p key={index} style={{
                        margin: '4px 0',
                        color: entry.color,
                        fontSize: '0.85rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                    }}>
                        <span style={{
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            background: entry.color,
                            display: 'inline-block'
                        }}></span>
                        <span>{entry.name}: </span>
                        <span style={{ fontWeight: '600' }}>
                            {typeof entry.value === 'number' ?
                                entry.value.toLocaleString() : entry.value}
                        </span>
                    </p>
                ))}
            </div>
        );
    }
    return null;
};

// Single Data Point Summary Component
const SingleDataPointSummary = ({ data }) => {
    const point = data[0];
    const totalEngagement = point.likes + point.comments + point.shares;
    const engagementRate = ((totalEngagement / point.impressions) * 100).toFixed(2);

    const metrics = [
        { title: 'Impressions', value: point.impressions.toLocaleString(), icon: '👁️', color: '#3B82F6' },
        { title: 'Engagement Rate', value: `${engagementRate}%`, icon: '📈', color: '#10B981' },
        { title: 'Likes', value: point.likes.toLocaleString(), icon: '❤️', color: '#EC4899' },
        { title: 'Comments', value: point.comments.toLocaleString(), icon: '💬', color: '#3B82F6' },
        { title: 'Shares', value: point.shares.toLocaleString(), icon: '🔄', color: '#10B981' },
        { title: 'Total Engagement', value: totalEngagement.toLocaleString(), icon: '⚡', color: '#F59E0B' },
    ];

    return (
        <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
            <div style={{
                textAlign: 'center',
                marginBottom: '1.5rem',
                padding: '1rem',
                background: 'rgba(59, 130, 246, 0.1)',
                borderRadius: '8px',
                border: '1px solid rgba(59, 130, 246, 0.3)'
            }}>
                <h4 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: '#3B82F6' }}>
                    📊 Analytics Summary
                </h4>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0 }}>
                    Upload more screenshots or CSV data to see trends over time
                </p>
            </div>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                gap: '1rem'
            }}>
                {metrics.map((metric, idx) => (
                    <div key={idx} style={{
                        background: 'rgba(255,255,255,0.03)',
                        border: `1px solid ${metric.color}40`,
                        borderRadius: '8px',
                        padding: '1rem',
                        textAlign: 'center',
                        transition: 'transform 0.2s',
                    }}>
                        <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>
                            {metric.icon}
                        </div>
                        <div style={{
                            fontSize: '1.5rem',
                            fontWeight: '700',
                            color: metric.color,
                            marginBottom: '0.25rem'
                        }}>
                            {metric.value}
                        </div>
                        <div style={{
                            fontSize: '0.75rem',
                            color: 'var(--text-secondary)',
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px'
                        }}>
                            {metric.title}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};


export const PerformanceCharts = ({ data }) => {
    const [activeChart, setActiveChart] = useState('all');

    if (!data || data.length === 0) {
        return null;
    }

    // Detect single data point scenario (e.g., single image upload)
    const isSingleDataPoint = data.length === 1;

    // Prepare time series data with engagement breakdown
    const timeSeriesData = data.map(d => ({
        date: format(new Date(d.postedAt), 'MMM dd'),
        fullDate: new Date(d.postedAt),
        engagement: parseFloat(((d.likes + d.comments + d.shares) / d.impressions * 100).toFixed(2)),
        impressions: d.impressions,
        likes: d.likes,
        comments: d.comments,
        shares: d.shares,
        topic: d.topic || 'Unknown',
    })).sort((a, b) => a.fullDate - b.fullDate);

    // Calculate engagement breakdown totals
    const totalLikes = data.reduce((sum, d) => sum + d.likes, 0);
    const totalComments = data.reduce((sum, d) => sum + d.comments, 0);
    const totalShares = data.reduce((sum, d) => sum + d.shares, 0);
    const totalEngagement = totalLikes + totalComments + totalShares;

    const engagementBreakdown = [
        { name: 'Likes', value: totalLikes, percentage: ((totalLikes / totalEngagement) * 100).toFixed(1) },
        { name: 'Comments', value: totalComments, percentage: ((totalComments / totalEngagement) * 100).toFixed(1) },
        { name: 'Shares', value: totalShares, percentage: ((totalShares / totalEngagement) * 100).toFixed(1) },
    ];

    // Helper function to detect content type from post text
    const detectContentType = (post) => {
        // If explicit type is provided, use it
        if (post.type) return post.type;

        // Otherwise, try to detect from topic or post text
        const text = (post.topic || post.post_text || '').toLowerCase();

        // Check for keywords
        if (text.includes('video') || text.includes('reel')) return 'Video';
        if (text.includes('screenshot') || text.includes('image') || text.includes('photo')) return 'Screenshot';
        if (text.includes('article') || text.includes('blog') || text.includes('long-form')) return 'Article';
        if (text.includes('poll') || text.includes('survey')) return 'Poll';
        if (text.includes('document') || text.includes('pdf') || text.includes('carousel')) return 'Document';
        if (text.includes('infographic')) return 'Infographic';
        if (text.includes('quote')) return 'Quote';
        if (text.includes('news') || text.includes('update')) return 'News';

        // Default
        return 'General Post';
    };

    // Group by post type with smart detection
    const typeData = data.reduce((acc, d) => {
        const type = detectContentType(d);
        if (!acc[type]) {
            acc[type] = { count: 0, totalEngagement: 0, totalImpressions: 0 };
        }
        acc[type].count++;
        acc[type].totalEngagement += (d.likes + d.comments + d.shares) / d.impressions * 100;
        acc[type].totalImpressions += d.impressions;
        return acc;
    }, {});

    const typeChartData = Object.entries(typeData).map(([type, data]) => ({
        type: type.length > 20 ? type.substring(0, 20) + '...' : type,
        fullType: type,
        avgEngagement: parseFloat((data.totalEngagement / data.count).toFixed(2)),
        count: data.count,
        impressions: data.totalImpressions,
    }));

    const COLORS = {
        primary: '#3B82F6',
        secondary: '#8B5CF6',
        accent: '#EC4899',
        success: '#10B981',
        warning: '#F59E0B',
        danger: '#EF4444',
        likes: '#EC4899',
        comments: '#3B82F6',
        shares: '#10B981',
    };

    const PIE_COLORS = [COLORS.likes, COLORS.comments, COLORS.shares];


    // === INTELLIGENT CHART SELECTION ===
    // Analyze data characteristics to determine which charts to show
    const hasEngagement = totalEngagement > 0;
    const hasMultipleDataPoints = data.length > 1;
    const hasMultipleContentTypes = typeChartData.length > 1;
    const hasVariedEngagement = engagementBreakdown.some(item => item.value > 0);
    
    // Determine data type based on screenshot type or data characteristics
    const dataType = data[0]?.topic || 'Unknown';
    const isImpressionsOnly = dataType.includes('Impressions Overview') || (!hasEngagement && data.length === 1);
    const isProfileAnalytics = dataType.includes('Profile Analytics');
    const isEngagementOverview = dataType.includes('Engagement Overview');
    
    // Chart visibility rules
    const showCharts = {
        // Summary cards: Always show for single data point
        summaryCards: isSingleDataPoint,
        
        // Time-series charts: Only with multiple data points
        areaChart: hasMultipleDataPoints && !isImpressionsOnly,
        impressionsBarChart: hasMultipleDataPoints && !isImpressionsOnly,
        
        // Engagement charts: Only if engagement data exists
        engagementDonut: hasEngagement && hasVariedEngagement,
        engagementStackedBar: hasEngagement || hasMultipleDataPoints,
        
        // Content type chart: Only with multiple types and engagement
        contentTypeChart: hasMultipleContentTypes && typeChartData.some(t => t.avgEngagement > 0),
        
        // Special displays for specific data types
        impressionsOnlyDisplay: isImpressionsOnly && isSingleDataPoint,
        profileDisplay: isProfileAnalytics,
    };
    
    console.log('Chart Selection:', {
        dataType,
        isSingleDataPoint,
        hasEngagement,
        hasMultipleDataPoints,
        hasMultipleContentTypes,
        showCharts
    });
    return (
        <div style={{ marginBottom: '2rem' }}>
            <h3 style={{
                fontSize: '1.2rem',
                marginBottom: '1.5rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
            }}>
                📈 Performance Trends
            </h3>

            {/* Show summary cards for single data point */}
            {isSingleDataPoint && <SingleDataPointSummary data={data} />}

            {/* Engagement Rate Over Time - Area Chart (only show with multiple data points) */}
            {!isSingleDataPoint && (
                <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
                <h4 style={{
                    fontSize: '1rem',
                    marginBottom: '1rem',
                    color: 'var(--text-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                }}>
                    📊 Engagement Rate Over Time
                </h4>
                <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={timeSeriesData}>
                        <defs>
                            <linearGradient id="colorEngagement" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.8} />
                                <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0.1} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                        <XAxis
                            dataKey="date"
                            stroke="var(--text-secondary)"
                            style={{ fontSize: '0.75rem' }}
                        />
                        <YAxis
                            stroke="var(--text-secondary)"
                            style={{ fontSize: '0.75rem' }}
                            label={{ value: 'Engagement %', angle: -90, position: 'insideLeft', style: { fill: 'var(--text-secondary)' } }}
                        />
                        <Tooltip content={<CustomTooltip />} />
                        <Area
                            type="monotone"
                            dataKey="engagement"
                            stroke={COLORS.primary}
                            strokeWidth={3}
                            fillOpacity={1}
                            fill="url(#colorEngagement)"
                            name="Engagement %"
                            animationDuration={1500}
                            animationBegin={0}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
            )}

            {!isSingleDataPoint && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
                {/* Impressions Over Time - Gradient Bars */}
                <div className="glass-panel" style={{ padding: '1.5rem' }}>
                    <h4 style={{
                        fontSize: '1rem',
                        marginBottom: '1rem',
                        color: 'var(--text-secondary)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                    }}>
                        👁️ Impressions Over Time
                    </h4>
                    <ResponsiveContainer width="100%" height={280}>
                        <BarChart data={timeSeriesData}>
                            <defs>
                                <linearGradient id="colorImpressions" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor={COLORS.secondary} stopOpacity={1} />
                                    <stop offset="100%" stopColor={COLORS.secondary} stopOpacity={0.6} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                            <XAxis
                                dataKey="date"
                                stroke="var(--text-secondary)"
                                style={{ fontSize: '0.75rem' }}
                            />
                            <YAxis
                                stroke="var(--text-secondary)"
                                style={{ fontSize: '0.75rem' }}
                            />
                            <Tooltip content={<CustomTooltip />} />
                            <Bar
                                dataKey="impressions"
                                fill="url(#colorImpressions)"
                                name="Impressions"
                                radius={[8, 8, 0, 0]}
                                animationDuration={1000}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
            )}

                {/* Engagement Breakdown - Pie Chart */}
                <div className="glass-panel" style={{ padding: '1.5rem' }}>
                    <h4 style={{
                        fontSize: '1rem',
                        marginBottom: '1rem',
                        color: 'var(--text-secondary)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                    }}>
                        💬 Engagement Breakdown
                    </h4>
                    <ResponsiveContainer width="100%" height={280}>
                        <PieChart>
                            <Pie
                                data={engagementBreakdown}
                                dataKey="value"
                                nameKey="name"
                                cx="50%"
                                cy="50%"
                                outerRadius={90}
                                innerRadius={50}
                                paddingAngle={5}
                                label={({ name, percentage }) => `${name}: ${percentage}%`}
                                labelLine={true}
                                animationDuration={1000}
                                animationBegin={200}
                            >
                                {engagementBreakdown.map((entry, index) => (
                                    <Cell
                                        key={`cell-${index}`}
                                        fill={PIE_COLORS[index % PIE_COLORS.length]}
                                        style={{
                                            filter: 'drop-shadow(0 0 8px rgba(0,0,0,0.3))',
                                            cursor: 'pointer',
                                        }}
                                    />
                                ))}
                            </Pie>
                            <Tooltip content={<CustomTooltip />} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

            {/* Engagement Details - Stacked Bar Chart */}
            <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
                <h4 style={{
                    fontSize: '1rem',
                    marginBottom: '1rem',
                    color: 'var(--text-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                }}>
                    🎯 Engagement Details by Post
                </h4>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={timeSeriesData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                        <XAxis
                            dataKey="date"
                            stroke="var(--text-secondary)"
                            style={{ fontSize: '0.75rem' }}
                        />
                        <YAxis
                            stroke="var(--text-secondary)"
                            style={{ fontSize: '0.75rem' }}
                        />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend />
                        <Bar
                            dataKey="likes"
                            stackId="a"
                            fill={COLORS.likes}
                            name="Likes"
                            radius={[0, 0, 0, 0]}
                            animationDuration={800}
                        />
                        <Bar
                            dataKey="comments"
                            stackId="a"
                            fill={COLORS.comments}
                            name="Comments"
                            animationDuration={1000}
                        />
                        <Bar
                            dataKey="shares"
                            stackId="a"
                            fill={COLORS.shares}
                            name="Shares"
                            radius={[8, 8, 0, 0]}
                            animationDuration={1200}
                        />
                    </BarChart>
                </ResponsiveContainer>
            </div>

            {/* Post Type Performance - Redesigned for clarity */}
            {typeChartData.length > 1 && typeChartData.some(t => t.avgEngagement > 0) && (
                <div className="glass-panel" style={{ padding: '1.5rem' }}>
                    <h4 style={{
                        fontSize: '1rem',
                        marginBottom: '0.5rem',
                        color: 'var(--text-secondary)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                    }}>
                        📝 Performance by Content Type
                    </h4>
                    <p style={{
                        fontSize: '0.85rem',
                        color: 'var(--text-secondary)',
                        marginBottom: '1rem',
                        opacity: 0.8
                    }}>
                        Compare average engagement rates across different post types
                    </p>
                    <ResponsiveContainer width="100%" height={320}>
                        <BarChart data={typeChartData}>
                            <defs>
                                {typeChartData.map((item, index) => (
                                    <linearGradient key={`gradient-${index}`} id={`colorType${index}`} x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor={[COLORS.primary, COLORS.secondary, COLORS.accent, COLORS.success, COLORS.warning, COLORS.danger][index % 6]} stopOpacity={1} />
                                        <stop offset="100%" stopColor={[COLORS.primary, COLORS.secondary, COLORS.accent, COLORS.success, COLORS.warning, COLORS.danger][index % 6]} stopOpacity={0.6} />
                                    </linearGradient>
                                ))}
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                            <XAxis
                                dataKey="type"
                                stroke="var(--text-secondary)"
                                style={{ fontSize: '0.8rem' }}
                                angle={-15}
                                textAnchor="end"
                                height={60}
                            />
                            <YAxis
                                stroke="var(--text-secondary)"
                                style={{ fontSize: '0.75rem' }}
                                label={{ value: 'Avg Engagement %', angle: -90, position: 'insideLeft', style: { fill: 'var(--text-secondary)' } }}
                            />
                            <Tooltip content={<CustomTooltip />} />
                            {typeChartData.map((item, index) => (
                                <Bar
                                    key={`bar-${index}`}
                                    dataKey="avgEngagement"
                                    data={[item]}
                                    fill={`url(#colorType${index})`}
                                    name={item.fullType || item.type}
                                    radius={[8, 8, 0, 0]}
                                    animationDuration={1000}
                                    animationBegin={index * 100}
                                />
                            ))}
                        </BarChart>
                    </ResponsiveContainer>

                    {/* Summary Cards */}
                    <div style={{
                        marginTop: '1.5rem',
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                        gap: '1rem'
                    }}>
                        {typeChartData.map((item, idx) => {
                            const colors = [COLORS.primary, COLORS.secondary, COLORS.accent, COLORS.success, COLORS.warning, COLORS.danger];
                            const color = colors[idx % colors.length];
                            return (
                                <div key={idx} style={{
                                    background: 'rgba(255,255,255,0.03)',
                                    border: `1px solid ${color}40`,
                                    borderRadius: '8px',
                                    padding: '0.75rem',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '0.25rem'
                                }}>
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.5rem',
                                        marginBottom: '0.25rem'
                                    }}>
                                        <div style={{
                                            width: '12px',
                                            height: '12px',
                                            borderRadius: '3px',
                                            background: color,
                                        }}></div>
                                        <span style={{
                                            fontWeight: '600',
                                            fontSize: '0.9rem',
                                            color: '#fff'
                                        }}>
                                            {item.fullType || item.type}
                                        </span>
                                    </div>
                                    <div style={{
                                        fontSize: '1.5rem',
                                        fontWeight: '700',
                                        color: color,
                                        lineHeight: 1
                                    }}>
                                        {item.avgEngagement}%
                                    </div>
                                    <div style={{
                                        fontSize: '0.75rem',
                                        color: 'var(--text-secondary)',
                                        opacity: 0.7
                                    }}>
                                        {item.count} post{item.count > 1 ? 's' : ''} • {item.impressions.toLocaleString()} impressions
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
};

export default PerformanceCharts;

