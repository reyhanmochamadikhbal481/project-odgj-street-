# ODGJ Street Coffee - Quick Reference

## 🚀 Quick Commands

### Development
```bash
npm run dev          # Start with watch mode
npm test             # Run all tests
npm run health       # Quick health check
```

### Production
```bash
npm start            # Start server
pm2 start ecosystem.config.js --env production
pm2 logs odgj-coffee
pm2 monit
```

### Database
```bash
npm run setup        # Initialize/migrate database
npm run backup       # Backup database
psql -U postgres odgj_street_coffee  # Connect to DB
```

### Testing
```bash
npm test                  # All tests
npm run verify:phase2     # Inventory + Accounting
npm run verify:phase3     # Payments + Reports
npm run verify:phase4     # Reservations + Reminders
```

## 📍 Access Points

| Service | URL | Description |
|---------|-----|-------------|
| Customer Menu | http://localhost:3000/ | PWA E-Menu |
| Admin Dashboard | http://localhost:3000/admin | Staff POS |
| Reservations | http://localhost:3000/reserve | Booking |
| Check-in | http://localhost:3000/checkin | Kiosk |
| Health Check | http://localhost:3000/api/health | Status |
| Metrics | http://localhost:3000/api/metrics | Performance (auth required) |

## 🔑 Environment Variables (Critical)

```bash
# Must change in production!
JWT_SECRET=generate-32-character-random-string
PGPASSWORD=your-secure-database-password
CORS_ORIGIN=https://yourdomain.com

# Payment Gateway
PAYMENTS_MOCK=false
MIDTRANS_SERVER_KEY=your-production-key
MIDTRANS_IS_PRODUCTION=true

# Infrastructure
REDIS_URL=redis://localhost:6379
WA_API_URL=https://api.fonnte.com/send
WA_API_KEY=your-token
```

## 📊 API Quick Reference

### Authentication
- POST `/api/auth/login` - Login
- POST `/api/auth/logout` - Logout
- POST `/api/auth/refresh` - Refresh token
- GET `/api/auth/me` - Current user

### Orders
- POST `/api/orders` - Create order (public)
- GET `/api/orders` - List orders (auth)
- PATCH `/api/orders/:id` - Update status (barista+)
- GET `/api/orders/:id/receipt` - Print receipt

### Payments
- POST `/api/payments/create` - QRIS/VA (public)
- POST `/api/payments/cash` - Cash payment (cashier+)
- POST `/api/payments/webhook` - Midtrans callback

### Reservations
- POST `/api/reservations` - Book table (public)
- GET `/api/reservations` - List bookings (manager+)
- POST `/api/reservations/:id/checkin` - Check-in

### Reports
- GET `/api/reports/daily` - Daily report
- GET `/api/reports/daily.csv` - CSV export
- GET `/api/reports/daily.xls` - Excel export

## 🔧 Troubleshooting

### Server won't start
```bash
# Check if port is in use
netstat -ano | findstr :3000

# Check environment
cat .env

# Check logs
tail -f logs/access-*.log
pm2 logs odgj-coffee
```

### Database connection failed
```bash
# Test connection
psql -U postgres -h localhost -d odgj_street_coffee

# Check PostgreSQL status
sudo systemctl status postgresql

# Restart PostgreSQL
sudo systemctl restart postgresql
```

### Tests failing
```bash
# Ensure server is running
curl http://localhost:3000/api/health

# Check database
npm run setup

# Run individual tests
node test-auth.mjs
```

### Performance issues
```bash
# Check metrics
curl http://localhost:3000/api/metrics -H "Authorization: Bearer YOUR_TOKEN"

# Monitor with PM2
pm2 monit

# Check database queries
# Enable query logging in postgresql.conf
```

## 🛡️ Security Checklist

- [ ] JWT_SECRET changed (32+ chars)
- [ ] Database password secure
- [ ] CORS_ORIGIN specific (not *)
- [ ] HTTPS/SSL enabled
- [ ] PAYMENTS_MOCK=false
- [ ] Production Midtrans keys
- [ ] Redis enabled
- [ ] Automated backups running
- [ ] Rate limiting configured
- [ ] Firewall configured

## 📦 Deployment

### Quick Deploy (Production)
```bash
cd /opt/odgj-street-coffee
git pull origin main
npm ci --production
npm run setup
pm2 restart odgj-coffee
```

### Full Deploy
```bash
chmod +x deploy.sh
./deploy.sh production
```

### Docker
```bash
docker compose up --build -d
docker compose logs -f app
```

## 🔍 Monitoring

### Health Check
```bash
curl http://localhost:3000/api/health | jq
```

### Performance Metrics (requires auth)
```bash
TOKEN="your-jwt-token"
curl http://localhost:3000/api/metrics \
  -H "Authorization: Bearer $TOKEN" | jq
```

### PM2 Monitoring
```bash
pm2 monit                # Real-time monitor
pm2 status               # Process status
pm2 logs odgj-coffee     # View logs
pm2 restart odgj-coffee  # Restart
pm2 reload odgj-coffee   # Zero-downtime reload
```

### Database Stats
```sql
-- Active connections
SELECT count(*) FROM pg_stat_activity;

-- Table sizes
SELECT schemaname, tablename, 
       pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) 
FROM pg_tables WHERE schemaname = 'public' 
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- Slow queries
SELECT query, mean_exec_time, calls 
FROM pg_stat_statements 
ORDER BY mean_exec_time DESC LIMIT 10;
```

## 📝 Common Tasks

### Add New User
```javascript
// Via psql or API
POST /api/auth/register
{
  "name": "Staff Name",
  "email": "staff@odgj.com",
  "password": "password",
  "role": "barista"
}
```

### Manual Backup
```bash
npm run backup
# or
pg_dump -U postgres odgj_street_coffee > backup.sql
```

### Restore Backup
```bash
psql -U postgres -d odgj_street_coffee < backup.sql
```

### Clear Cache
```bash
# Redis
redis-cli FLUSHDB

# Memory (restart server)
pm2 restart odgj-coffee
```

### Update Dependencies
```bash
npm outdated
npm update
npm audit fix
npm test  # Verify still working
```

## 🐛 Known Issues

### Issue: WebSocket disconnects frequently
**Solution**: Check if reverse proxy supports WebSocket upgrade
```nginx
proxy_set_header Upgrade $http_upgrade;
proxy_set_header Connection "upgrade";
```

### Issue: Slow query performance
**Solution**: Add database indexes, enable query caching
```sql
CREATE INDEX idx_orders_created ON orders(created_at DESC);
```

### Issue: High memory usage
**Solution**: Adjust connection pool size in .env
```bash
DB_POOL_MAX=10
```

## 📞 Support

- Documentation: README.md
- API Reference: README.md#api-reference
- Security: SECURITY.md
- Contributing: CONTRIBUTING.md
- Issues: GitHub Issues

---

**Version**: 2.0.0  
**Last Updated**: 2026-11-06  
**Status**: Production Ready ✅
