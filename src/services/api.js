const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

/**
 * Create a new schedule with topics
 */
export const createSchedule = async (audience, topics) => {
    const response = await fetch(`${API_URL}/schedules`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ audience, topics })
    });

    if (!response.ok) {
        throw new Error('Failed to create schedule');
    }

    return await response.json();
};

/**
 * Get a schedule by ID
 */
export const getSchedule = async (id) => {
    const response = await fetch(`${API_URL}/schedules/${id}`);

    if (!response.ok) {
        throw new Error('Failed to fetch schedule');
    }

    return await response.json();
};

/**
 * Update schedule topics
 */
export const updateSchedule = async (id, topics) => {
    const response = await fetch(`${API_URL}/schedules/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topics })
    });

    if (!response.ok) {
        throw new Error('Failed to update schedule');
    }

    return await response.json();
};

/**
 * Generate post draft
 */
export const generatePostDraft = async (postId, context, postType) => {
    const response = await fetch(`${API_URL}/posts/${postId}/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ context, postType })
    });

    if (!response.ok) {
        throw new Error('Failed to generate post');
    }

    return await response.json();
};

/**
 * Refine post draft
 */
export const refinePost = async (postId, instruction) => {
    const response = await fetch(`${API_URL}/posts/${postId}/refine`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ instruction })
    });

    if (!response.ok) {
        throw new Error('Failed to refine post');
    }

    return await response.json();
};

/**
 * Update post content
 */
export const updatePost = async (postId, draftContent, graphicIdea) => {
    const response = await fetch(`${API_URL}/posts/${postId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ draftContent, graphicIdea })
    });

    if (!response.ok) {
        throw new Error('Failed to update post');
    }

    return await response.json();
};

// Analytics API
export const upsertPostAnalytics = async (postId, metricsData) => {
    const response = await fetch(`${API_URL}/analytics/${postId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(metricsData)
    });
    if (!response.ok) throw new Error('Failed to upsert analytics');
    return await response.json();
};

export const getPostAnalytics = async (postId) => {
    const response = await fetch(`${API_URL}/analytics/${postId}`);
    if (!response.ok) throw new Error('Failed to get analytics');
    return await response.json();
};

export const getAnalyticsByRange = async (startDate, endDate) => {
    const response = await fetch(`${API_URL}/analytics/range?startDate=${startDate}&endDate=${endDate}`);
    if (!response.ok) throw new Error('Failed to get analytics by range');
    return await response.json();
};

export const analyzePerformance = async (data) => {
    const response = await fetch(`${API_URL}/analytics/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error('Failed to analyze performance');
    return await response.json();
};

export const analyzeUploadedData = async (data) => {
    const response = await fetch(`${API_URL}/analytics/analyze-uploaded`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data })
    });
    if (!response.ok) throw new Error('Failed to analyze uploaded data');
    return await response.json();
};

export const getAnalyticsReports = async () => {
    const response = await fetch(`${API_URL}/analytics/reports`);
    if (!response.ok) throw new Error('Failed to get reports');
    return await response.json();
};

export const getAnalyticsReport = async (id) => {
    const response = await fetch(`${API_URL}/analytics/reports/${id}`);
    if (!response.ok) throw new Error('Failed to get report');
    return await response.json();
};

export const getEnhancedAnalytics = async (startDate, endDate) => {
    const response = await fetch(`${API_URL}/analytics/enhanced?startDate=${startDate}&endDate=${endDate}`);
    if (!response.ok) throw new Error('Failed to get enhanced analytics');
    return await response.json();
};


/**
 * Analyze LinkedIn screenshot using Google Vision API
 */
export const analyzeScreenshot = async (imageFile) => {
    const formData = new FormData();
    formData.append('image', imageFile);

    const response = await fetch(`${API_URL}/analytics/screenshot`, {
        method: 'POST',
        body: formData
    });

    if (!response.ok) {
        throw new Error('Failed to analyze screenshot');
    }

    return await response.json();
};

/**
 * Analyze post content using Google NLP and AI
 */
export const analyzeContent = async (content) => {
    const response = await fetch(`${API_URL}/analytics/content`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content })
    });

    if (!response.ok) {
        throw new Error('Failed to analyze content');
    }

    return await response.json();
};

/**
 * Run intelligent analytics workflow
 */
export const runIntelligentWorkflow = async (data) => {
    const response = await fetch(`${API_URL}/analytics/intelligent-workflow`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });

    if (!response.ok) {
        throw new Error('Failed to run intelligent workflow');
    }

    return await response.json();
};

/**
 * Compare posts with screenshots
 */
export const comparePostsWithScreenshots = async (formData) => {
    const response = await fetch(`${API_URL}/analytics/compare-posts`, {
        method: 'POST',
        body: formData
    });

    if (!response.ok) {
        throw new Error('Failed to compare posts');
    }

    return await response.json();
};

/**
 * Repurpose post for another platform
 */
export const repurposePost = async (postId, platform) => {
    const response = await fetch(`${API_URL}/posts/${postId}/repurpose`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform })
    });

    if (!response.ok) {
        throw new Error('Failed to repurpose post');
    }

    return await response.json();
};

/**
 * Generate graphic idea
 */
export const generateGraphic = async (postId, platform) => {
    const response = await fetch(`${API_URL}/posts/${postId}/graphic`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform })
    });

    if (!response.ok) {
        throw new Error('Failed to generate graphic');
    }

    return await response.json();
};

export const comparePlatforms = async (topic) => {
    const response = await fetch(`${API_URL}/analytics/compare`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic })
    });
    if (!response.ok) throw new Error('Failed to compare platforms');
    return await response.json();
};

export const predictPerformance = async (content, platform) => {
    const response = await fetch(`${API_URL}/analytics/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, platform })
    });
    if (!response.ok) throw new Error('Failed to predict performance');
    return await response.json();
};

export const analyzeVideoMetrics = async (metrics) => {
    // Simulate API delay
    await new Promise(r => setTimeout(r, 1000));

    return {
        suggestions: [
            { platform: 'TikTok', tip: '⚠️ Hook drop-off at 3s. Start with action immediately.' },
            { platform: 'Instagram', tip: 'ℹ️ Good retention. Add "Save this" call-to-action.' },
            { platform: 'YouTube', tip: '✅ Excellence pace. Consider a subscriber prompt at 45s.' }
        ]
    };
};

export const identifyContentGaps = async (topics) => {
    const response = await fetch(`${API_URL}/analytics/content-gaps`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topics })
    });
    if (!response.ok) throw new Error('Failed to identify content gaps');
    return await response.json();
};

export const analyzePerformanceExtremes = async (data) => {
    const response = await fetch(`${API_URL}/analytics/performance-extremes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error('Failed to analyze performance extremes');
    return await response.json();
};

/**
 * Generate a targeted post for a specific topic (e.g., from content gaps)
 */
export const generateTargetedPost = async (topic, context, type = 'Educational') => {
    const response = await fetch(`${API_URL}/posts/generate-targeted`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, context, type })
    });
    if (!response.ok) throw new Error('Failed to generate targeted post');
    return await response.json();
};
