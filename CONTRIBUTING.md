# Contributing to ODGJ Street Coffee

Thank you for your interest in contributing to ODGJ Street Coffee! This document provides guidelines and instructions for contributing to the project.

## 🌟 How Can I Contribute?

### Reporting Bugs

Before creating bug reports, please check existing issues to avoid duplicates. When creating a bug report, include:

- **Clear title and description**
- **Steps to reproduce** the behavior
- **Expected behavior**
- **Actual behavior**
- **Screenshots** (if applicable)
- **Environment details:**
  - OS: [e.g., Windows 11, Ubuntu 22.04]
  - Node.js version: [e.g., 18.19.0]
  - PostgreSQL version: [e.g., 15.3]
  - Browser (if frontend issue): [e.g., Chrome 120]

**Bug Report Template:**
```markdown
### Description
[Clear description of the bug]

### Steps to Reproduce
1. Go to '...'
2. Click on '...'
3. Scroll down to '...'
4. See error

### Expected Behavior
[What you expected to happen]

### Actual Behavior
[What actually happened]

### Environment
- OS: 
- Node.js: 
- PostgreSQL: 
- Browser: 

### Additional Context
[Any other information, logs, or screenshots]
```

### Suggesting Enhancements

Enhancement suggestions are tracked as GitHub issues. When creating an enhancement suggestion:

- **Use a clear and descriptive title**
- **Provide a detailed description** of the suggested enhancement
- **Explain why this enhancement would be useful**
- **Provide examples** of how it would work

### Pull Requests

1. **Fork the repository** and create your branch from `main`
2. **Follow the coding style** of the project
3. **Add tests** for new features
4. **Update documentation** as needed
5. **Ensure tests pass:** `npm test`
6. **Submit your pull request**

## 🔧 Development Setup

### Prerequisites

- Node.js ≥ 18.0.0
- PostgreSQL ≥ 13
- Git
- Code editor (VS Code recommended)

### Local Setup

```bash
# 1. Fork and clone the repository
git clone https://github.com/YOUR-USERNAME/odgj-street-coffee.git
cd odgj-street-coffee

# 2. Install dependencies
npm install

# 3. Setup environment
cp .env.example .env
# Edit .env with your local configuration

# 4. Initialize database
npm run setup

# 5. Run tests
npm test

# 6. Start development server
npm run dev
```

### Development Workflow

```bash
# Create a feature branch
git checkout -b feature/your-feature-name

# Make your changes
# ...

# Run tests
npm test

# Run linter (if available)
npm run lint

# Commit your changes
git add .
git commit -m "feat: add amazing feature"

# Push to your fork
git push origin feature/your-feature-name

# Open a Pull Request on GitHub
```

## 📝 Coding Standards

### JavaScript Style Guide

We follow modern JavaScript (ES6+) best practices:

```javascript
// ✅ Good
const getUserName = async (userId) => {
  const user = await pool.query('SELECT name FROM users WHERE id = $1', [userId]);
  return user.rows[0]?.name || 'Guest';
};

// ❌ Bad
function getUserName(userId) {
  var user = pool.query('SELECT name FROM users WHERE id = ' + userId);
  return user.rows[0].name;
}
```

### Code Conventions

1. **Use meaningful variable names**
   ```javascript
   // ✅ Good
   const orderTotal = calculateOrderTotal(items);
   
   // ❌ Bad
   const x = calc(y);
   ```

2. **Async/await over callbacks**
   ```javascript
   // ✅ Good
   const result = await pool.query('SELECT * FROM orders');
   
   // ❌ Bad
   pool.query('SELECT * FROM orders', (err, result) => { ... });
   ```

3. **Destructuring when appropriate**
   ```javascript
   // ✅ Good
   const { customer_name, items } = req.body;
   
   // ❌ Bad
   const customer_name = req.body.customer_name;
   const items = req.body.items;
   ```

4. **Arrow functions for concise code**
   ```javascript
   // ✅ Good
   const prices = items.map(item => item.price);
   
   // ❌ Bad
   const prices = items.map(function(item) { return item.price; });
   ```

5. **Template literals for strings**
   ```javascript
   // ✅ Good
   console.log(`Order ${orderId} total: $${total}`);
   
   // ❌ Bad
   console.log('Order ' + orderId + ' total: $' + total);
   ```

### Database Queries

**Always use parameterized queries** to prevent SQL injection:

```javascript
// ✅ Good - Parameterized query
const result = await pool.query(
  'SELECT * FROM orders WHERE customer_name = $1 AND status = $2',
  [customerName, status]
);

// ❌ Bad - String concatenation (SQL injection risk!)
const result = await pool.query(
  `SELECT * FROM orders WHERE customer_name = '${customerName}'`
);
```

### Error Handling

```javascript
// ✅ Good - Proper error handling
app.post('/api/orders', async (req, res) => {
  try {
    const { customer_name, items } = req.body;
    
    if (!customer_name || !items?.length) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    const order = await createOrder({ customer_name, items });
    res.status(201).json(order);
  } catch (err) {
    console.error('[orders] Error creating order:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});
```

### Comments

- Write **self-documenting code** when possible
- Add comments for **complex logic** or **business rules**
- Use **JSDoc** for function documentation when helpful

```javascript
/**
 * Calculate order total including tax and discount
 * @param {Array} items - Order items with price and quantity
 * @param {Object} discount - Discount object with type and value
 * @returns {number} Total amount in cents
 */
const calculateOrderTotal = (items, discount = null) => {
  // Implementation
};
```

### File Organization

```
routes/
├── auth.js          # Authentication endpoints
├── orders.js        # Order management
├── menu.js          # Menu CRUD
└── payments.js      # Payment processing

services/
├── paymentService.js       # Payment gateway integration
├── inventoryService.js     # Inventory business logic
└── accountingService.js    # Accounting automation

middleware/
├── auth.js          # JWT verification
└── validation.js    # Input validation

config/
├── db.js            # Database connection
└── cache.js         # Cache layer
```

## 🧪 Testing

### Running Tests

```bash
# Run all tests
npm test

# Run specific test file
node test-auth.mjs

# Run with watch mode
npm run test:watch

# Run phase verification tests
npm run verify:phase2
npm run verify:phase3
npm run verify:phase4
```

### Writing Tests

```javascript
// Example test structure
const test = async () => {
  console.log('Testing feature X...');
  
  try {
    // Setup
    const testData = { ... };
    
    // Execute
    const result = await yourFunction(testData);
    
    // Assert
    if (result.status !== 'success') {
      throw new Error('Expected success status');
    }
    
    console.log('✅ Test passed');
  } catch (err) {
    console.error('❌ Test failed:', err.message);
    process.exit(1);
  }
};
```

### Test Coverage

- **Unit tests** for service functions
- **Integration tests** for API endpoints
- **End-to-end tests** for critical flows

## 📚 Documentation

### Code Documentation

- Update **README.md** for user-facing changes
- Update **API reference** for new endpoints
- Update **USE_CASES.md** for new features
- Add **inline comments** for complex logic

### Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```bash
feat: add table reservation system
fix: resolve JWT token expiration bug
docs: update API documentation
style: format code with prettier
refactor: simplify order processing logic
test: add tests for payment gateway
chore: update dependencies
```

**Format:**
```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation only
- `style`: Code style changes (formatting, semicolons, etc.)
- `refactor`: Code change that neither fixes a bug nor adds a feature
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples:**

```bash
feat(reservations): add online booking with payment

- Implement table booking form
- Integrate QRIS payment
- Add email confirmation
- Add H-1/H-2 WhatsApp reminders

Closes #42
```

```bash
fix(auth): prevent JWT token expiration infinite loop

Previously, expired tokens would cause redirect loop.
Now properly handles token refresh flow.

Fixes #38
```

## 🔍 Code Review Process

### Pull Request Guidelines

1. **Keep PRs focused** - One feature/fix per PR
2. **Write descriptive titles** and descriptions
3. **Link related issues** - Use "Closes #123"
4. **Add screenshots** for UI changes
5. **Ensure CI passes** - All tests must pass
6. **Request review** from maintainers

### Review Checklist

- [ ] Code follows project style guide
- [ ] Tests are included and passing
- [ ] Documentation is updated
- [ ] No security vulnerabilities introduced
- [ ] Performance considerations addressed
- [ ] Backward compatibility maintained (or migration guide provided)

## 🔒 Security

### Reporting Security Issues

**Do not open public issues for security vulnerabilities.**

Instead, email security concerns to: **security@odgj.coffee**

We will respond within 48 hours and work with you to resolve the issue.

### Security Best Practices

- **Never commit secrets** (.env files, API keys, passwords)
- **Use parameterized queries** to prevent SQL injection
- **Validate all user input**
- **Use bcrypt** for password hashing
- **Implement rate limiting** on public endpoints
- **Keep dependencies updated** (`npm audit`)
- **Use HTTPS** in production
- **Sanitize output** to prevent XSS

## 📋 Checklist for Contributions

Before submitting your PR, ensure:

- [ ] Code follows style guide
- [ ] All tests pass (`npm test`)
- [ ] New features have tests
- [ ] Documentation is updated
- [ ] Commit messages follow convention
- [ ] No console.log() statements left in code (use proper logging)
- [ ] No commented-out code
- [ ] Environment variables documented in .env.example
- [ ] Breaking changes documented in PR description

## 🎯 Good First Issues

Looking for something to work on? Check issues labeled:
- `good first issue` - Great for newcomers
- `help wanted` - Community help appreciated
- `documentation` - Documentation improvements

## 💬 Communication

- **GitHub Issues** - Bug reports and feature requests
- **GitHub Discussions** - Questions and community discussions
- **Pull Requests** - Code contributions

## 🙏 Recognition

Contributors will be recognized in:
- README.md Contributors section
- Release notes
- Project documentation

## 📜 License

By contributing, you agree that your contributions will be licensed under the same MIT License that covers the project.

---

## Questions?

Feel free to reach out:
- 📧 Email: dev@odgj.coffee
- 💬 GitHub Discussions: https://github.com/yourorg/odgj-street-coffee/discussions

Thank you for contributing to ODGJ Street Coffee! ☕️
