const router = require('express').Router();
const { body, param, query } = require('express-validator');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const {
  getRequests, createRequest, updateRequest, deleteRequest,
} = require('../controllers/requestController');

router.use(auth);

const METHODS = ['GET', 'POST', 'PUT', 'DELETE'];
const urlCheck = (chain) =>
  chain.isURL({ require_protocol: true, require_tld: false }).withMessage('A valid URL with http:// or https:// is required');

router.get(
  '/',
  [query('collection').optional().isMongoId().withMessage('Invalid collection id')],
  validate,
  getRequests
);

router.post(
  '/',
  [
    body('collection').isMongoId().withMessage('A valid collection id is required'),
    body('name').trim().notEmpty().withMessage('Request name is required'),
    body('method').isIn(METHODS).withMessage('Method must be GET, POST, PUT or DELETE'),
    urlCheck(body('url')),
    body('headers').optional().isArray().withMessage('Headers must be a list'),
    body('params').optional().isArray().withMessage('Params must be a list'),
    body('body').optional().isString().withMessage('Body must be text'),
  ],
  validate,
  createRequest
);

router.put(
  '/:id',
  [
    param('id').isMongoId().withMessage('Invalid request id'),
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    body('method').optional().isIn(METHODS).withMessage('Method must be GET, POST, PUT or DELETE'),
    urlCheck(body('url').optional()),
    body('headers').optional().isArray().withMessage('Headers must be a list'),
    body('params').optional().isArray().withMessage('Params must be a list'),
    body('body').optional().isString().withMessage('Body must be text'),
  ],
  validate,
  updateRequest
);

router.delete('/:id', [param('id').isMongoId().withMessage('Invalid request id')], validate, deleteRequest);

module.exports = router;
