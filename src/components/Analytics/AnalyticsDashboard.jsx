import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import UploadSection from './UploadSection';
import MetricsSummary from './MetricsSummary';
import PerformanceCharts from './PerformanceCharts';
import AIInsights from './AIInsights';
import Recommendations from './Recommendations';
import TimeHeatmap from './TimeHeatmap';
import TrendAnalysis from './TrendAnalysis';
import IntelligentWorkflow from './IntelligentWorkflow';
import VideoAnalyticsComparison from './VideoAnalyticsComparison';
import ContentGapAnalysis from './ContentGapAnalysis';
import * as api from '../../services/api';

export const AnalyticsDashboard = () => {
    const [analyticsData, setAnalyticsData] = useState([]);
    const [allAnalyticsData, setAllAnalyticsData] = useState([]); // Store full dataset
    const [report, setReport] = useState(null);
    const [enhancedData, setEnhancedData] = useState(null);
    const [contentGaps, setContentGaps] = useState(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [activeTab, setActiveTab] = useState('overview'); // overview | deep_dive | strategy
    const [selectedPlatform, setSelectedPlatform] = useState('all');
    const [performanceAnalysis, setPerformanceAnalysis] = useState(null);
    const [isAnalyzingPerformance, setIsAnalyzingPerformance] = useState(false);

    const handleDataParsed = (newData) => {
        setAllAnalyticsData(prevData => {
            // Merge and deduplicate by ID
            const combined = [...prevData, ...newData];
            const unique = Array.from(new Map(combined.map(item => [item.id || Math.random(), item])).values());
            return unique;
        });

        // Clear previous reports when new data arrives
        setReport(null);
        setEnhancedData(null);
    };

    // Trigger analysis when data changes
    useEffect(() => {
        if (allAnalyticsData.length > 0) {
            fetchEnhancedAnalytics(allAnalyticsData);
        }
    }, [allAnalyticsData]);

    // Filter data when platform selection changes
    useEffect(() => {
        if (selectedPlatform === 'all') {
            setAnalyticsData(allAnalyticsData);
        } else {
            setAnalyticsData(allAnalyticsData.filter(item => item.platform === selectedPlatform));
        }
    }, [selectedPlatform, allAnalyticsData]);

    const fetchEnhancedAnalytics = async (data) => {
        if (!data || data.length === 0) return;

        const dates = data.map(d => new Date(d.postedAt));
        const validDates = dates.filter(d => !isNaN(d.getTime()));

        if (validDates.length === 0) return;

        const startDate = new Date(Math.min(...validDates));
        const endDate = new Date(Math.max(...validDates));

        // 1. Fetch Enhanced Analytics (Heatmap, Trends)
        try {
            const enhanced = await api.getEnhancedAnalytics(
                startDate.toISOString(),
                endDate.toISOString()
            );
            setEnhancedData(enhanced);
        } catch (error) {
            console.error('Failed to fetch enhanced analytics:', error);
            // Don't block other insights
        }

        // 2. Fetch Content Gaps (Strategy Tab)
        try {
            const topics = data.map(d => d.topic).filter(t => t);
            const gaps = await api.identifyContentGaps(topics);
            setContentGaps(gaps);
        } catch (error) {
            console.error('Failed to identify content gaps:', error);
        }
    };

    const handleAnalyze = async () => {
        if (analyticsData.length === 0) {
            toast.error('Please upload analytics data first');
            return;
        }

        setIsAnalyzing(true);
        const toastId = toast.loading('Analyzing your uploaded data with Gemini...');

        try {
            // Analyze uploaded data directly without saving to database
            const analysisReport = await api.analyzeUploadedData(analyticsData);

            setReport(analysisReport);
            toast.success('Analysis complete!', { id: toastId });

            // Confetti celebration
            if (window.confetti) {
                window.confetti({
                    particleCount: 100,
                    spread: 70,
                    origin: { y: 0.6 }
                });
            }
        } catch (error) {
            console.error('Analysis failed:', error);
            toast.error('Failed to analyze performance. Please try again.', { id: toastId });
        } finally {
            setIsAnalyzing(false);
        }
    };

    const analyzePerformanceExtremes = async () => {
        if (analyticsData.length === 0) {
            toast.error('Please upload analytics data first');
            return;
        }

        setIsAnalyzingPerformance(true);
        const toastId = toast.loading('Analyzing best and worst performing posts...');

        try {
            // Calculate engagement rate for each post
            const postsWithEngagement = analyticsData.map(post => ({
                ...post,
                engagementRate: post.impressions > 0 
                    ? ((post.likes + post.comments + post.shares) / post.impressions) * 100 
                    : 0
            }));

            // Sort by engagement rate
            const sortedPosts = postsWithEngagement.sort((a, b) => b.engagementRate - a.engagementRate);

            const bestPost = sortedPosts[0];
            const worstPost = sortedPosts[sortedPosts.length - 1];

            // Call AI to analyze both posts
            const analysis = await api.analyzePerformanceExtremes({
                bestPost: {
                    topic: bestPost.topic,
                    platform: bestPost.platform,
                    content: bestPost.content || '',
                    engagementRate: bestPost.engagementRate,
                    metrics: {
                        impressions: bestPost.impressions,
                        likes: bestPost.likes,
                        comments: bestPost.comments,
                        shares: bestPost.shares
                    },
                    postedAt: bestPost.postedAt
                },
                worstPost: {
                    topic: worstPost.topic,
                    platform: worstPost.platform,
                    content: worstPost.content || '',
                    engagementRate: worstPost.engagementRate,
                    metrics: {
                        impressions: worstPost.impressions,
                        likes: worstPost.likes,
                        comments: worstPost.comments,
                        shares: worstPost.shares
                    },
                    postedAt: worstPost.postedAt
                }
            });

            setPerformanceAnalysis({
                bestPost,
                worstPost,
                analysis
            });

            toast.success('Performance analysis complete!', { id: toastId });
        } catch (error) {
            console.error('Performance analysis failed:', error);
            toast.error('Failed to analyze performance extremes', { id: toastId });
        } finally {
            setIsAnalyzingPerformance(false);
        }
    };

    const handleLoadDemoData = () => {
        // Create realistic mock data
        const mockData = Array.from({ length: 50 }, (_, i) => ({
            id: `demo-${i}`,
            topic: [
                "AI Marketing Agents", "LinkedIn Growth Hacks", "Video SEO 2024",
                "React vs Vue Performance", "Sustainable Tech"
            ][Math.floor(Math.random() * 5)],
            platform: ['LinkedIn', 'X', 'Instagram', 'YouTube'][Math.floor(Math.random() * 4)],
            engagement: Math.floor(Math.random() * 5000),
            impressions: Math.floor(Math.random() * 50000),
            postedAt: new Date(Date.now() - Math.floor(Math.random() * 30) * 86400000).toISOString(),
            clicks: Math.floor(Math.random() * 500)
        }));

        handleDataParsed(mockData);
        toast.success("Demo data loaded! Explore the tabs.");
    };

    return (
        <div style={{ padding: '2rem', maxWidth: '1400px', margin: '0 auto' }}>
            {/* Header */}
            <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        AnalyticsDashboard
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>
                        Upload your analytics and get actionable insights
                    </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'flex-end' }}>
                    {/* Platform Filter */}
                    {allAnalyticsData.length > 0 && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                            <span style={{ color: 'var(--text-tertiary)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Filter View:</span>
                            <div style={{ display: 'flex', background: 'rgba(255,255,255,0.05)', borderRadius: '12px', padding: '0.3rem' }}>
                                {[
                                    { id: 'all', label: 'All', icon: '🌐' },
                                    { id: 'linkedin', label: 'LinkedIn', icon: '📝' },
                                    { id: 'twitter', label: 'X', icon: '🐦' },
                                    { id: 'instagram', label: 'Insta', icon: '📸' },
                                    { id: 'youtube', label: 'YT', icon: '▶️' }
                                ].map(p => (
                                    <button
                                        key={p.id}
                                        onClick={() => setSelectedPlatform(p.id)}
                                        style={{
                                            padding: '0.4rem 0.8rem',
                                            borderRadius: '8px',
                                            background: selectedPlatform === p.id ? 'var(--accent-primary)' : 'transparent',
                                            color: selectedPlatform === p.id ? 'white' : 'var(--text-secondary)',
                                            border: 'none',
                                            cursor: 'pointer',
                                            fontWeight: '600',
                                            display: 'flex',
                                            gap: '0.4rem',
                                            alignItems: 'center',
                                            fontSize: '0.9rem',
                                            transition: 'all 0.2s'
                                        }}
                                        title={p.label}
                                    >
                                        <span>{p.icon}</span>
                                        <span style={{ display: 'inline' }}>{p.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Tab Navigation */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                        <span style={{ color: 'var(--text-tertiary)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Analysis Mode:</span>
                        <div style={{ display: 'flex', background: 'rgba(255,255,255,0.05)', borderRadius: '12px', padding: '0.3rem' }}>
                            {['overview', 'deep_dive', 'video', 'strategy'].map(tab => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    style={{
                                        padding: '0.6rem 1.2rem',
                                        borderRadius: '8px',
                                        background: activeTab === tab ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'transparent',
                                        color: activeTab === tab ? 'white' : 'var(--text-secondary)',
                                        border: 'none',
                                        cursor: 'pointer',
                                        fontWeight: '600',
                                        textTransform: 'capitalize',
                                        fontSize: '0.95rem',
                                        transition: 'all 0.2s'
                                    }}
                                >
                                    {tab.replace('_', ' ')}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Upload Section (Always visible until data loaded) */}
            <UploadSection onDataParsed={handleDataParsed} />

            {/* ERROR STATE: No Data Uploaded at all */}
            {allAnalyticsData.length === 0 && (
                <div style={{ textAlign: 'center', padding: '4rem 2rem', color: 'var(--text-secondary)' }}>
                    <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>No Data Loaded</h3>
                    <p style={{ marginBottom: '2rem' }}>Load data to view analytics tabs.</p>
                    <button
                        onClick={handleLoadDemoData}
                        className="btn-primary"
                        style={{ padding: '0.8rem 1.5rem', borderRadius: '8px' }}
                    >
                        🚀 Load Demo Data
                    </button>
                </div>
            )}

            {/* Render Content if Data Exists (at least globally) */}
            {allAnalyticsData.length > 0 && (
                <div key={activeTab} style={{ marginTop: '1rem', animation: 'fadeIn 0.5s ease' }}>

                    {/* OVERVIEW TAB */}
                    {activeTab === 'overview' && (
                        analyticsData.length > 0 ? (
                            <>
                                <MetricsSummary data={analyticsData} />
                                <PerformanceCharts data={analyticsData} />
                            </>
                        ) : (
                            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                                <p>No data found for the selected filter.</p>
                            </div>
                        )
                    )}

                    {/* DEEP DIVE TAB */}
                    {activeTab === 'deep_dive' && (
                        <div>
                            {enhancedData?.heatmap ? (
                                <TimeHeatmap heatmapData={enhancedData.heatmap} />
                            ) : (
                                <p style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                                    Heatmap requires more data points.
                                </p>
                            )}

                            {enhancedData?.trend && <TrendAnalysis trendData={enhancedData.trend} analyticsData={analyticsData} />}

                            {/* Content Opportunity Gaps */}
                            {contentGaps && (
                                <ContentGapAnalysis 
                                    gaps={contentGaps} 
                                    onPostGenerated={(result) => {
                                        // Handle the generated post - could open it in a modal or navigate
                                        console.log('Generated post:', result);
                                        toast.success('Post generated! Check the Posts tab to view and edit it.');
                                    }}
                                />
                            )}
                        </div>
                    )}

                    {/* VIDEO TAB - Independent of Filter */}
                    {activeTab === 'video' && (
                        <div>
                            <div style={{ marginBottom: '2rem' }}>
                                <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', borderBottom: '1px solid var(--border-glass)', paddingBottom: '0.5rem' }}>
                                    Video Analytics
                                </h2>
                                <VideoAnalyticsComparison />
                            </div>
                        </div>
                    )}

                    {/* STRATEGY TAB - Independent of Filter */}
                    {activeTab === 'strategy' && (
                        <div>
                            {/* Performance Deep Dive Section */}
                            <div style={{
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                borderRadius: '16px',
                                padding: '2rem',
                                marginBottom: '2rem',
                                color: 'white',
                                textAlign: 'center'
                            }}>
                                <h2 style={{ fontSize: '1.8rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                                    📊 Performance Deep Dive
                                </h2>
                                <p style={{ opacity: 0.9, marginBottom: '1.5rem' }}>
                                    AI-powered analysis of your best and worst performing posts
                                </p>
                                <button
                                    onClick={analyzePerformanceExtremes}
                                    disabled={isAnalyzingPerformance}
                                    style={{
                                        background: 'white',
                                        color: '#667eea',
                                        padding: '1rem 2rem',
                                        fontSize: '1.1rem',
                                        borderRadius: '12px',
                                        border: 'none',
                                        cursor: isAnalyzingPerformance ? 'not-allowed' : 'pointer',
                                        opacity: isAnalyzingPerformance ? 0.5 : 1,
                                        fontWeight: '600',
                                        transition: 'transform 0.2s',
                                    }}
                                    onMouseEnter={(e) => !isAnalyzingPerformance && (e.target.style.transform = 'scale(1.05)')}
                                    onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                                >
                                    {isAnalyzingPerformance ? '⏳ Analyzing...' : '🔍 Analyze Performance Extremes'}
                                </button>
                            </div>

                            {/* Performance Analysis Results */}
                            {performanceAnalysis && (
                                <div style={{ marginBottom: '2rem' }}>
                                    {/* Best and Worst Posts Comparison */}
                                    <div style={{ 
                                        display: 'grid', 
                                        gridTemplateColumns: '1fr 1fr', 
                                        gap: '2rem',
                                        marginBottom: '2rem'
                                    }}>
                                        {/* Best Post */}
                                        <div style={{
                                            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                            borderRadius: '16px',
                                            padding: '2rem',
                                            color: 'white',
                                            boxShadow: '0 8px 24px rgba(16, 185, 129, 0.3)'
                                        }}>
                                            <h3 style={{ 
                                                fontSize: '1.5rem', 
                                                marginBottom: '1rem',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '0.5rem'
                                            }}>
                                                🏆 Best Performing Post
                                            </h3>
                                            <div style={{ 
                                                background: 'rgba(255,255,255,0.15)', 
                                                padding: '1.5rem', 
                                                borderRadius: '12px',
                                                marginBottom: '1rem'
                                            }}>
                                                <p style={{ marginBottom: '0.75rem', fontSize: '1.05rem' }}>
                                                    <strong>Topic:</strong> {performanceAnalysis.bestPost.topic}
                                                </p>
                                                <p style={{ marginBottom: '0.75rem' }}>
                                                    <strong>Platform:</strong> {performanceAnalysis.bestPost.platform}
                                                </p>
                                                <p style={{ marginBottom: '0.75rem' }}>
                                                    <strong>Date:</strong> {new Date(performanceAnalysis.bestPost.postedAt).toLocaleDateString()}
                                                </p>
                                                <p style={{ 
                                                    fontSize: '1.8rem', 
                                                    fontWeight: 'bold',
                                                    marginTop: '1rem',
                                                    textAlign: 'center'
                                                }}>
                                                    {performanceAnalysis.bestPost.engagementRate.toFixed(2)}% 
                                                    <span style={{ fontSize: '0.9rem', display: 'block', marginTop: '0.25rem', opacity: 0.9 }}>
                                                        Engagement Rate
                                                    </span>
                                                </p>
                                            </div>
                                            <div style={{ 
                                                background: 'rgba(255,255,255,0.1)', 
                                                padding: '1rem', 
                                                borderRadius: '8px',
                                                display: 'grid',
                                                gridTemplateColumns: '1fr 1fr',
                                                gap: '0.75rem',
                                                fontSize: '0.95rem'
                                            }}>
                                                <div>
                                                    <div style={{ opacity: 0.8 }}>Impressions</div>
                                                    <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>
                                                        {performanceAnalysis.bestPost.impressions?.toLocaleString() || 0}
                                                    </div>
                                                </div>
                                                <div>
                                                    <div style={{ opacity: 0.8 }}>Likes</div>
                                                    <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>
                                                        {performanceAnalysis.bestPost.likes?.toLocaleString() || 0}
                                                    </div>
                                                </div>
                                                <div>
                                                    <div style={{ opacity: 0.8 }}>Comments</div>
                                                    <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>
                                                        {performanceAnalysis.bestPost.comments?.toLocaleString() || 0}
                                                    </div>
                                                </div>
                                                <div>
                                                    <div style={{ opacity: 0.8 }}>Shares</div>
                                                    <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>
                                                        {performanceAnalysis.bestPost.shares?.toLocaleString() || 0}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Worst Post */}
                                        <div style={{
                                            background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                                            borderRadius: '16px',
                                            padding: '2rem',
                                            color: 'white',
                                            boxShadow: '0 8px 24px rgba(239, 68, 68, 0.3)'
                                        }}>
                                            <h3 style={{ 
                                                fontSize: '1.5rem', 
                                                marginBottom: '1rem',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '0.5rem'
                                            }}>
                                                📉 Needs Improvement
                                            </h3>
                                            <div style={{ 
                                                background: 'rgba(255,255,255,0.15)', 
                                                padding: '1.5rem', 
                                                borderRadius: '12px',
                                                marginBottom: '1rem'
                                            }}>
                                                <p style={{ marginBottom: '0.75rem', fontSize: '1.05rem' }}>
                                                    <strong>Topic:</strong> {performanceAnalysis.worstPost.topic}
                                                </p>
                                                <p style={{ marginBottom: '0.75rem' }}>
                                                    <strong>Platform:</strong> {performanceAnalysis.worstPost.platform}
                                                </p>
                                                <p style={{ marginBottom: '0.75rem' }}>
                                                    <strong>Date:</strong> {new Date(performanceAnalysis.worstPost.postedAt).toLocaleDateString()}
                                                </p>
                                                <p style={{ 
                                                    fontSize: '1.8rem', 
                                                    fontWeight: 'bold',
                                                    marginTop: '1rem',
                                                    textAlign: 'center'
                                                }}>
                                                    {performanceAnalysis.worstPost.engagementRate.toFixed(2)}%
                                                    <span style={{ fontSize: '0.9rem', display: 'block', marginTop: '0.25rem', opacity: 0.9 }}>
                                                        Engagement Rate
                                                    </span>
                                                </p>
                                            </div>
                                            <div style={{ 
                                                background: 'rgba(255,255,255,0.1)', 
                                                padding: '1rem', 
                                                borderRadius: '8px',
                                                display: 'grid',
                                                gridTemplateColumns: '1fr 1fr',
                                                gap: '0.75rem',
                                                fontSize: '0.95rem'
                                            }}>
                                                <div>
                                                    <div style={{ opacity: 0.8 }}>Impressions</div>
                                                    <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>
                                                        {performanceAnalysis.worstPost.impressions?.toLocaleString() || 0}
                                                    </div>
                                                </div>
                                                <div>
                                                    <div style={{ opacity: 0.8 }}>Likes</div>
                                                    <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>
                                                        {performanceAnalysis.worstPost.likes?.toLocaleString() || 0}
                                                    </div>
                                                </div>
                                                <div>
                                                    <div style={{ opacity: 0.8 }}>Comments</div>
                                                    <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>
                                                        {performanceAnalysis.worstPost.comments?.toLocaleString() || 0}
                                                    </div>
                                                </div>
                                                <div>
                                                    <div style={{ opacity: 0.8 }}>Shares</div>
                                                    <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>
                                                        {performanceAnalysis.worstPost.shares?.toLocaleString() || 0}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* AI Analysis Results */}
                                    {performanceAnalysis.analysis && (
                                        <div style={{
                                            background: 'var(--card-bg)',
                                            borderRadius: '16px',
                                            padding: '2rem',
                                            border: '1px solid var(--border-glass)'
                                        }}>
                                            <h3 style={{ 
                                                fontSize: '1.5rem', 
                                                marginBottom: '1.5rem',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '0.5rem'
                                            }}>
                                                🤖 AI Analysis & Recommendations
                                            </h3>

                                            {/* Strengths */}
                                            {performanceAnalysis.analysis.strengths && performanceAnalysis.analysis.strengths.length > 0 && (
                                                <div style={{ 
                                                    marginBottom: '2rem',
                                                    padding: '1.5rem',
                                                    background: 'rgba(16, 185, 129, 0.1)',
                                                    borderRadius: '12px',
                                                    borderLeft: '4px solid #10b981'
                                                }}>
                                                    <h4 style={{ 
                                                        fontSize: '1.2rem', 
                                                        marginBottom: '1rem',
                                                        color: '#10b981',
                                                        fontWeight: 'bold'
                                                    }}>
                                                        ✅ What Worked (Best Post Strengths)
                                                    </h4>
                                                    <ul style={{ 
                                                        marginLeft: '1.5rem',
                                                        display: 'flex',
                                                        flexDirection: 'column',
                                                        gap: '0.75rem'
                                                    }}>
                                                        {performanceAnalysis.analysis.strengths.map((strength, idx) => (
                                                            <li key={idx} style={{ 
                                                                fontSize: '1.05rem',
                                                                lineHeight: '1.6',
                                                                color: 'var(--text-primary)'
                                                            }}>
                                                                {strength}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}

                                            {/* Weaknesses */}
                                            {performanceAnalysis.analysis.weaknesses && performanceAnalysis.analysis.weaknesses.length > 0 && (
                                                <div style={{ 
                                                    marginBottom: '2rem',
                                                    padding: '1.5rem',
                                                    background: 'rgba(239, 68, 68, 0.1)',
                                                    borderRadius: '12px',
                                                    borderLeft: '4px solid #ef4444'
                                                }}>
                                                    <h4 style={{ 
                                                        fontSize: '1.2rem', 
                                                        marginBottom: '1rem',
                                                        color: '#ef4444',
                                                        fontWeight: 'bold'
                                                    }}>
                                                        ⚠️ Issues to Address (Worst Post Weaknesses)
                                                    </h4>
                                                    <ul style={{ 
                                                        marginLeft: '1.5rem',
                                                        display: 'flex',
                                                        flexDirection: 'column',
                                                        gap: '0.75rem'
                                                    }}>
                                                        {performanceAnalysis.analysis.weaknesses.map((weakness, idx) => (
                                                            <li key={idx} style={{ 
                                                                fontSize: '1.05rem',
                                                                lineHeight: '1.6',
                                                                color: 'var(--text-primary)'
                                                            }}>
                                                                {weakness}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}

                                            {/* Actionable Recommendations */}
                                            {performanceAnalysis.analysis.recommendations && performanceAnalysis.analysis.recommendations.length > 0 && (
                                                <div style={{ 
                                                    padding: '1.5rem',
                                                    background: 'rgba(102, 126, 234, 0.1)',
                                                    borderRadius: '12px',
                                                    borderLeft: '4px solid #667eea'
                                                }}>
                                                    <h4 style={{ 
                                                        fontSize: '1.2rem', 
                                                        marginBottom: '1rem',
                                                        color: '#667eea',
                                                        fontWeight: 'bold'
                                                    }}>
                                                        💡 Actionable Recommendations
                                                    </h4>
                                                    <ul style={{ 
                                                        marginLeft: '1.5rem',
                                                        display: 'flex',
                                                        flexDirection: 'column',
                                                        gap: '0.75rem'
                                                    }}>
                                                        {performanceAnalysis.analysis.recommendations.map((rec, idx) => (
                                                            <li key={idx} style={{ 
                                                                fontSize: '1.05rem',
                                                                lineHeight: '1.6',
                                                                color: 'var(--text-primary)',
                                                                fontWeight: '500'
                                                            }}>
                                                                {rec}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Existing Strategy Content */}
                            <div style={{ textAlign: 'center', marginBottom: '2rem', marginTop: '2rem' }}>
                                <button
                                    onClick={handleAnalyze}
                                    disabled={isAnalyzing}
                                    className="btn-primary"
                                    style={{
                                        padding: '1rem 2rem',
                                        fontSize: '1.1rem',
                                        borderRadius: '12px',
                                        cursor: isAnalyzing ? 'not-allowed' : 'pointer',
                                        opacity: isAnalyzing ? 0.5 : 1,
                                    }}
                                >
                                    {isAnalyzing ? 'Analyzing...' : '📈 Generate Strategic Report'}
                                </button>
                            </div>

                            {report && (
                                <>
                                    <AIInsights insights={report.insights} aiAnalysis={report.aiAnalysis} />
                                    <Recommendations recommendations={report.recommendations} />
                                </>
                            )}
                        </div>
                    )}
                </div>
            )}

            {/* Intelligent Analytics Workflow - Always visible */}
            <IntelligentWorkflow analyticsData={analyticsData} />
        </div>
    );
};

export default AnalyticsDashboard;
