const Collection = require('../models/Collection');
const SavedRequest = require('../models/SavedRequest');

const FIELDS = ['name', 'method', 'url', 'headers', 'params', 'body'];

// copies only the allowed fields from the request body
const pick = (body) => {
  const out = {};
  FIELDS.forEach((f) => {
    if (body[f] !== undefined) out[f] = body[f];
  });
  return out;
};

exports.getRequests = async (req, res) => {
  const filter = { user: req.user._id };
  if (req.query.collection) filter.collection = req.query.collection;
  const requests = await SavedRequest.find(filter).sort({ createdAt: -1 });
  res.json(requests);
};

exports.createRequest = async (req, res) => {
  const owns = await Collection.exists({ _id: req.body.collection, user: req.user._id });
  if (!owns) return res.status(404).json({ message: 'Collection not found' });

  const saved = await SavedRequest.create({
    ...pick(req.body),
    user: req.user._id,
    collection: req.body.collection,
  });
  res.status(201).json(saved);
};

exports.updateRequest = async (req, res) => {
  const saved = await SavedRequest.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    pick(req.body),
    { new: true, runValidators: true }
  );
  if (!saved) return res.status(404).json({ message: 'Request not found' });
  res.json(saved);
};

exports.deleteRequest = async (req, res) => {
  const saved = await SavedRequest.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!saved) return res.status(404).json({ message: 'Request not found' });
  res.json({ message: 'Request deleted' });
};
