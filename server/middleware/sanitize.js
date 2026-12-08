const { sanitizeObjectKeys } = require('../utils/normalizers');

function sanitizeRequestInput(req, _res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeObjectKeys(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    req.query = sanitizeObjectKeys(req.query);
  }
  if (req.params && typeof req.params === 'object') {
    req.params = sanitizeObjectKeys(req.params);
  }
  next();
}

module.exports = sanitizeRequestInput;
