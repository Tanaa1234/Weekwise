import { useState } from 'react';
import toast from 'react-hot-toast';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import * as api from '../../services/api';

export const IntelligentWorkflow = ({ analyticsData }) => {
    const [workflowData, setWorkflowData] = useState(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [comparisonData, setComparisonData] = useState(null);
    const [isComparing, setIsComparing] = useState(false);
    const [bestScreenshot, setBestScreenshot] = useState(null);
    const [worstScreenshot, setWorstScreenshot] = useState(null);

    const runIntelligentWorkflow = async () => {
        setIsAnalyzing(true);
        const toastId = toast.loading('Analyzing data...');

        try {
            let payload = {};

            if (analyticsData && analyticsData.length > 0) {
                // Use uploaded data
                payload = { data: analyticsData };
            } else {
                // Use default date range (last 30 days)
                const endDate = new Date();
                const startDate = new Date();
                startDate.setDate(startDate.getDate() - 30);
                payload = {
                    startDate: startDate.toISOString(),
                    endDate: endDate.toISOString(),
                };
            }

            const result = await api.runIntelligentWorkflow(payload);

            setWorkflowData(result);
            toast.success('Analysis complete!', { id: toastId });
        } catch (error) {
            console.error('Analysis workflow failed:', error);
            toast.error(error.message || 'Failed to run analysis. Please try again.', { id: toastId });
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleScreenshotUpload = (type, file) => {
        if (type === 'best') {
            setBestScreenshot(file);
        } else {
            setWorstScreenshot(file);
        }
    };

    const comparePostsWithScreenshots = async () => {
        if (!bestScreenshot || !worstScreenshot) {
            toast.error('Please upload both screenshots');
            return;
        }

        setIsComparing(true);
        const toastId = toast.loading('Analyzing screenshots and generating suggestions...');

        try {
            const formData = new FormData();
            formData.append('screenshots', bestScreenshot);
            formData.append('screenshots', worstScreenshot);

            const result = await api.comparePostsWithScreenshots(formData);
            setComparisonData(result);
            toast.success('Comparison complete!', { id: toastId });

            // Confetti celebration
            if (window.confetti) {
                window.confetti({
                    particleCount: 100,
                    spread: 70,
                    origin: { y: 0.6 }
                });
            }
        } catch (error) {
            console.error('Comparison failed:', error);
            toast.error('Failed to compare posts. Please try again.', { id: toastId });
        } finally {
            setIsComparing(false);
        }
    };

    const renderGraph = (graph) => {
        const { type, data, config } = graph;

        if (type === 'bar') {
            return (
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey={config.xAxis} />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey={config.yAxis} fill="#6366f1" />
                    </BarChart>
                </ResponsiveContainer>
            );
        } else if (type === 'line') {
            return (
                <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey={config.xAxis} />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey={config.yAxis} stroke="#6366f1" strokeWidth={2} />
                    </LineChart>
                </ResponsiveContainer>
            );
        }

        return <p>Graph type {type} not yet supported</p>;
    };

    return (
        <div style={{ marginTop: '2rem' }}>
            {/* Intelligent Workflow Button */}
            <div style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: '16px',
                padding: '2rem',
                marginBottom: '2rem',
                color: 'white',
                textAlign: 'center'
            }}>
                <h2 style={{ fontSize: '1.8rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                    Performance Deep Dive
                </h2>
                <p style={{ opacity: 0.9, marginBottom: '1.5rem' }}>
                    Advanced analytics, performance breakdown, and actionable suggestions
                </p>
                <button
                    onClick={runIntelligentWorkflow}
                    disabled={isAnalyzing}
                    style={{
                        background: 'white',
                        color: '#667eea',
                        padding: '1rem 2rem',
                        fontSize: '1.1rem',
                        borderRadius: '12px',
                        border: 'none',
                        cursor: isAnalyzing ? 'not-allowed' : 'pointer',
                        opacity: isAnalyzing ? 0.5 : 1,
                        fontWeight: '600',
                        transition: 'transform 0.2s',
                    }}
                    onMouseEnter={(e) => !isAnalyzing && (e.target.style.transform = 'scale(1.05)')}
                    onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                >
                    {isAnalyzing ? 'Analyzing...' : 'Analyze Performance'}
                </button>
            </div>

            {/* Workflow Results */}
            {workflowData && (
                <div>
                    {/* Graph Recommendations */}
                    {workflowData.graphRecommendations && workflowData.graphRecommendations.length > 0 && (
                        <div style={{
                            background: 'var(--card-bg)',
                            borderRadius: '16px',
                            padding: '2rem',
                            marginBottom: '2rem',
                            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                        }}>
                            <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                Recommended Visualizations
                            </h3>
                            <div style={{ display: 'grid', gap: '2rem' }}>
                                {workflowData.graphRecommendations.map((rec, idx) => (
                                    <div key={idx} style={{
                                        background: 'var(--bg-secondary)',
                                        borderRadius: '12px',
                                        padding: '1.5rem'
                                    }}>
                                        <h4 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>{rec.title}</h4>
                                        <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>{rec.description}</p>
                                        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                                            <strong>Why:</strong> {rec.reasoning}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Generated Graphs */}
                    {workflowData.graphData && workflowData.graphData.length > 0 && (
                        <div style={{
                            background: 'var(--card-bg)',
                            borderRadius: '16px',
                            padding: '2rem',
                            marginBottom: '2rem',
                            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                        }}>
                            <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                Key Insights
                            </h3>
                            <div style={{ display: 'grid', gap: '2rem' }}>
                                {workflowData.graphData.map((graph, idx) => (
                                    <div key={idx}>
                                        <h4 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>{graph.title}</h4>
                                        {renderGraph(graph)}
                                        <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem', fontSize: '0.9rem' }}>
                                            {graph.insight}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Best and Worst Posts */}
                    {(workflowData.bestPost || workflowData.worstPost) && (
                        <div style={{
                            background: 'var(--card-bg)',
                            borderRadius: '16px',
                            padding: '2rem',
                            marginBottom: '2rem',
                            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                        }}>
                            <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                Performance Extremes
                            </h3>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                                {/* Best Post */}
                                {workflowData.bestPost && (
                                    <div style={{
                                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                        borderRadius: '12px',
                                        padding: '1.5rem',
                                        color: 'white'
                                    }}>
                                        <h4 style={{ fontSize: '1.2rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            Best Performing Post
                                        </h4>
                                        <p style={{ marginBottom: '0.5rem' }}><strong>Topic:</strong> {workflowData.bestPost.topic}</p>
                                        <p style={{ marginBottom: '0.5rem' }}><strong>Date:</strong> {new Date(workflowData.bestPost.postedAt).toLocaleDateString()}</p>
                                        <p style={{ marginBottom: '0.5rem' }}><strong>Engagement Rate:</strong> {workflowData.bestPost.engagementRate?.toFixed(2)}%</p>
                                        <div style={{ marginTop: '1rem', padding: '1rem', background: 'rgba(255,255,255,0.2)', borderRadius: '8px' }}>
                                            <p style={{ fontSize: '0.9rem', marginBottom: '0.5rem' }}><strong>Metrics:</strong></p>
                                            <p style={{ fontSize: '0.85rem' }}>Impressions: {workflowData.bestPost.metrics?.impressions || 0}</p>
                                            <p style={{ fontSize: '0.85rem' }}>Likes: {workflowData.bestPost.metrics?.likes || 0}</p>
                                            <p style={{ fontSize: '0.85rem' }}>Comments: {workflowData.bestPost.metrics?.comments || 0}</p>
                                            <p style={{ fontSize: '0.85rem' }}>Shares: {workflowData.bestPost.metrics?.shares || 0}</p>
                                        </div>
                                        {workflowData.bestPost.needsScreenshot && (
                                            <div style={{ marginTop: '1rem' }}>
                                                <label style={{
                                                    display: 'block',
                                                    padding: '1rem',
                                                    background: 'rgba(255,255,255,0.3)',
                                                    borderRadius: '8px',
                                                    cursor: 'pointer',
                                                    textAlign: 'center',
                                                    transition: 'background 0.2s'
                                                }}
                                                    onMouseEnter={(e) => e.target.style.background = 'rgba(255,255,255,0.4)'}
                                                    onMouseLeave={(e) => e.target.style.background = 'rgba(255,255,255,0.3)'}
                                                >
                                                    Upload Screenshot
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        style={{ display: 'none' }}
                                                        onChange={(e) => handleScreenshotUpload('best', e.target.files[0])}
                                                    />
                                                </label>
                                                {bestScreenshot && (
                                                    <p style={{ marginTop: '0.5rem', fontSize: '0.85rem' }}>Uploaded: {bestScreenshot.name}</p>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Worst Post */}
                                {workflowData.worstPost && (
                                    <div style={{
                                        background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                                        borderRadius: '12px',
                                        padding: '1.5rem',
                                        color: 'white'
                                    }}>
                                        <h4 style={{ fontSize: '1.2rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            Needs Improvement
                                        </h4>
                                        <p style={{ marginBottom: '0.5rem' }}><strong>Topic:</strong> {workflowData.worstPost.topic}</p>
                                        <p style={{ marginBottom: '0.5rem' }}><strong>Date:</strong> {new Date(workflowData.worstPost.postedAt).toLocaleDateString()}</p>
                                        <p style={{ marginBottom: '0.5rem' }}><strong>Engagement Rate:</strong> {workflowData.worstPost.engagementRate?.toFixed(2)}%</p>
                                        <div style={{ marginTop: '1rem', padding: '1rem', background: 'rgba(255,255,255,0.2)', borderRadius: '8px' }}>
                                            <p style={{ fontSize: '0.9rem', marginBottom: '0.5rem' }}><strong>Metrics:</strong></p>
                                            <p style={{ fontSize: '0.85rem' }}>Impressions: {workflowData.worstPost.metrics?.impressions || 0}</p>
                                            <p style={{ fontSize: '0.85rem' }}>Likes: {workflowData.worstPost.metrics?.likes || 0}</p>
                                            <p style={{ fontSize: '0.85rem' }}>Comments: {workflowData.worstPost.metrics?.comments || 0}</p>
                                            <p style={{ fontSize: '0.85rem' }}>Shares: {workflowData.worstPost.metrics?.shares || 0}</p>
                                        </div>
                                        {workflowData.worstPost.needsScreenshot && (
                                            <div style={{ marginTop: '1rem' }}>
                                                <label style={{
                                                    display: 'block',
                                                    padding: '1rem',
                                                    background: 'rgba(255,255,255,0.3)',
                                                    borderRadius: '8px',
                                                    cursor: 'pointer',
                                                    textAlign: 'center',
                                                    transition: 'background 0.2s'
                                                }}
                                                    onMouseEnter={(e) => e.target.style.background = 'rgba(255,255,255,0.4)'}
                                                    onMouseLeave={(e) => e.target.style.background = 'rgba(255,255,255,0.3)'}
                                                >
                                                    Upload Screenshot
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        style={{ display: 'none' }}
                                                        onChange={(e) => handleScreenshotUpload('worst', e.target.files[0])}
                                                    />
                                                </label>
                                                {worstScreenshot && (
                                                    <p style={{ marginTop: '0.5rem', fontSize: '0.85rem' }}>Uploaded: {worstScreenshot.name}</p>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Compare Button */}
                            {bestScreenshot && worstScreenshot && (
                                <div style={{ textAlign: 'center', marginTop: '2rem' }}>
                                    <button
                                        onClick={comparePostsWithScreenshots}
                                        disabled={isComparing}
                                        style={{
                                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                            color: 'white',
                                            padding: '1rem 2rem',
                                            fontSize: '1.1rem',
                                            borderRadius: '12px',
                                            border: 'none',
                                            cursor: isComparing ? 'not-allowed' : 'pointer',
                                            opacity: isComparing ? 0.5 : 1,
                                            fontWeight: '600',
                                            transition: 'transform 0.2s',
                                        }}
                                        onMouseEnter={(e) => !isComparing && (e.target.style.transform = 'scale(1.05)')}
                                        onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                                    >
                                        {isComparing ? 'Comparing...' : 'Compare Posts'}
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Comparison Results */}
                    {comparisonData && (
                        <div style={{
                            background: 'var(--card-bg)',
                            borderRadius: '16px',
                            padding: '2rem',
                            marginBottom: '2rem',
                            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                        }}>
                            <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <span>Growth Suggestions</span>
                            </h3>

                            {/* Comparison Summary */}
                            {comparisonData.comparison && (
                                <div style={{ marginBottom: '2rem' }}>
                                    <h4 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Comparison Analysis</h4>

                                    {comparisonData.comparison.strengths && (
                                        <div style={{ marginBottom: '1rem', padding: '1rem', background: '#10b98120', borderRadius: '8px', borderLeft: '4px solid #10b981' }}>
                                            <p style={{ fontWeight: '600', marginBottom: '0.5rem', color: '#10b981' }}>Strengths of Best Post:</p>
                                            <ul style={{ marginLeft: '1.5rem' }}>
                                                {comparisonData.comparison.strengths.map((strength, idx) => (
                                                    <li key={idx} style={{ marginBottom: '0.25rem' }}>{strength}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {comparisonData.comparison.weaknesses && (
                                        <div style={{ marginBottom: '1rem', padding: '1rem', background: '#ef444420', borderRadius: '8px', borderLeft: '4px solid #ef4444' }}>
                                            <p style={{ fontWeight: '600', marginBottom: '0.5rem', color: '#ef4444' }}>Weaknesses of Worst Post:</p>
                                            <ul style={{ marginLeft: '1.5rem' }}>
                                                {comparisonData.comparison.weaknesses.map((weakness, idx) => (
                                                    <li key={idx} style={{ marginBottom: '0.25rem' }}>{weakness}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {comparisonData.comparison.keyDifferences && (
                                        <div style={{ marginBottom: '1rem', padding: '1rem', background: '#6366f120', borderRadius: '8px', borderLeft: '4px solid #6366f1' }}>
                                            <p style={{ fontWeight: '600', marginBottom: '0.5rem', color: '#6366f1' }}>Key Differences:</p>
                                            <ul style={{ marginLeft: '1.5rem' }}>
                                                {comparisonData.comparison.keyDifferences.map((diff, idx) => (
                                                    <li key={idx} style={{ marginBottom: '0.25rem' }}>{diff}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Improvement Suggestions */}
                            {comparisonData.suggestions && comparisonData.suggestions.length > 0 && (
                                <div style={{ marginBottom: '2rem' }}>
                                    <h4 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Actionable Improvements</h4>
                                    <div style={{ display: 'grid', gap: '1rem' }}>
                                        {comparisonData.suggestions.map((suggestion, idx) => (
                                            <div key={idx} style={{
                                                padding: '1.5rem',
                                                background: 'var(--bg-secondary)',
                                                borderRadius: '12px',
                                                borderLeft: '4px solid #667eea'
                                            }}>
                                                <h5 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: '#667eea' }}>
                                                    {suggestion.category}
                                                </h5>
                                                <p style={{ marginBottom: '0.5rem' }}>{suggestion.suggestion}</p>
                                                {suggestion.example && (
                                                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                                                        Example: {suggestion.example}
                                                    </p>
                                                )}
                                                {suggestion.expectedImpact && (
                                                    <p style={{ fontSize: '0.85rem', color: '#10b981', marginTop: '0.5rem' }}>
                                                        Impact: {suggestion.expectedImpact}
                                                    </p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Action Plan */}
                            {comparisonData.actionPlan && (
                                <div>
                                    <h4 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Action Plan</h4>
                                    {comparisonData.actionPlan.immediate && (
                                        <div style={{ marginBottom: '1rem' }}>
                                            <p style={{ fontWeight: '600', marginBottom: '0.5rem' }}>Immediate Actions:</p>
                                            <ul style={{ marginLeft: '1.5rem' }}>
                                                {comparisonData.actionPlan.immediate.map((action, idx) => (
                                                    <li key={idx} style={{ marginBottom: '0.25rem' }}>{action}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                    {comparisonData.actionPlan.shortTerm && (
                                        <div style={{ marginBottom: '1rem' }}>
                                            <p style={{ fontWeight: '600', marginBottom: '0.5rem' }}>Short-term (1-2 weeks):</p>
                                            <ul style={{ marginLeft: '1.5rem' }}>
                                                {comparisonData.actionPlan.shortTerm.map((action, idx) => (
                                                    <li key={idx} style={{ marginBottom: '0.25rem' }}>{action}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                    {comparisonData.actionPlan.longTerm && (
                                        <div>
                                            <p style={{ fontWeight: '600', marginBottom: '0.5rem' }}>Long-term (1+ months):</p>
                                            <ul style={{ marginLeft: '1.5rem' }}>
                                                {comparisonData.actionPlan.longTerm.map((action, idx) => (
                                                    <li key={idx} style={{ marginBottom: '0.25rem' }}>{action}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default IntelligentWorkflow;
