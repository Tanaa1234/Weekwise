/**
 * Performance Monitoring Middleware
 * Tracks request duration and logs slow requests
 */

export function performanceMonitor(serviceName = 'API') {
    return (req, res, next) => {
        const start = Date.now();
        const path = req.path;
        const method = req.method;

        // Log when response finishes
        res.on('finish', () => {
            const duration = Date.now() - start;
            const statusCode = res.statusCode;

            // Color code based on duration
            let logLevel = 'info';
            let emoji = '✅';

            if (duration > 5000) {
                logLevel = 'error';
                emoji = '🔴';
            } else if (duration > 3000) {
                logLevel = 'warn';
                emoji = '⚠️';
            } else if (duration > 1000) {
                emoji = '🟡';
            }

            const logMessage = `${emoji} [${serviceName}] ${method} ${path} - ${duration}ms (${statusCode})`;

            if (logLevel === 'error') {
                console.error(logMessage);
            } else if (logLevel === 'warn') {
                console.warn(logMessage);
            } else {
                console.log(logMessage);
            }

            // Track metrics (can be sent to monitoring service)
            if (duration > 3000) {
                console.warn(`⚠️  SLOW REQUEST DETECTED: ${method} ${path} took ${duration}ms`);
                // TODO: Send to monitoring service (DataDog, New Relic, etc.)
            }
        });

        next();
    };
}

/**
 * Function-level performance tracker
 * Use this to wrap individual functions for timing
 */
export function trackPerformance(fn, name) {
    return async (...args) => {
        const start = Date.now();
        try {
            const result = await fn(...args);
            const duration = Date.now() - start;

            if (duration > 1000) {
                console.log(`⏱️  ${name} took ${duration}ms`);
            }

            return result;
        } catch (error) {
            const duration = Date.now() - start;
            console.error(`❌ ${name} failed after ${duration}ms:`, error.message);
            throw error;
        }
    };
}

/**
 * Cache performance statistics
 */
export function logCacheStats(cacheService) {
    setInterval(() => {
        const stats = cacheService.getCacheStats();
        const hitRate = stats.hits / (stats.hits + stats.misses) * 100 || 0;

        console.log(`📊 Cache Stats: ${stats.keys} keys, ${hitRate.toFixed(1)}% hit rate (${stats.hits} hits, ${stats.misses} misses)`);
    }, 300000); // Log every 5 minutes
}

export default {
    performanceMonitor,
    trackPerformance,
    logCacheStats,
};
