// ============================================================
// ODGJ STREET COFFEE — Server utama
// Menyajikan halaman statis (public/) + API ke PostgreSQL
// Jalankan: npm start  →  http://localhost:3000
// ============================================================

require('dotenv').config();
const path = require('path');
const http = require('http');
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');

const pool = require('./config/db');
const { initCache, cacheStats } = require('./config/cache');
const { swaggerSpec } = require('./config/swagger');
const swaggerUi = require('swagger-ui-express');
const menuRoutes = require('./routes/menu');
const orderRoutes = require('./routes/orders');
const authRoutes = require('./routes/auth');
const paymentRoutes = require('./routes/payments');
const reservationRoutes = require('./routes/reservations');
const reportRoutes = require('./routes/reports');
const tableRoutes = require('./routes/tables');
const timeslotRoutes = require('./routes/timeslots');
const inventoryRoutes = require('./routes/inventory');
const accountingRoutes = require('./routes/accounting');
const shiftRoutes = require('./routes/shifts');
const { authenticate, optionalAuth } = require('./middleware/auth');
const { initSocket } = require('./realtime/socket');
const { requestLogger } = require('./middleware/logger');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');
const { performanceMonitor, getPerformanceStats } = require('./middleware/performance');

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Buat HTTP server terpisah agar bisa di-attach Socket.io
const server = http.createServer(app);

// Performance monitoring
const perfMonitor = performanceMonitor();
const perfMetrics = {
  requests: { total: 0, success: 0, errors: 0, by_status: {} },
  response_times: [],
  endpoints: new Map()
};

// Request logging
const loggers = requestLogger(process.env.NODE_ENV);
if (Array.isArray(loggers)) {
  loggers.forEach(logger => app.use(logger));
} else {
  app.use(loggers);
}

// Performance monitoring middleware
app.use((req, res, next) => {
  const startTime = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const endpoint = `${req.method} ${req.route?.path || req.path}`;
    
    perfMetrics.requests.total++;
    if (res.statusCode >= 200 && res.statusCode < 400) {
      perfMetrics.requests.success++;
    } else if (res.statusCode >= 400) {
      perfMetrics.requests.errors++;
    }
    
    perfMetrics.requests.by_status[res.statusCode] = 
      (perfMetrics.requests.by_status[res.statusCode] || 0) + 1;
    
    perfMetrics.response_times.push(duration);
    if (perfMetrics.response_times.length > 1000) {
      perfMetrics.response_times.shift();
    }
    
    if (!perfMetrics.endpoints.has(endpoint)) {
      perfMetrics.endpoints.set(endpoint, {
        count: 0, total_time: 0, min: Infinity, max: 0
      });
    }
    const endpointStats = perfMetrics.endpoints.get(endpoint);
    endpointStats.count++;
    endpointStats.total_time += duration;
    endpointStats.min = Math.min(endpointStats.min, duration);
    endpointStats.max = Math.max(endpointStats.max, duration);
    
    if (duration > 1000) {
      console.warn(`[Performance] ⚠️  Slow request: ${endpoint} took ${duration}ms`);
    }
  });
  
  next();
});

// CORS configuration
const corsOptions = {
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true,
  optionsSuccessStatus: 200,
  maxAge: 86400 // 24 hours
};
app.use(cors(corsOptions));

// Security headers with helmet
const forceHttps = process.env.FORCE_HTTPS === 'true';
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      imgSrc: ["'self'", 'data:', 'https:'],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", 'https://cdn.socket.io', 'https://cdn.jsdelivr.net'],
      // Izinkan inline event handler (onclick/onerror) — konsisten dengan scriptSrc 'unsafe-inline'
      scriptSrcAttr: ["'unsafe-inline'"],
      connectSrc: ["'self'", 'ws:', 'wss:'],
      frameSrc: ["'self'", 'https://maps.google.com', 'https://www.google.com'],
      // Jangan paksa upgrade ke HTTPS jika server masih berjalan lewat HTTP lokal/LAN
      upgradeInsecureRequests: forceHttps ? [] : null,
    }
  },
  crossOriginEmbedderPolicy: false, // Allow cross-origin for PWA
  crossOriginOpenerPolicy: forceHttps ? { policy: 'same-origin' } : false,
  hsts: forceHttps ? {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  } : false,
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' }
}));
// Body parser dengan limit untuk keamanan
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// ── Rate Limiting dengan konfigurasi dari env ──
const rateLimitStore = new Map();
const RATE_LIMIT_WINDOW_MS = Number(process.env.RATE_LIMIT_WINDOW_MS) || 60 * 1000;
const RATE_LIMIT_MAX = Number(process.env.RATE_LIMIT_MAX) || 60;
const RATE_LIMIT_MAX_ENTRIES = 100000; // Prevent memory leak

app.use('/api/', (req, res, next) => {
  const ip = req.ip || req.socket?.remoteAddress || 'unknown';
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;

  if (!rateLimitStore.has(ip)) {
    // LRU eviction if store too large
    if (rateLimitStore.size >= RATE_LIMIT_MAX_ENTRIES) {
      const firstKey = rateLimitStore.keys().next().value;
      rateLimitStore.delete(firstKey);
    }
    rateLimitStore.set(ip, []);
  }

  const timestamps = rateLimitStore.get(ip).filter(ts => ts > windowStart);
  timestamps.push(now);
  rateLimitStore.set(ip, timestamps);

  if (timestamps.length > RATE_LIMIT_MAX) {
    return res.status(429).json({ error: `Terlalu banyak request. Coba lagi dalam ${Math.ceil(RATE_LIMIT_WINDOW_MS / 1000)} detik.` });
  }

  res.setHeader('X-RateLimit-Limit', RATE_LIMIT_MAX);
  res.setHeader('X-RateLimit-Remaining', RATE_LIMIT_MAX - timestamps.length);
  next();
});

// Bersihkan entry rate-limit kedaluwarsa tiap 5 menit (hindari memori bocor)
setInterval(() => {
  const cutoff = Date.now() - RATE_LIMIT_WINDOW_MS;
  for (const [ip, ts] of rateLimitStore) {
    const fresh = ts.filter(t => t > cutoff);
    if (fresh.length) rateLimitStore.set(ip, fresh);
    else rateLimitStore.delete(ip);
  }
}, 5 * 60 * 1000).unref?.();

// ── Validasi env saat boot (fail-soft: warning, bukan crash) ──
(function validateEnv() {
  const warn = (m) => console.warn(`[env] ⚠️  ${m}`);
  const info = (m) => console.log(`[env] ℹ️  ${m}`);
  
  // Security checks
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32 || process.env.JWT_SECRET.startsWith('ganti-')) {
    warn('JWT_SECRET lemah/default — set minimal 32 karakter acak di produksi.');
  }
  
  // Environment mode
  const nodeEnv = process.env.NODE_ENV || 'development';
  info(`Running in ${nodeEnv} mode`);
  
  // Payment gateway
  if (process.env.PAYMENTS_MOCK === 'true') {
    info('PAYMENTS_MOCK=true — QRIS berjalan simulasi (oke untuk dev).');
  } else if (!process.env.MIDTRANS_SERVER_KEY || process.env.MIDTRANS_SERVER_KEY.startsWith('SB-')) {
    warn('Midtrans masih sandbox key — ganti dengan production key untuk live.');
  }
  
  // WhatsApp integration
  if (!process.env.WA_API_URL || !process.env.WA_API_KEY) {
    info('WA provider belum diset — reminder berjalan mode mock (log).');
  }
  
  // Cache layer
  if (!process.env.REDIS_URL) {
    info('REDIS_URL kosong — cache pakai memory.');
  }
  
  // CORS configuration
  if (nodeEnv === 'production' && process.env.CORS_ORIGIN === '*') {
    warn('CORS_ORIGIN=* di production — sebaiknya set domain spesifik.');
  }
})();

// Folder halaman depan (HTML/CSS/JS)
app.use(express.static(path.join(__dirname, 'public')));

// Clean URLs
app.get('/admin', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'admin.html')));
app.get('/checkin', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'checkin.html')));
app.get('/reserve', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'reserve.html')));

// Auth routes (public)
app.use('/api/auth', authRoutes);

// Public menu (customers can browse without login)
app.use('/api/menu', optionalAuth, menuRoutes);

// Orders: public for customer ordering, protected for staff dashboard
app.use('/api/orders', orderRoutes);

// Reservasi: booking meja + pembayaran DP
app.use('/api/reservations', reservationRoutes);

// Payments: webhook public, create/status protected
app.use('/api/payments', paymentRoutes);

// Reports
app.use('/api/reports', reportRoutes);

// Tables (CRUD meja)
app.use('/api/tables', tableRoutes);

// Slot waktu reservasi (ketersediaan publik + CRUD staf)
app.use('/api/timeslots', timeslotRoutes);

// Inventori (UC-401..405), Akuntansi (UC-501..504), Shift (UC-204)
app.use('/api/inventory', inventoryRoutes);
app.use('/api/accounting', accountingRoutes);
app.use('/api/shifts', shiftRoutes);

// Health check dengan informasi detail + performance metrics
app.get('/api/health', async (_req, res) => {
  try {
    const dbStart = Date.now();
    const result = await pool.query('SELECT NOW() AS now, version() AS version');
    const dbLatency = Date.now() - dbStart;
    
    // Calculate performance stats
    const responseTimes = perfMetrics.response_times;
    const sorted = [...responseTimes].sort((a, b) => a - b);
    const avg = responseTimes.length > 0
      ? responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length
      : 0;
    const p95 = sorted[Math.floor(sorted.length * 0.95)] || 0;
    
    const health = {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: '2.0.0',
      phase: 'production-ready',
      database: {
        connected: true,
        serverTime: result.rows[0].now,
        version: result.rows[0].version.split(' ')[1],
        latency: `${dbLatency}ms`
      },
      cache: cacheStats(),
      memory: {
        used: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB`,
        total: `${Math.round(process.memoryUsage().heapTotal / 1024 / 1024)}MB`,
        rss: `${Math.round(process.memoryUsage().rss / 1024 / 1024)}MB`
      },
      performance: {
        requests: perfMetrics.requests,
        response_time: {
          avg: `${Math.round(avg)}ms`,
          p95: `${Math.round(p95)}ms`
        }
      },
      environment: process.env.NODE_ENV || 'development'
    };
    
    res.json(health);
  } catch (err) {
    res.status(503).json({ 
      status: 'error', 
      timestamp: new Date().toISOString(),
      detail: err.message,
      database: { connected: false }
    });
  }
});

// Performance metrics endpoint (protected)
app.get('/api/metrics', authenticate, (_req, res) => {
  const responseTimes = perfMetrics.response_times;
  const sorted = [...responseTimes].sort((a, b) => a - b);
  
  const stats = {
    requests: perfMetrics.requests,
    response_times: {
      avg: responseTimes.length > 0
        ? Math.round(responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length)
        : 0,
      p50: Math.round(sorted[Math.floor(sorted.length * 0.5)] || 0),
      p95: Math.round(sorted[Math.floor(sorted.length * 0.95)] || 0),
      p99: Math.round(sorted[Math.floor(sorted.length * 0.99)] || 0),
      samples: responseTimes.length
    },
    slowest_endpoints: Array.from(perfMetrics.endpoints.entries())
      .map(([endpoint, stats]) => ({
        endpoint,
        count: stats.count,
        avg: Math.round(stats.total_time / stats.count),
        min: stats.min === Infinity ? 0 : stats.min,
        max: stats.max
      }))
      .sort((a, b) => b.avg - a.avg)
      .slice(0, 10)
  };
  
  res.json(stats);
});

// API Documentation (Swagger UI) - public for development
app.get('/api/docs', (_req, res) => {
  res.json({
    title: 'ODGJ Street Coffee API',
    version: '2.0.0',
    description: 'Complete F&B Management System API documentation',
    swagger_ui: '/api-docs',
    openapi_json: '/api/docs-json',
    endpoints: {
      authentication: ['POST /api/auth/login', 'POST /api/auth/logout', 'POST /api/auth/refresh', 'GET /api/auth/me'],
      menu: ['GET /api/menu', 'GET /api/menu/:id'],
      orders: ['POST /api/orders', 'GET /api/orders', 'GET /api/orders/:id', 'PATCH /api/orders/:id', 'GET /api/orders/live-queue'],
      payments: ['POST /api/payments/create', 'POST /api/payments/cash', 'POST /api/payments/webhook'],
      reservations: ['POST /api/reservations', 'GET /api/reservations'],
      inventory: ['GET /api/inventory/ingredients', 'GET /api/inventory/bom'],
      accounting: ['GET /api/accounting/coa', 'GET /api/accounting/profit-loss'],
      shifts: ['POST /api/shifts/open', 'POST /api/shifts/:id/close'],
      reports: ['GET /api/reports/daily'],
      system: ['GET /api/health', 'GET /api/metrics']
    }
  });
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  explorer: true,
  customCss: '.swagger-ui .topbar { background-color: #2c3e50; }',
  customSiteTitle: 'ODGJ Street Coffee API Docs'
}));

app.get('/api/docs-json', (_req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

// Initialize Socket.io
initSocket(server);

// Wire event lintas modul: OrderPaid → stok + jurnal (UC-403/502)
require('./services').wireDomainEvents();
initCache().catch(() => {});

// Scheduler reminder H-1/H-2 (non-blocking)
require('./services/reminderService').startReminderScheduler();

// Error handlers (must be last!)
app.use(notFoundHandler);
app.use(errorHandler);

server.listen(PORT, '0.0.0.0', () => {
  console.log('');
  console.log('╔══════════════════════════════════════════════════════════╗');
  console.log('║       🚀  ODGJ Street Coffee v2.0 - Ready!            ║');
  console.log('╚══════════════════════════════════════════════════════════╝');
  console.log('');
  console.log(`  📍  Local:          http://localhost:${PORT}`);
  console.log(`  📱  Customer Menu:  http://localhost:${PORT}/`);
  console.log(`  👨‍💼  Admin Dashboard: http://localhost:${PORT}/admin`);
  console.log(`  🍽️   Reservations:   http://localhost:${PORT}/reserve`);
  console.log(`  ✅  Check-in:       http://localhost:${PORT}/checkin`);
  console.log('');
  
  const os = require('os');
  const networkInterfaces = os.networkInterfaces();
  console.log('  🌐  Network Access:');
  Object.keys(networkInterfaces).forEach((iface) => {
    networkInterfaces[iface].forEach((addr) => {
      if (addr.family === 'IPv4' && !addr.internal) {
        console.log(`     → http://${addr.address}:${PORT}`);
      }
    });
  });
  
  console.log('');
  console.log(`  📊  Health Check:   http://localhost:${PORT}/api/health`);
  console.log(`  🔧  Environment:    ${process.env.NODE_ENV || 'development'}`);
  console.log('');
  console.log('  Press Ctrl+C to stop');
  console.log('');
});