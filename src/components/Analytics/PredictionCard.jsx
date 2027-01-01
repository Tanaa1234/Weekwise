import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const PredictionCard = ({ prediction, isLoading }) => {
    if (isLoading) {
        return (
            <div className="glass-panel" style={{ padding: '1.5rem', textAlign: 'center', minHeight: '200px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <div className="spinner" style={{ marginBottom: '1rem' }}></div>
                <p style={{ color: 'var(--text-secondary)' }}>Analyzing historical patterns...</p>
            </div>
        );
    }

    if (!prediction) return null;

    // Safety checks for all nested properties
    const score = prediction.score || 0;
    const confidence = prediction.confidence || 0;
    const breakdown = prediction.breakdown || {};
    const insights = prediction.insights || [];
    const estimatedReach = prediction.estimatedReach || 0;
    const analyzedPosts = breakdown.analyzedPosts || 0;
    const reachData = breakdown.reachData || [];

    // Color scale for score
    const getScoreColor = (s) => {
        if (s >= 80) return '#10b981'; // Green
        if (s >= 60) return '#3b82f6'; // Blue
        if (s >= 40) return '#f59e0b'; // Orange
        return '#ef4444'; // Red
    };

    const scoreColor = getScoreColor(score);

    return (
        <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1.5rem', border: `1px solid ${scoreColor}40` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <div>
                    <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
                        🔮 AI Performance Prediction
                    </h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        {analyzedPosts > 0 ? `Based on ${analyzedPosts} similar posts` : 'AI-powered analysis'}
                    </p>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '2rem', fontWeight: '800', color: scoreColor, lineHeight: 1 }}>
                        {score}/100
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                        {confidence}% Confidence
                    </div>
                </div>
            </div>

            {/* Score Bar */}
            <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', marginBottom: '1.5rem', overflow: 'hidden' }}>
                <div style={{ width: `${score}%`, height: '100%', background: scoreColor, borderRadius: '4px', transition: 'width 1s ease-out' }}></div>
            </div>

            {/* Insights Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                {/* Visual Factors */}
                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1rem', borderRadius: '8px' }}>
                    <h4 style={{ fontSize: '0.9rem', marginBottom: '0.8rem', color: '#fff' }}>Why this score?</h4>
                    {insights.length > 0 ? (
                        <ul style={{ paddingLeft: '1.2rem', margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                            {insights.map((insight, i) => (
                                <li key={i} style={{ marginBottom: '0.4rem' }}>{insight}</li>
                            ))}
                        </ul>
                    ) : (
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>No specific insights available</p>
                    )}
                </div>

                {/* Predicted Metrics */}
                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1rem', borderRadius: '8px' }}>
                    <h4 style={{ fontSize: '0.9rem', marginBottom: '0.8rem', color: '#fff' }}>Predicted Reach</h4>
                    {reachData.length > 0 ? (
                        <>
                            <div style={{ height: '80px' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={reachData}>
                                        <XAxis dataKey="day" hide />
                                        <Tooltip
                                            contentStyle={{ background: '#1e293b', border: 'none', fontSize: '0.75rem' }}
                                            cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                                        />
                                        <Bar dataKey="reach" radius={[4, 4, 0, 0]}>
                                            {reachData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={index === 2 ? scoreColor : 'rgba(255,255,255,0.2)'} />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                            <div style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                                Est. {estimatedReach.toLocaleString()} views
                            </div>
                        </>
                    ) : (
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textAlign: 'center', paddingTop: '2rem' }}>
                            Est. {estimatedReach.toLocaleString()} views
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PredictionCard;
