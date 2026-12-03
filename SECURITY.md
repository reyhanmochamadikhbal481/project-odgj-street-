# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 2.0.x   | :white_check_mark: |
| 1.x.x   | :x:                |

## Reporting a Vulnerability

**Please do not report security vulnerabilities through public GitHub issues.**

Instead, please report them via email to: **security@odgj.coffee**

You should receive a response within 48 hours. If for some reason you do not, please follow up via email to ensure we received your original message.

Please include the following information:

- Type of issue (e.g. SQL injection, XSS, authentication bypass)
- Full paths of source file(s) related to the manifestation of the issue
- The location of the affected source code (tag/branch/commit or direct URL)
- Any special configuration required to reproduce the issue
- Step-by-step instructions to reproduce the issue
- Proof-of-concept or exploit code (if possible)
- Impact of the issue, including how an attacker might exploit it

## Security Best Practices

### For Production Deployments

1. **Environment Variables**
   - Never commit `.env` files
   - Use strong, randomly generated secrets (32+ characters)
   - Rotate JWT secrets regularly
   - Use environment-specific configurations

2. **Database Security**
   - Use strong database passwords
   - Enable SSL/TLS for database connections
   - Implement connection pooling limits
   - Regular backups (automated)
   - Keep PostgreSQL updated

3. **API Security**
   - Enable HTTPS/SSL in production
   - Configure specific CORS origins (not *)
   - Implement rate limiting (already configured)
   - Use secure headers (helmet.js recommended)
   - Validate all user inputs

4. **Authentication**
   - Use strong JWT secrets
   - Implement token rotation
   - Set appropriate token expiration
   - Use secure cookies (httpOnly, secure flags)
   - Implement account lockout after failed attempts

5. **Payment Gateway**
   - Never log sensitive payment data
   - Use tokenization (Midtrans handles this)
   - Verify webhook signatures
   - Use HTTPS for all payment endpoints
   - Implement idempotency for payments

6. **Dependencies**
   - Regular `npm audit` checks
   - Keep dependencies updated
   - Review dependency licenses
   - Monitor for security advisories

## Known Security Considerations

### Current Implementation

✅ **Implemented:**
- Parameterized SQL queries (prevents SQL injection)
- bcrypt password hashing
- JWT authentication with refresh tokens
- Rate limiting (60 req/min per IP)
- Request body size limits (10MB)
- CORS configuration
- Input validation
- Secure cookie handling
- Query timeout protection
- Connection pooling

⚠️ **Recommendations for Production:**
- [ ] Add helmet.js for security headers
- [ ] Implement CSRF protection
- [ ] Add request signing for webhooks
- [ ] Implement audit logging
- [ ] Add intrusion detection
- [ ] Configure WAF (Web Application Firewall)
- [ ] Implement API key authentication for webhooks
- [ ] Add two-factor authentication (2FA)
- [ ] Set up security monitoring (Sentry, etc.)

## Security Checklist

Before deploying to production:

- [ ] Change all default passwords and secrets
- [ ] Configure HTTPS/SSL certificates
- [ ] Set specific CORS_ORIGIN (not wildcard)
- [ ] Enable secure cookies (httpOnly, secure, sameSite)
- [ ] Configure production database credentials
- [ ] Set up automated backups
- [ ] Configure logging and monitoring
- [ ] Review and test rate limiting settings
- [ ] Verify webhook signature validation
- [ ] Test disaster recovery procedures
- [ ] Configure firewall rules
- [ ] Set up intrusion detection
- [ ] Enable database SSL connections
- [ ] Review file upload security (if applicable)
- [ ] Implement session management
- [ ] Configure security headers
- [ ] Test for common vulnerabilities (OWASP Top 10)

## Common Vulnerabilities & Mitigations

### SQL Injection
**Status:** ✅ Protected
- All queries use parameterized statements
- No string concatenation in SQL

### XSS (Cross-Site Scripting)
**Status:** ⚠️ Partially Protected
- Server-side: Input validation
- Client-side: Sanitize user inputs in HTML

### CSRF (Cross-Site Request Forgery)
**Status:** ⚠️ Needs Implementation
- Recommendation: Add CSRF tokens for state-changing operations

### Authentication Issues
**Status:** ✅ Protected
- JWT with expiration
- Bcrypt password hashing (configurable rounds)
- Refresh token rotation

### Rate Limiting
**Status:** ✅ Implemented
- 60 requests per minute per IP (configurable)
- Prevents DoS attacks

### Sensitive Data Exposure
**Status:** ✅ Protected
- Passwords hashed with bcrypt
- JWT secrets in environment variables
- No sensitive data in logs

## Update Process

1. Monitor security advisories
2. Review `npm audit` regularly
3. Test updates in staging environment
4. Apply security patches promptly
5. Document all security-related changes

## Contact

For security concerns:
- Email: security@odgj.coffee
- Response time: Within 48 hours
- Emergency: Include "URGENT" in subject line

## Disclosure Policy

- Report received: Acknowledge within 48 hours
- Initial assessment: Within 7 days
- Fix developed: Depends on severity (1-30 days)
- Fix deployed: Within 7 days of fix completion
- Public disclosure: After fix is deployed and verified

Thank you for helping keep ODGJ Street Coffee secure!
