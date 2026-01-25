import NodeCache from 'node-cache';
import crypto from 'crypto';

/**
 * Cache Service
 * In-memory caching for API results to reduce redundant calls
 * Default TTL: 1 hour (3600 seconds)
 */

const cache = new NodeCache({
    stdTTL: 3600, // 1 hour default
    checkperiod: 600, // Check for expired keys every 10 minutes
    useClones: false, // Better performance, but be careful with object mutations
});

/**
 * Generate cache key from content
 * Uses MD5 hash to create consistent keys for same content
 */
export function getCacheKey(prefix, content) {
    const hash = crypto.createHash('md5').update(content).digest('hex');
    return `${prefix}:${hash}`;
}

/**
 * Get cached value
 */
export function getCached(key) {
    const value = cache.get(key);
    if (value !== undefined) {
        console.log(`✅ Cache HIT: ${key}`);
        return value;
    }
    console.log(`❌ Cache MISS: ${key}`);
    return null;
}

/**
 * Set cached value with optional TTL
 */
export function setCached(key, value, ttl = 3600) {
    cache.set(key, value, ttl);
    console.log(`💾 Cached: ${key} (TTL: ${ttl}s)`);
}

/**
 * Delete cached value
 */
export function deleteCached(key) {
    cache.del(key);
}

/**
 * Clear all cache
 */
export function clearCache() {
    cache.flushAll();
    console.log('🗑️  Cache cleared');
}

/**
 * Get cache statistics
 */
export function getCacheStats() {
    return cache.getStats();
}

export default {
    getCacheKey,
    getCached,
    setCached,
    deleteCached,
    clearCache,
    getCacheStats,
};
