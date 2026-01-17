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

