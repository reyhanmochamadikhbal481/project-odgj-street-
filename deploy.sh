#!/bin/bash

# ODGJ Street Coffee - Production Deployment Script
# Usage: ./deploy.sh [environment]
# Example: ./deploy.sh production

set -e  # Exit on error

ENVIRONMENT=${1:-production}
APP_DIR="/opt/odgj-street-coffee"
BACKUP_DIR="$APP_DIR/backups"
LOG_FILE="$APP_DIR/logs/deploy-$(date +%Y%m%d-%H%M%S).log"

echo "========================================" | tee -a $LOG_FILE
echo "ODGJ Street Coffee Deployment Script" | tee -a $LOG_FILE
echo "Environment: $ENVIRONMENT" | tee -a $LOG_FILE
echo "Date: $(date)" | tee -a $LOG_FILE
echo "========================================" | tee -a $LOG_FILE

# Function to log messages
log() {
    echo "[$(date +'%Y-%m-%d %H:%M:%S')] $1" | tee -a $LOG_FILE
}

# Function to handle errors
error_exit() {
    log "ERROR: $1"
    exit 1
}

# Check if running as correct user
if [ "$EUID" -eq 0 ]; then 
    error_exit "Do not run this script as root"
fi

# Pre-deployment checks
log "Running pre-deployment checks..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    error_exit "Node.js is not installed"
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    error_exit "Node.js version must be 18 or higher (current: $(node -v))"
fi

# Check if PostgreSQL is accessible
if ! command -v psql &> /dev/null; then
    log "WARNING: psql not found in PATH"
fi

# Check if PM2 is installed
if ! command -v pm2 &> /dev/null; then
    log "PM2 not found, installing..."
    npm install -g pm2 || error_exit "Failed to install PM2"
fi

# Backup current deployment
log "Creating backup..."
BACKUP_FILE="$BACKUP_DIR/pre-deploy-$(date +%Y%m%d-%H%M%S).tar.gz"
mkdir -p $BACKUP_DIR
tar -czf $BACKUP_FILE -C $APP_DIR \
    --exclude=node_modules \
    --exclude=logs \
    --exclude=backups \
    --exclude=.git \
    . || log "WARNING: Backup failed (continuing anyway)"

# Pull latest code
log "Pulling latest code from repository..."
cd $APP_DIR
git fetch origin || error_exit "Failed to fetch from origin"
git pull origin main || error_exit "Failed to pull latest code"

# Install/update dependencies
log "Installing dependencies..."
npm ci --production || error_exit "Failed to install dependencies"

# Run security audit
log "Running security audit..."
npm audit --audit-level=high || log "WARNING: Security vulnerabilities found"

# Run database migrations
log "Running database migrations..."
npm run setup || error_exit "Database setup failed"

# Run tests
if [ "$ENVIRONMENT" != "production" ]; then
    log "Running tests..."
    npm test || error_exit "Tests failed"
fi

# Build/compile (if needed)
# Uncomment if you have a build step
# log "Building application..."
# npm run build || error_exit "Build failed"

# Stop current application
log "Stopping current application..."
pm2 stop odgj-coffee || log "WARNING: Failed to stop PM2 process (may not be running)"

# Start application with PM2
log "Starting application with PM2..."
if [ "$ENVIRONMENT" = "production" ]; then
    pm2 start ecosystem.config.js --env production || error_exit "Failed to start application"
else
    pm2 start ecosystem.config.js || error_exit "Failed to start application"
fi

# Wait for application to start
log "Waiting for application to start..."
sleep 5

# Health check
log "Performing health check..."
HEALTH_URL="http://localhost:3000/api/health"
MAX_RETRIES=10
RETRY_COUNT=0

while [ $RETRY_COUNT -lt $MAX_RETRIES ]; do
    if curl -f -s $HEALTH_URL > /dev/null; then
        log "✅ Health check passed"
        break
    fi
    RETRY_COUNT=$((RETRY_COUNT + 1))
    log "Health check attempt $RETRY_COUNT/$MAX_RETRIES..."
    sleep 3
done

if [ $RETRY_COUNT -eq $MAX_RETRIES ]; then
    log "❌ Health check failed after $MAX_RETRIES attempts"
    log "Rolling back..."
    pm2 stop odgj-coffee
    # Restore from backup if needed
    error_exit "Deployment failed - health check timeout"
fi

# Save PM2 configuration
log "Saving PM2 configuration..."
pm2 save || log "WARNING: Failed to save PM2 configuration"

# Reload Nginx (if applicable)
if command -v nginx &> /dev/null; then
    log "Reloading Nginx..."
    sudo nginx -t && sudo systemctl reload nginx || log "WARNING: Nginx reload failed"
fi

# Clean up old backups (keep last 10)
log "Cleaning up old backups..."
cd $BACKUP_DIR
ls -t | tail -n +11 | xargs -r rm -- || log "WARNING: Cleanup failed"

# Display application status
log "Application status:"
pm2 status odgj-coffee | tee -a $LOG_FILE

# Display logs location
log "Logs available at: $LOG_FILE"
log "PM2 logs: pm2 logs odgj-coffee"

echo "========================================" | tee -a $LOG_FILE
echo "✅ Deployment completed successfully!" | tee -a $LOG_FILE
echo "Environment: $ENVIRONMENT" | tee -a $LOG_FILE
echo "Version: $(git describe --tags --always)" | tee -a $LOG_FILE
echo "========================================" | tee -a $LOG_FILE

# Send deployment notification (optional)
# curl -X POST "https://your-webhook-url" \
#   -H "Content-Type: application/json" \
#   -d "{\"text\":\"ODGJ Street Coffee deployed to $ENVIRONMENT\"}"

exit 0
