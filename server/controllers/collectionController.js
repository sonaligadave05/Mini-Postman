const Collection = require('../models/Collection');
const SavedRequest = require('../models/SavedRequest');

exports.getCollections = async (req, res) => {
  const collections = await Collection.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(collections);
};

exports.createCollection = async (req, res) => {
  const { name, description } = req.body;
  const collection = await Collection.create({ user: req.user._id, name, description });
  res.status(201).json(collection);
};

exports.updateCollection = async (req, res) => {
  const update = {};
  if (req.body.name !== undefined) update.name = req.body.name;
  if (req.body.description !== undefined) update.description = req.body.description;

  const collection = await Collection.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    update,
    { new: true, runValidators: true }
  );
  if (!collection) return res.status(404).json({ message: 'Collection not found' });
  res.json(collection);
};

exports.deleteCollection = async (req, res) => {
  const collection = await Collection.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!collection) return res.status(404).json({ message: 'Collection not found' });

  // also delete the requests that were inside this collection
  await SavedRequest.deleteMany({ collection: collection._id, user: req.user._id });
  res.json({ message: 'Collection deleted' });
};
