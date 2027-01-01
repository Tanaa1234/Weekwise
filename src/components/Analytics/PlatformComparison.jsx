import { useState, useEffect } from 'react';
import * as api from '../../services/api';

const PlatformComparison = ({ topic }) => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (topic) {
            loadComparison();
        }
    }, [topic]);

    const loadComparison = async () => {
        setLoading(true);
        setError(null);
        try {
            const result = await api.comparePlatforms(topic);
            setData(result);
        } catch (err) {
            console.error("Comparison load failed", err);
            // setError("Could not load comparison data."); // Suppress error for demo if no data
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div style={{ color: '#666', fontSize: '0.9rem' }}>Analyzing cross-platform performance...</div>;
    if (error) return null;
    if (!data || data.length === 0) return null;

    return (
        <div style={{
            background: 'rgba(255,255,255,0.03)',
            borderRadius: '12px',
            padding: '1rem',
            marginTop: '1rem',
            border: '1px solid var(--border-glass)'
        }}>
            <h4 style={{ marginBottom: '1rem', fontSize: '1rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                🎯 Platform Performance
            </h4>

            <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                {data.map(item => {
                    // Platform-specific styling
                    const platformConfig = {
                        'LinkedIn': { icon: '💼', color: '#0a66c2' },
                        'Instagram': { icon: '📸', color: '#E1306C' },
                        'X': { icon: '🐦', color: '#1DA1F2' },
                        'Facebook': { icon: '👥', color: '#1877F2' },
                        'TikTok': { icon: '🎵', color: '#FE2C55' },
                        'YouTube': { icon: '▶️', color: '#FF0000' },
                    };

                    const config = platformConfig[item.platform] || { icon: '🌐', color: '#fff' };

                    return (
                        <div key={item.platform} style={{
                            flex: 1,
                            minWidth: '140px',
                            background: 'rgba(255,255,255,0.02)',
                            padding: '1rem',
                            borderRadius: '8px',
                            border: `1px solid ${config.color}30`,
                            transition: 'transform 0.2s, box-shadow 0.2s',
                        }}>
                            <div style={{
                                fontSize: '0.85rem',
                                color: config.color,
                                fontWeight: '600',
                                marginBottom: '0.75rem',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem'
                            }}>
                                <span style={{ fontSize: '1.2rem' }}>{config.icon}</span>
                                {item.platform}
                            </div>

                            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.3rem', marginBottom: '0.5rem' }}>
                                <span style={{ fontSize: '1.8rem', fontWeight: '700', color: config.color }}>
                                    {item.avgEngagement.toFixed(1)}%
                                </span>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                    avg
                                </span>
                            </div>

                            <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                                {item.postCount} post{item.postCount !== 1 ? 's' : ''}
                                {item.totalImpressions && ` • ${(item.totalImpressions / 1000).toFixed(1)}k views`}
                            </div>

                            <div style={{
                                height: '4px',
                                background: 'rgba(255,255,255,0.1)',
                                borderRadius: '2px',
                                overflow: 'hidden'
                            }}>
                                <div style={{
                                    height: '100%',
                                    width: `${Math.min(item.avgEngagement * 15, 100)}%`,
                                    background: `linear-gradient(90deg, ${config.color}, ${config.color}80)`,
                                    transition: 'width 0.3s ease',
                                }} />
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default PlatformComparison;
