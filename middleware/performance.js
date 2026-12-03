// Performance monitoring middleware
const performanceMonitor = () => {
  const metrics = {
    requests: {
      total: 0,
      success: 0,
      errors: 0,
      by_status: {}
    },
    response_times: [],
    endpoints: new Map()
  };

  // Middleware function
  return (req, res, next) => {
    const startTime = Date.now();
    
    // Capture response finish
    res.on('finish', () => {
      const duration = Date.now() - startTime;
      const endpoint = `${req.method} ${req.route?.path || req.path}`;
      
      // Update metrics
      metrics.requests.total++;
      if (res.statusCode >= 200 && res.statusCode < 400) {
        metrics.requests.success++;
      } else if (res.statusCode >= 400) {
        metrics.requests.errors++;
      }
      
      // Track by status code
      metrics.requests.by_status[res.statusCode] = 
        (metrics.requests.by_status[res.statusCode] || 0) + 1;
      
      // Track response times (keep last 1000)
      metrics.response_times.push(duration);
      if (metrics.response_times.length > 1000) {
        metrics.response_times.shift();
      }
      
      // Track per endpoint
      if (!metrics.endpoints.has(endpoint)) {
        metrics.endpoints.set(endpoint, {
          count: 0,
          total_time: 0,
          min: Infinity,
          max: 0
        });
      }
      const endpointStats = metrics.endpoints.get(endpoint);
      endpointStats.count++;
      endpointStats.total_time += duration;
      endpointStats.min = Math.min(endpointStats.min, duration);
      endpointStats.max = Math.max(endpointStats.max, duration);
      
      // Log slow requests (> 1s)
      if (duration > 1000) {
        console.warn(`[Performance] Slow request: ${endpoint} took ${duration}ms`);
      }
    });
    
    next();
  };
};

// Get performance statistics
const getPerformanceStats = (metrics) => {
  const responseTimes = metrics.response_times;
  const sorted = [...responseTimes].sort((a, b) => a - b);
  
  const avg = responseTimes.length > 0
    ? responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length
    : 0;
  
  const p50 = sorted[Math.floor(sorted.length * 0.5)] || 0;
  const p95 = sorted[Math.floor(sorted.length * 0.95)] || 0;
  const p99 = sorted[Math.floor(sorted.length * 0.99)] || 0;
  
  // Top slowest endpoints
  const endpointStats = Array.from(metrics.endpoints.entries())
    .map(([endpoint, stats]) => ({
      endpoint,
      count: stats.count,
      avg: stats.total_time / stats.count,
      min: stats.min,
      max: stats.max
    }))
    .sort((a, b) => b.avg - a.avg)
    .slice(0, 10);
  
  return {
    requests: metrics.requests,
    response_times: {
      avg: Math.round(avg),
      p50: Math.round(p50),
      p95: Math.round(p95),
      p99: Math.round(p99),
      samples: responseTimes.length
    },
    slowest_endpoints: endpointStats
  };
};

module.exports = { performanceMonitor, getPerformanceStats };
