const router = require('express').Router();
const { body, param } = require('express-validator');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const {
  getCollections, createCollection, updateCollection, deleteCollection,
} = require('../controllers/collectionController');

router.use(auth); // every route below needs a valid token

const idCheck = param('id').isMongoId().withMessage('Invalid collection id');

router.get('/', getCollections);

router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Collection name is required')
      .isLength({ max: 60 }).withMessage('Name must be 60 characters or less'),
    body('description').optional().isLength({ max: 200 }).withMessage('Description must be 200 characters or less'),
  ],
  validate,
  createCollection
);

router.put(
  '/:id',
  [
    idCheck,
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    body('description').optional().isLength({ max: 200 }).withMessage('Description must be 200 characters or less'),
  ],
  validate,
  updateCollection
);

router.delete('/:id', [idCheck], validate, deleteCollection);

module.exports = router;
