import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts';
import * as api from '../../services/api';

// Demo data - will be replaced with real data when user uploads analytics
const getDemoVideoStats = () => {
    return {
        retention: [
            { time: '0s', LinkedIn: 100, X: 100, Instagram: 100, YouTube: 100 },
            { time: '10s', LinkedIn: 88, X: 72, Instagram: 75, YouTube: 85 },
            { time: '30s', LinkedIn: 75, X: 50, Instagram: 50, YouTube: 70 },
            { time: '60s', LinkedIn: 65, X: 35, Instagram: 35, YouTube: 60 },
            { time: 'End', LinkedIn: 55, X: 25, Instagram: 20, YouTube: 45 },
        ],
        reach: [
            { platform: 'LinkedIn', views: 18500 },
            { platform: 'X', views: 32000 },
            { platform: 'Instagram', views: 28000 },
            { platform: 'YouTube', views: 45000 },
        ],
        suggestions: [
            { platform: 'LinkedIn', tip: '✅ Excellence pace. Consider a subscriber prompt at 45s.' },
            { platform: 'X', tip: '⚠️ Hook drop-off at 10s. Start with action immediately.' },
            { platform: 'Instagram', tip: 'ℹ️ Good retention. Add "Save this" call-to-action.' },
            { platform: 'YouTube', tip: '✅ Strong engagement. Add end-screen for conversions.' }
        ],
        isDemo: true
    };
};

const VideoAnalyticsComparison = () => {
    const [data, setData] = useState(null);
    const [loadingAI, setLoadingAI] = useState(false);
    const [hasRealData, setHasRealData] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        // Check if user has uploaded real data (this would come from API/database)
        // For now, we'll use demo data
        const stats = getDemoVideoStats();
        
        setData(stats);
        setHasRealData(false); // Set to true when real data is available

        // Only call AI if we have real data
        if (!stats.isDemo) {
            setLoadingAI(true);
            try {
                const aiResponse = await api.analyzeVideoMetrics({
                    retention: stats.retention,
                    reach: stats.reach
                });

                if (aiResponse && aiResponse.suggestions) {
                    setData(prev => ({ ...prev, suggestions: aiResponse.suggestions }));
                }
            } catch (error) {
                console.error("AI Analysis failed", error);
            } finally {
                setLoadingAI(false);
            }
        }
    };

    if (!data) return null;

    return (
        <div style={{ marginTop: '2rem' }}>
            {data.isDemo && (
                <div style={{ 
                    background: 'rgba(102, 126, 234, 0.1)', 
                    border: '1px solid rgba(102, 126, 234, 0.3)',
                    padding: '1rem', 
                    borderRadius: '8px', 
                    marginBottom: '1rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem'
                }}>
                    <span style={{ fontSize: '1.2rem' }}>ℹ️</span>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                        Showing demo data. Upload your video analytics to see real insights.
                    </span>
                </div>
            )}
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                {/* Retention Chart */}
                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--border-glass)' }}>
                    <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>Audience Retention</h3>
                    <div style={{ height: '300px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={data.retention}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                                <XAxis dataKey="time" stroke="#666" />
                                <YAxis stroke="#666" />
                                <Tooltip contentStyle={{ background: '#1e293b', border: 'none' }} />
                                <Legend />
                                <Line type="monotone" dataKey="LinkedIn" stroke="#0A66C2" strokeWidth={2} />
                                <Line type="monotone" dataKey="X" stroke="#1DA1F2" strokeWidth={2} />
                                <Line type="monotone" dataKey="Instagram" stroke="#E1306C" strokeWidth={2} />
                                <Line type="monotone" dataKey="YouTube" stroke="#FF0000" strokeWidth={2} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

            {/* Reach & Suggestions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--border-glass)', flex: 1 }}>
                    <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>Reach by Platform</h3>
                    <div style={{ height: '250px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data.reach} layout="vertical">
                                <XAxis type="number" stroke="#666" hide />
                                <YAxis dataKey="platform" type="category" stroke="#fff" width={80} />
                                <Tooltip contentStyle={{ background: '#1e293b', border: 'none' }} />
                                <Bar dataKey="views" fill="var(--accent-primary)" radius={[0, 4, 4, 0]} barSize={20}>
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--border-glass)' }}>
                    <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>Platform Optimization Tips</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                        {data.suggestions.map((item, i) => (
                            <div key={i} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                                <span style={{ minWidth: '75px', fontSize: '0.85rem', color: '#888', paddingTop: '2px' }}>{item.platform}</span>
                                <span style={{ color: '#fff', fontSize: '0.9rem', lineHeight: '1.4' }}>{item.tip}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
        </div>
    );
};

export default VideoAnalyticsComparison;
