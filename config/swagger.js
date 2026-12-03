// Swagger / OpenAPI Documentation for ODGJ Street Coffee API
// Generated automatically - see README.md for endpoint descriptions

const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'ODGJ Street Coffee API',
      version: '2.0.0',
      description: `
# ODGJ Street Coffee API v2.0.0

Complete F&B Management System for coffee shop operations.

## Authentication
Most endpoints require JWT authentication. Obtain a token via \`POST /api/auth/login\` and include it in the Authorization header:
\`\`\`
Authorization: Bearer <your-access-token>
\`\`\`

## Rate Limiting
API is rate-limited to 60 requests per minute per IP (configurable via environment variables).

## WebSocket
Real-time updates via Socket.io at \`/socket.io\`.
Events: \`order:new\`, \`order:status\`, \`order:ready\`, \`queue:update\`, \`stock:low\`, \`reservation:new\`
      `,
      contact: {
        name: 'ODGJ Street Coffee Support',
        email: 'support@odgj.coffee'
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT'
      }
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development server'
      },
      {
        url: 'https://api.odgj.coffee',
        description: 'Production server'
      }
    ],
    tags: [
      { name: 'Authentication', description: 'User login, logout, token refresh' },
      { name: 'Menu', description: 'Menu items and categories' },
      { name: 'Orders', description: 'Order management and tracking' },
      { name: 'Payments', description: 'QRIS, cash, webhook processing' },
      { name: 'Reservations', description: 'Table booking and DP' },
      { name: 'Inventory', description: 'Ingredients, BOM, stock movements' },
      { name: 'Accounting', description: 'COA, journals, financial reports' },
      { name: 'Shifts', description: 'Cash drawer and shift management' },
      { name: 'Reports', description: 'Daily reports and exports' },
      { name: 'Tables & Timeslots', description: 'Table and slot management' },
      { name: 'System', description: 'Health check and metrics' }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT access token obtained from /api/auth/login'
        },
        cookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'refreshToken',
          description: 'Refresh token cookie'
        }
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            error: { type: 'string', example: 'Internal Server Error' },
            details: { type: 'string', example: 'Detailed error message' }
          }
        },
        MenuItem: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            name: { type: 'string', example: 'Americano' },
            category: { type: 'string', example: 'Kopi' },
            price: { type: 'integer', example: 25000 },
            is_available: { type: 'boolean', example: true },
            order_count: { type: 'integer', example: 42 },
            emoji: { type: 'string', example: '☕' },
            description: { type: 'string', example: 'Classic espresso with hot water' }
          }
        },
        Order: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            queue_number: { type: 'integer', example: 1 },
            customer_name: { type: 'string', example: 'Rama' },
            status: { type: 'string', enum: ['baru', 'diproses', 'siap', 'selesai'], example: 'baru' },
            total: { type: 'integer', example: 50000 },
            notes: { type: 'string', example: 'Gula sedikit, es normal' },
            created_at: { type: 'string', format: 'date-time' },
            items: { type: 'array', items: { $ref: '#/components/schemas/OrderItem' } }
          }
        },
        OrderItem: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            name: { type: 'string', example: 'Americano' },
            qty: { type: 'integer', example: 2 },
            unit_price: { type: 'integer', example: 25000 },
            subtotal: { type: 'integer', example: 50000 },
            options: { type: 'string', example: 'Gula sedikit · Es normal' }
          }
        },
        User: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            name: { type: 'string', example: 'Owner' },
            email: { type: 'string', example: 'owner@odgj.com' },
            role: { type: 'string', enum: ['owner', 'manager', 'barista', 'cashier'], example: 'owner' }
          }
        }
      }
    },
    security: [{ bearerAuth: [] }]
  },
  apis: ['./routes/*.js', './server.js']
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = { swaggerSpec, options };
