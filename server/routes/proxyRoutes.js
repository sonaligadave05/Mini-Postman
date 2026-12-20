const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const { sendRequest } = require('../controllers/proxyController');

router.post(
  '/',
  auth,
  [
    body('method').isIn(['GET', 'POST', 'PUT', 'DELETE']).withMessage('Method must be GET, POST, PUT or DELETE'),
    body('url').isURL({ require_protocol: true, require_tld: false }).withMessage('A valid URL with http:// or https:// is required'),
    body('headers').optional().isObject().withMessage('Headers must be an object'),
    body('params').optional().isObject().withMessage('Params must be an object'),
  ],
  validate,
  sendRequest
);

module.exports = router;