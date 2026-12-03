// Request logging middleware untuk production monitoring
const morgan = require('morgan');
const fs = require('fs');
const path = require('path');

// Create logs directory if not exists
const logsDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Custom token untuk response time berwarna
morgan.token('colored-status', (req, res) => {
  const status = res.statusCode;
  const color = status >= 500 ? '🔴' : status >= 400 ? '🟡' : status >= 300 ? '🔵' : '🟢';
  return `${color} ${status}`;
});

morgan.token('response-time-colored', (req, res) => {
  const time = parseFloat(morgan['response-time'](req, res));
  const color = time > 1000 ? '🐌' : time > 500 ? '🐢' : '⚡';
  return `${color} ${time.toFixed(2)}ms`;
});

// Format log kustom
const customFormat = ':method :url :colored-status :response-time-colored - :remote-addr';

// Access log stream (rotate daily)
const accessLogStream = fs.createWriteStream(
  path.join(logsDir, `access-${new Date().toISOString().split('T')[0]}.log`),
  { flags: 'a' }
);

// Combined format untuk file
const fileFormat = ':remote-addr - :remote-user [:date[clf]] ":method :url HTTP/:http-version" :status :res[content-length] ":referrer" ":user-agent" :response-time ms';

// Middleware exports
const requestLogger = (env = 'development') => {
  if (env === 'production') {
    // Production: log to file + console (errors only)
    return [
      morgan(fileFormat, { stream: accessLogStream }),
      morgan(customFormat, {
        skip: (req, res) => res.statusCode < 400
      })
    ];
  } else if (env === 'test') {
    // Test: silent
    return morgan('dev', { skip: () => true });
  } else {
    // Development: console with colors
    return morgan(customFormat);
  }
};

module.exports = { requestLogger };
