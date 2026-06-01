/**
 * Lightweight logger utility.
 * Mirrors the ILogger<T> pattern from .NET — each log line carries
 * module name, userId, and companyId for traceability.
 *
 * Usage:
 *   import logger from '../utils/logger.js';
 *   const log = logger('LeaveCalendar');
 *   log.info('GetByKey started', { userId: 1, companyId: 2 });
 */

const levels = { info: '✅ INFO', warn: '⚠️  WARN', error: '❌ ERROR' };

const format = (level, module, message, meta = {}) => {
  const ts = new Date().toISOString();
  const metaStr = Object.keys(meta).length
    ? ' | ' + Object.entries(meta).map(([k, v]) => `${k}=${v}`).join(', ')
    : '';
  return `[${ts}] ${levels[level]} [${module}] ${message}${metaStr}`;
};

const logger = (module) => ({
  info:  (msg, meta) => console.log(format('info',  module, msg, meta)),
  warn:  (msg, meta) => console.warn(format('warn',  module, msg, meta)),
  error: (msg, meta) => console.error(format('error', module, msg, meta)),
});

export default logger;
