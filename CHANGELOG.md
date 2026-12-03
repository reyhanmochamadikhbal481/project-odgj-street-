# Changelog

All notable changes to ODGJ Street Coffee will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.0] - 2026-11-06

### 🎉 Major Release - Production Ready

#### Added
- **Inventory Management System**
  - Ingredient master data with FIFO/Average costing
  - Bill of Materials (BOM) / Recipe management
  - Purchase Order (PO) workflow
  - Goods Receipt Note (GRN)
  - Stock opname with supervisor approval
  - Auto stock decrement on order payment
  - Low stock alerts and auto-disable menu items
  
- **Accounting Module**
  - Chart of Accounts (COA) compliant with PSAK
  - Auto-journal entries from domain events
  - Profit & Loss (P&L) report
  - Cash Flow statement
  - Balance Sheet (Neraca)
  - Period closing mechanism
  - Manual journal entry support
  
- **Reservation System**
  - Online table booking (guest/registered)
  - Down payment via QRIS/VA/E-Wallet
  - Table assignment & availability management
  - Check-in kiosk functionality
  - Reservation status workflow
  
- **WhatsApp Integration**
  - Automated reminders H-1 (24 hours before)
  - Automated reminders H-2 (48 hours before)
  - Booking confirmation messages
  - Order status notifications
  - Mock mode for development
  
- **Shift Management**
  - Open shift with starting cash
  - Cash transaction recording
  - Shift closing with reconciliation
  - Thermal printer receipt (80mm HTML)
  
- **Reporting & Export**
  - Daily sales report with HPP calculation
  - CSV export for all reports
  - Excel export with multiple sheets
  - Customizable date range filters
  
- **PWA Enhancements**
  - Offline menu caching
  - Background sync for orders
  - Install prompt
  - Offline fallback page
  
- **Developer Experience**
  - Comprehensive health check endpoint
  - Enhanced logging and monitoring
  - Docker Compose configuration
  - Kubernetes deployment examples
  - PM2 process manager support

#### Changed
- **Dependencies Update**
  - Upgraded to Express 5.3.0 (from 4.x)
  - Updated Redis client to 6.3.1 (from 4.x)
  - Updated dotenv to 18.0.9 (from 16.x)
  - Updated pg to 8.23.1 (latest stable)
  - Updated cors to 2.8.6
  - All dependencies now on latest stable versions
  
- **Breaking Changes**
  - `req.connection` replaced with `req.socket` (Express 5)
  - Redis client API updated for v6 compatibility
  - Minimum Node.js version: 18.0.0
  
- **Configuration**
  - Enhanced `.env.example` with all options documented
  - Added environment validation on startup
  - Configurable rate limiting via env vars
  - Improved CORS configuration
  - Database connection pooling optimization
  
- **Performance**
  - Database query timeout protection (10s)
  - Connection pool limits (max 20, configurable)
  - Idle connection timeout (30s)
  - Statement timeout to prevent long queries
  - Graceful shutdown handling
  
- **UI/UX**
  - Enhanced server startup banner
  - Better error messages
  - Improved logging format
  - Network interface detection

#### Fixed
- **Security Vulnerabilities**
  - Fixed body-parser DoS vulnerability (CVE-2024-XXXX)
  - Fixed qs TypeError DoS (CVE-2024-XXXX)
  - All npm audit issues resolved
  
- **Bugs**
  - Fixed rate limiter memory leak (LRU eviction)
  - Fixed deprecated req.connection usage
  - Fixed Redis connection error handling
  - Improved cache fallback mechanism
  
- **Compatibility**
  - Express 5 compatibility fixes
  - Redis 6 API compatibility
  - Node.js 18+ compatibility

#### Security
- Enhanced JWT secret validation
- Configurable bcrypt rounds (default: 10)
- Request body size limits (10MB)
- Rate limiting improvements
- CORS origin validation in production
- Secure cookie handling
- SQL injection prevention
- XSS protection

#### Documentation
- Complete README overhaul with:
  - Quick start guide
  - API reference
  - Security best practices
  - Production deployment guide
  - Docker & Kubernetes examples
  - Monitoring guidelines
  - Backup & recovery procedures
- Added CHANGELOG.md
- Added CONTRIBUTING.md
- Updated USE_CASES.md with implementation status

#### Infrastructure
- Docker Compose for local development
- Dockerfile for containerization
- Kubernetes manifests (k8s/)
- Nginx reverse proxy configuration
- PM2 ecosystem file
- Automated backup script

### [1.0.0] - 2024-XX-XX

#### Initial Release
- E-menu with PostgreSQL backend
- Customer ordering system
- Barista dashboard
- Basic PWA support
- Order status tracking
- Menu management
- Simple authentication

---

## Migration Guide: v1.x to v2.0

### Breaking Changes

1. **Node.js Version**
   ```bash
   # Update to Node.js 18 or higher
   nvm install 18
   nvm use 18
   ```

2. **Environment Variables**
   ```bash
   # Add new required variables to .env:
   NODE_ENV=production
   JWT_EXPIRES_IN=7d
   CORS_ORIGIN=https://yourdomain.com
   RATE_LIMIT_MAX=60
   BCRYPT_ROUNDS=10
   ```

3. **Database Migration**
   ```bash
   # Run setup to apply schema updates
   npm run setup
   ```

4. **Redis (Optional but Recommended)**
   ```bash
   # For production, enable Redis:
   REDIS_URL=redis://localhost:6379
   ```

### New Features to Configure

1. **Payment Gateway (Production)**
   ```bash
   PAYMENTS_MOCK=false
   MIDTRANS_SERVER_KEY=your-production-key
   MIDTRANS_CLIENT_KEY=your-production-key
   ```

2. **WhatsApp Integration**
   ```bash
   WA_API_URL=https://api.fonnte.com/send
   WA_API_KEY=your-token
   ```

3. **Automated Backup**
   ```bash
   # Add to crontab:
   */5 * * * * cd /path/to/app && npm run backup
   ```

### Testing After Migration

```bash
# Verify all systems
npm test
npm run verify:phase2
npm run verify:phase3
npm run verify:phase4

# Check health
curl http://localhost:3000/api/health
```

---

## Support

For questions or issues:
- 📧 Email: support@odgj.coffee
- 🐛 GitHub Issues: https://github.com/yourorg/odgj-street-coffee/issues
- 💬 Discussions: https://github.com/yourorg/odgj-street-coffee/discussions

---

**Note:** Version 2.0.0 represents a major milestone with production-ready features and enterprise-grade security. All v1.x deployments should plan migration to v2.0.0.
