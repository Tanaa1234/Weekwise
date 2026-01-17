import { useState } from 'react';
import toast from 'react-hot-toast';
import { format, subDays } from 'date-fns';
import UploadSection from './UploadSection';
import MetricsSummary from './MetricsSummary';
import PerformanceCharts from './PerformanceCharts';
import AIInsights from './AIInsights';
import Recommendations from './Recommendations';
import TimeHeatmap from './TimeHeatmap';
import TrendAnalysis from './TrendAnalysis';
import * as api from '../../services/api';

export const AnalyticsDashboard = () => {
    const [analyticsData, setAnalyticsData] = useState([]);
    const [report, setReport] = useState(null);
    const [enhancedData, setEnhancedData] = useState(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);

    const handleDataParsed = (data) => {
        setAnalyticsData(data);
        setReport(null); // Clear previous report
        setEnhancedData(null); // Clear previous enhanced data

        // Automatically fetch enhanced analytics when data is uploaded
        fetchEnhancedAnalytics(data);
    };

    const fetchEnhancedAnalytics = async (data) => {
        try {
            const dates = data.map(d => new Date(d.postedAt));
            const startDate = new Date(Math.min(...dates));
            const endDate = new Date(Math.max(...dates));

            const enhanced = await api.getEnhancedAnalytics(
                startDate.toISOString(),
                endDate.toISOString()
            );
            setEnhancedData(enhanced);
        } catch (error) {
            console.error('Failed to fetch enhanced analytics:', error);
            // Don't show error toast, enhanced analytics is optional
        }
    };

    const handleAnalyze = async () => {
        if (analyticsData.length === 0) {
            toast.error('Please upload analytics data first');
            return;
        }

        setIsAnalyzing(true);
        const toastId = toast.loading('Wiz is analyzing your performance...');

        try {
            // First, save the analytics data to the backend
            for (const post of analyticsData) {
                const postId = `screenshot-${Date.now()}-${Math.random()}`;
                const metricsData = {
                    postedAt: new Date(post.postedAt).toISOString(),
                    topic: post.topic || 'From Screenshot',
                    impressions: post.impressions || 0,
                    likes: post.likes || 0,
                    comments: post.comments || 0,
                    shares: post.shares || 0,
                    clicks: post.clicks || 0,
                };
                await api.upsertPostAnalytics(postId, metricsData);
            }

            // Determine date range from data
            const dates = analyticsData.map(d => new Date(d.postedAt));
            const startDate = new Date(Math.min(...dates));
            const endDate = new Date(Math.max(...dates));

            // Call backend to analyze
            const analysisReport = await api.analyzePerformance({
                startDate: startDate.toISOString(),
                endDate: endDate.toISOString(),
            });

            setReport(analysisReport);
            toast.success('✨ Analysis complete!', { id: toastId });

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

    return (
        <div style={{ padding: '2rem', maxWidth: '1400px', margin: '0 auto' }}>
            {/* Header */}
            <div style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span>📊</span> Analytics Dashboard
                </h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>
                    Upload your LinkedIn analytics and get AI-powered insights on what's working
                </p>
            </div>

            {/* Upload Section */}
            <UploadSection onDataParsed={handleDataParsed} />

            {/* Show data if uploaded */}
            {analyticsData.length > 0 && (
                <>
                    {/* Metrics Summary */}
                    <MetricsSummary data={analyticsData} />

                    {/* Performance Charts */}
                    <PerformanceCharts data={analyticsData} />

                    {/* Enhanced Analytics - Time Heatmap */}
                    {enhancedData?.heatmap && (
                        <TimeHeatmap heatmapData={enhancedData.heatmap} />
                    )}

                    {/* Enhanced Analytics - Trend Analysis */}
                    {enhancedData?.trend && (
                        <TrendAnalysis
                            trendData={enhancedData.trend}
                            analyticsData={analyticsData}
                        />
                    )}

                    {/* Analyze Button */}
                    <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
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
                            {isAnalyzing ? '🤖 Analyzing...' : '🤖 Analyze with AI'}
                        </button>
                    </div>

                    {/* AI Insights & Recommendations */}
                    {report && (
                        <>
                            <AIInsights insights={report.insights} />
                            <Recommendations recommendations={report.recommendations} />
                        </>
                    )}
                </>
            )}

            {/* Empty State */}
            {analyticsData.length === 0 && (
                <div style={{
                    textAlign: 'center',
                    padding: '4rem 2rem',
                    color: 'var(--text-secondary)'
                }}>
                    <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📈</div>
                    <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>No Data Yet</h3>
                    <p>Upload your LinkedIn analytics CSV to get started</p>
                </div>
            )}
        </div>
    );
};

export default AnalyticsDashboard;
