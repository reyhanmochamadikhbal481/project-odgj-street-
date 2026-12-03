# ODGJ Street Coffee v2.0 — Complete F&B Management System

Platform lengkap untuk coffee shop modern: **E-Menu PWA**, **POS Dashboard**, **Reservasi Meja**, 
**Manajemen Inventori**, dan **Akuntansi Terintegrasi** dengan **database PostgreSQL** dan **WebSocket realtime**.

![Version](https://img.shields.io/badge/version-2.0.0-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-green.svg)
![PostgreSQL](https://img.shields.io/badge/postgresql-13%2B-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

## ✨ Fitur Utama

### 🎯 Customer Experience
- 🎨 **PWA Modern** — Install ke layar utama, offline-ready, background sync
- 🖼️ **E-Menu Interaktif** — Kategori, search, populeritas, stok realtime
- 🥤 **Levelisasi Custom** — Gula & es (sedikit/normal/banyak)
- 📡 **Live Order Tracking** — WebSocket push notification status pesanan
- 🍽️ **Reservasi Meja** — Booking online dengan DP via QRIS/VA/E-Wallet
- 💬 **WhatsApp Integration** — Auto-reminder H-1/H-2, konfirmasi booking

### 👨‍💼 Staff & Management
- 👨‍🍳 **Dashboard Barista** — Kelola antrean realtime, update status instant
- 💰 **Shift & Cash Drawer** — Buka/tutup shift, rekonsiliasi kas otomatis
- 📊 **Inventori Lengkap** — Bahan baku, BOM/resep, PO/GRN, stock opname
- 💵 **Akuntansi PSAK** — COA, auto-jurnal, P&L, cash flow, neraca
- 📈 **Laporan & Analytics** — Daily report, HPP, laba kotor, export Excel/CSV
- 🔐 **RBAC** — Role-based access (Owner/Manager/Barista/Cashier)

### 🔧 Technical Excellence
- ⚡ **High Performance** — Redis cache, DB connection pooling, optimized queries
- 🔒 **Security First** — JWT auth, bcrypt, rate limiting, SQL injection prevention
- 🎯 **Event-Driven** — Domain events, loosely coupled modules
- 📱 **Multi-device** — Responsive, touch-optimized, thermal printer ready
- 🐳 **Docker Ready** — docker-compose.yml included
- 🔄 **Auto Backup** — WAL streaming, RPO < 5 min

## 📁 Struktur Project

```
odgj-street-coffee/
├── 📄 server.js                    # Entry point server Express
├── 📂 config/
│   ├── db.js                       # PostgreSQL pool + graceful shutdown
│   └── cache.js                    # Redis/Memory cache layer
├── 📂 routes/
│   ├── menu.js                     # API menu + kategori
│   ├── orders.js                   # API pesanan + tracking
│   ├── auth.js                     # Login/logout + JWT
│   ├── payments.js                 # QRIS/cash + webhook
│   ├── reservations.js             # Booking meja + DP
│   ├── tables.js                   # CRUD meja
│   ├── timeslots.js                # Slot waktu reservasi
│   ├── inventory.js                # Bahan, BOM, PO/GRN, opname
│   ├── accounting.js               # COA, jurnal, laporan keuangan
│   ├── shifts.js                   # Shift kasir + rekonsiliasi
│   └── reports.js                  # Daily reports + export
├── 📂 services/
│   ├── index.js                    # Event bus orchestration
│   ├── paymentService.js           # Midtrans integration
│   ├── inventoryService.js         # Auto stock decrement
│   ├── accountingService.js        # Auto jurnal dari events
│   └── reminderService.js          # WhatsApp H-1/H-2 scheduler
├── 📂 middleware/
│   └── auth.js                     # JWT verify + RBAC
├── 📂 realtime/
│   └── socket.js                   # Socket.io WebSocket server
├── 📂 events/
│   └── emitter.js                  # Domain event emitter
├── 📂 db/
│   ├── schema.sql                  # Database schema (idempotent)
│   └── seed.sql                    # Sample data
├── 📂 scripts/
│   ├── setup.js                    # DB init + migrations
│   ├── backup.js                   # WAL backup automation
│   ├── verify_phase2.js            # Test inventori + akuntansi
│   ├── verify_phase3.js            # Test payment + stock sync
│   └── verify_phase4.js            # Test reservasi + reminder
├── 📂 public/                      # Frontend PWA
│   ├── index.html                  # Customer menu
│   ├── admin.html                  # Staff dashboard
│   ├── reserve.html                # Booking page
│   ├── checkin.html                # Check-in kiosk
│   ├── manifest.json               # PWA manifest
│   ├── sw.js                       # Service worker
│   ├── offline.html                # Offline fallback
│   ├── 📂 css/                     # Styles
│   ├── 📂 js/                      # Client scripts
│   └── 📂 icons/                   # PWA icons
├── 📂 k8s/                         # Kubernetes configs (optional)
├── 🐳 docker-compose.yml           # PostgreSQL + Redis stack
├── 🐳 Dockerfile                   # App container
├── 📋 .env.example                 # Environment template
├── 📝 USE_CASES.md                 # Dokumentasi use cases
└── 🧪 test-*.js                    # Test suites
```

## 🚀 Quick Start

### Prerequisites
- Node.js ≥ 18.0.0
- PostgreSQL ≥ 13
- Redis (optional, akan fallback ke memory)

### Installation

```bash
# 1. Clone & install dependencies
git clone <repo-url>
cd odgj-street-coffee
npm install

# 2. Setup environment
cp .env.example .env
# Edit .env sesuai kebutuhan

# 3. Initialize database
npm run setup

# 4. Start server
npm start
```

### 🐳 Docker Compose (Recommended)

```bash
# Start PostgreSQL + Redis + App
docker compose up --build

# App akan berjalan di http://localhost:3000
```

### 📱 Access Points

| Endpoint | Deskripsi |
|----------|-----------|
| `http://localhost:3000/` | Customer menu (PWA) |
| `http://localhost:3000/admin` | Staff dashboard (login required) |
| `http://localhost:3000/reserve` | Booking meja (public) |
| `http://localhost:3000/checkin` | Check-in kiosk |
| `http://localhost:3000/api/health` | Health check & monitoring |

### 🧪 Testing

```bash
# Run all tests
npm test

# Run specific phase verification
npm run verify:phase2  # Inventory + Accounting
npm run verify:phase3  # Payment + Stock sync
npm run verify:phase4  # Reservation + Reminder

# Test with watch mode
npm run test:watch
```

## ⚙️ Configuration

### Environment Variables

Salin `.env.example` ke `.env` dan sesuaikan:

```bash
# Database
PGHOST=localhost
PGPORT=5432
PGDATABASE=odgj_street_coffee
PGUSER=postgres
PGPASSWORD=your-secure-password

# Server
PORT=3000
NODE_ENV=production
APP_BASE_URL=https://yourdomain.com

# Security
JWT_SECRET=generate-32-character-random-string-here
JWT_EXPIRES_IN=7d
CORS_ORIGIN=https://yourdomain.com
RATE_LIMIT_MAX=60
BCRYPT_ROUNDS=12

# Payment Gateway (Production)
MIDTRANS_SERVER_KEY=your-production-server-key
MIDTRANS_CLIENT_KEY=your-production-client-key
MIDTRANS_IS_PRODUCTION=true
PAYMENTS_MOCK=false

# Cache (Recommended for production)
REDIS_URL=redis://localhost:6379

# WhatsApp API
WA_API_URL=https://api.fonnte.com/send
WA_API_KEY=your-fonnte-token

# Performance Tuning
DB_POOL_MAX=20
DB_POOL_IDLE_TIMEOUT_MS=30000
```

### Production Checklist

- [ ] Generate secure `JWT_SECRET` (32+ characters)
- [ ] Set strong database password
- [ ] Configure specific `CORS_ORIGIN` (not *)
- [ ] Set `PAYMENTS_MOCK=false` & use real Midtrans keys
- [ ] Enable Redis for production cache
- [ ] Configure WhatsApp API for reminders
- [ ] Set up automated backup (cron: `*/5 * * * *`)
- [ ] Configure SSL/TLS certificate
- [ ] Set up monitoring (health check endpoint)
- [ ] Review rate limiting settings
- [ ] Enable database connection pooling
- [ ] Test disaster recovery procedures

### Performance Optimization

**Database Indexes:**
```sql
-- Already created in schema.sql
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created ON orders(created_at DESC);
CREATE INDEX idx_menu_items_category ON menu_items(category);
-- Add custom indexes as needed
```

**Redis Caching:**
- Menu items: 30s TTL
- Order queue: 10s TTL
- User sessions: 7d TTL

**Connection Pooling:**
- Default max: 20 connections
- Idle timeout: 30s
- Connection timeout: 2s

## 🔒 Security

### Authentication & Authorization

- **JWT-based authentication** dengan access + refresh tokens
- **Role-based access control (RBAC):**
  - `owner` — Full access
  - `manager` — Operations & reports
  - `barista` — Order processing
  - `cashier` — Payment & shift management

### Security Features

- ✅ Password hashing dengan bcrypt (configurable rounds)
- ✅ Rate limiting (configurable per endpoint)
- ✅ SQL injection prevention (parameterized queries)
- ✅ XSS protection
- ✅ CORS configuration
- ✅ Secure cookie handling
- ✅ Request size limits
- ✅ Input validation & sanitization
- ✅ Secure headers

### Best Practices

1. **Never commit `.env` file** — use `.env.example` as template
2. **Rotate JWT secrets** regularly in production
3. **Use HTTPS** in production (configure reverse proxy)
4. **Enable Redis** for session management
5. **Regular security updates** — `npm audit fix`
6. **Monitor logs** for suspicious activity
7. **Backup regularly** — automated via cron

## 📊 Monitoring & Logging

### Health Check Endpoint

```bash
curl http://localhost:3000/api/health
```

Response:
```json
{
  "status": "ok",
  "timestamp": "2026-11-06T02:20:24.869Z",
  "uptime": 3600,
  "version": "2.0.0",
  "phase": "production-ready",
  "database": {
    "connected": true,
    "serverTime": "2026-11-06T02:20:24.869Z",
    "version": "13.8",
    "latency": "5ms"
  },
  "cache": {
    "backend": "redis",
    "keys": 42
  },
  "memory": {
    "used": "125MB",
    "total": "256MB"
  },
  "environment": "production"
}
```

### Logs

- Server startup logs dengan network addresses
- Environment validation warnings
- Database connection status
- WebSocket connections
- Event bus activity (optional: `DEBUG_EVENTS=true`)

### Metrics to Monitor

- API response time (target: p95 < 200ms)
- Database query latency
- WebSocket push latency (< 500ms)
- Memory usage
- Active connections
- Order processing time
- Payment success rate
- Cache hit ratio

## 🔄 Backup & Recovery

### Automated Backup

```bash
# Manual backup
npm run backup

# Automated via cron (every 5 minutes)
*/5 * * * * cd /path/to/odgj-street-coffee && npm run backup >> /var/log/odgj-backup.log 2>&1
```

### Recovery

```bash
# Restore from backup
psql -U postgres -d odgj_street_coffee < backups/backup-YYYYMMDD-HHMMSS.sql
```

**Backup Strategy:**
- RPO (Recovery Point Objective): < 5 minutes
- RTO (Recovery Time Objective): < 30 minutes
- Retention: 30 days (configurable)
- Storage: Local + offsite recommended

## 🐳 Docker Deployment

### Using Docker Compose

```yaml
# docker-compose.yml
version: '3.8'
services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: odgj_street_coffee
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: secure-password
    volumes:
      - pgdata:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - PGHOST=postgres
      - REDIS_URL=redis://redis:6379
    depends_on:
      - postgres
      - redis

volumes:
  pgdata:
```

```bash
# Build & run
docker compose up --build -d

# View logs
docker compose logs -f app

# Stop
docker compose down
```

## 🚀 Production Deployment

### Recommended Stack

- **Web Server:** Nginx (reverse proxy + SSL termination)
- **App Server:** Node.js (PM2 process manager)
- **Database:** PostgreSQL 13+ (managed service recommended)
- **Cache:** Redis (managed service recommended)
- **Container:** Docker + Docker Compose or Kubernetes

### PM2 Process Manager

```bash
# Install PM2
npm install -g pm2

# Start app
pm2 start server.js --name odgj-coffee

# Cluster mode (4 instances)
pm2 start server.js -i 4 --name odgj-coffee

# Monitor
pm2 monit

# Logs
pm2 logs odgj-coffee

# Auto-restart on server reboot
pm2 startup
pm2 save
```

### Nginx Configuration

```nginx
server {
    listen 80;
    server_name yourdomain.com;
    
    # Redirect to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com;
    
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
    
    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    
    # Static files
    location /public {
        alias /path/to/odgj-street-coffee/public;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    
    # Proxy to Node.js
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
    
    # WebSocket support
    location /socket.io {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

## 🔌 API Reference

### Authentication
| Method | Endpoint | Auth | Deskripsi |
|--------|----------|------|-----------|
| POST | `/api/auth/register` | Public | Register user baru |
| POST | `/api/auth/login` | Public | Login (returns JWT) |
| POST | `/api/auth/logout` | Required | Logout & clear cookies |
| POST | `/api/auth/refresh` | Cookie | Refresh access token |
| GET | `/api/auth/me` | Required | Get current user info |

### Menu Management
| Method | Endpoint | Auth | Deskripsi |
|--------|----------|------|-----------|
| GET | `/api/menu` | Optional | List semua menu (cache 30s) |
| GET | `/api/menu/:id` | Optional | Detail satu item |
| POST | `/api/menu` | Manager+ | Tambah item baru |
| PATCH | `/api/menu/:id` | Manager+ | Update item |
| DELETE | `/api/menu/:id` | Manager+ | Hapus item |

### Orders & Queue
| Method | Endpoint | Auth | Deskripsi |
|--------|----------|------|-----------|
| POST | `/api/orders` | Public | Create order baru |
| GET | `/api/orders` | Barista+ | List orders (filter: status) |
| GET | `/api/orders/:id` | Public | Detail order + tracking |
| PATCH | `/api/orders/:id` | Barista+ | Update status |
| GET | `/api/orders/live-queue` | Public | Antrean realtime (fallback) |
| GET | `/api/orders/:id/receipt` | Barista+ | Print receipt 80mm HTML |

### Payments
| Method | Endpoint | Auth | Deskripsi |
|--------|----------|------|-----------|
| POST | `/api/payments/create` | Public | Generate QRIS/VA |
| POST | `/api/payments/mock-settle` | Dev | Simulasi settlement (mock) |
| POST | `/api/payments/cash` | Cashier+ | Cash payment |
| POST | `/api/payments/webhook` | Public | Midtrans callback |
| GET | `/api/payments/:orderId/status` | Public | Check status |

### Reservations
| Method | Endpoint | Auth | Deskripsi |
|--------|----------|------|-----------|
| POST | `/api/reservations` | Public | Book meja (guest) |
| GET | `/api/reservations` | Manager+ | List bookings |
| GET | `/api/reservations/:id` | Public | Detail booking |
| PATCH | `/api/reservations/:id` | Manager+ | Update/approve/cancel |
| POST | `/api/reservations/:id/checkin` | Staff+ | Check-in tamu |
| GET | `/api/reservations/reminders/preview` | Manager+ | Preview reminder |
| POST | `/api/reservations/reminders/trigger` | Manager+ | Manual trigger |

### Inventory
| Method | Endpoint | Auth | Deskripsi |
|--------|----------|------|-----------|
| GET/POST | `/api/inventory/ingredients` | Manager+ | CRUD bahan baku |
| GET/POST | `/api/inventory/bom` | Manager+ | Bill of Materials/Resep |
| GET/POST | `/api/inventory/purchase-orders` | Manager+ | PO supplier |
| POST | `/api/inventory/grn` | Staff+ | Goods Receipt Note |
| GET/POST | `/api/inventory/stock-opname` | Manager+ | Physical count + adjustment |
| GET | `/api/inventory/movements` | Manager+ | Stock movement history |

### Accounting
| Method | Endpoint | Auth | Deskripsi |
|--------|----------|------|-----------|
| GET/POST | `/api/accounting/coa` | Owner+ | Chart of Accounts |
| GET/POST | `/api/accounting/journals` | Manager+ | Manual journal entry |
| GET | `/api/accounting/journals/auto` | Manager+ | Auto-generated journals |
| GET | `/api/accounting/profit-loss` | Manager+ | P&L report (periode) |
| GET | `/api/accounting/cash-flow` | Manager+ | Cash flow statement |
| GET | `/api/accounting/balance-sheet` | Manager+ | Neraca |
| POST | `/api/accounting/period-close` | Owner | Lock periode |

### Reports
| Method | Endpoint | Auth | Deskripsi |
|--------|----------|------|-----------|
| GET | `/api/reports/daily` | Manager+ | Daily sales + HPP |
| GET | `/api/reports/daily.csv` | Manager+ | Export CSV |
| GET | `/api/reports/daily.xls` | Manager+ | Export Excel |

### Shifts & Cash Drawer
| Method | Endpoint | Auth | Deskripsi |
|--------|----------|------|-----------|
| POST | `/api/shifts/open` | Cashier+ | Buka shift + kas awal |
| POST | `/api/shifts/:id/cash` | Cashier+ | Catat transaksi cash |
| POST | `/api/shifts/:id/close` | Cashier+ | Tutup shift + rekonsiliasi |
| GET | `/api/shifts/:id/receipt` | Cashier+ | Print shift summary |

### Tables & Timeslots
| Method | Endpoint | Auth | Deskripsi |
|--------|----------|------|-----------|
| GET/POST | `/api/tables` | Manager+ | CRUD meja |
| GET | `/api/timeslots/availability` | Public | Cek slot tersedia |
| GET/POST | `/api/timeslots` | Manager+ | CRUD slot config |

### System
| Method | Endpoint | Auth | Deskripsi |
|--------|----------|------|-----------|
| GET | `/api/health` | Public | Health check + metrics |

### WebSocket Events

**Client → Server:**
- `auth` — Kirim JWT untuk authenticate connection
- `subscribe:order` — Subscribe order tracking

**Server → Client:**
- `order:tracking` — Update status pesanan
- `order:new` — Pesanan baru masuk (dashboard)
- `queue:update` — Update antrean global
- `stock:low` — Alert stok menipis
- `reservation:new` — Booking baru


## 📚 Documentation

- [USE_CASES.md](USE_CASES.md) — Detailed use case specifications
- [API Reference](#-api-reference) — Complete API documentation
- [Contributing Guide](#-contributing) — How to contribute
- [Changelog](#-changelog) — Version history

## 🤝 Contributing

We welcome contributions! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow existing code style and conventions
- Write meaningful commit messages
- Add tests for new features
- Update documentation as needed
- Run tests before submitting PR: `npm test`

## 📝 Changelog

### v2.0.0 (2026-11-06)

**🎉 Major Release — Production Ready**

#### ✨ New Features
- Complete inventory management system (ingredients, BOM, PO/GRN, stock opname)
- Full accounting module (COA PSAK, auto-journal, P&L, cash flow, balance sheet)
- Reservation system with online booking and DP payment
- WhatsApp reminder automation (H-1, H-2)
- Shift management & cash drawer reconciliation
- PWA with offline support and background sync
- Event-driven architecture with domain events
- Thermal printer receipt (80mm HTML)
- Export reports (CSV, Excel)

#### 🔒 Security Enhancements
- Updated all dependencies to latest versions
- Fixed security vulnerabilities (body-parser, qs)
- Enhanced JWT authentication with refresh tokens
- Configurable rate limiting
- Improved CORS configuration
- Secure environment variable handling

#### ⚡ Performance Improvements
- Upgraded to Express v5
- Updated Redis client to v6
- Database connection pooling optimization
- Query timeout protection
- Graceful shutdown handling
- Memory leak prevention in rate limiter

#### 🐛 Bug Fixes
- Fixed deprecated `req.connection` (now `req.socket`)
- Updated cache layer for Redis v6 compatibility
- Improved error handling across all modules

#### 📚 Documentation
- Comprehensive README with deployment guides
- API reference documentation
- Security best practices
- Production deployment checklist
- Docker & Kubernetes configurations
- Monitoring and logging guidelines

#### 🔧 Technical
- Node.js ≥ 18.0.0 required
- PostgreSQL ≥ 13 required
- Express 5.x
- Redis 6.x
- Socket.io 4.x
- Modern ES6+ JavaScript

### v1.0.0 (2024)

**Initial Release**
- Basic e-menu with PostgreSQL
- Order management
- Barista dashboard
- PWA support

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details

## 👥 Team

**ODGJ Street Coffee Development Team**

- Project Lead: [Your Name]
- Backend: Node.js + PostgreSQL
- Frontend: Vanilla JS + PWA
- Design: Modern street-print aesthetic

## 🙏 Acknowledgments

- Express.js team for the excellent framework
- PostgreSQL community for the robust database
- Socket.io for realtime capabilities
- All open source contributors

## 📞 Support

- 📧 Email: support@odgj.coffee
- 🐛 Issues: [GitHub Issues](https://github.com/yourorg/odgj-street-coffee/issues)
- 💬 Discussions: [GitHub Discussions](https://github.com/yourorg/odgj-street-coffee/discussions)

## 🔗 Links

- 🌐 Website: https://odgj.coffee
- 📖 Documentation: https://docs.odgj.coffee
- 🚀 Demo: https://demo.odgj.coffee

---

**Built with ❤️ for coffee lovers by coffee lovers**

*Last updated: November 6, 2026*