const mongoose = require('mongoose');

const pairSchema = new mongoose.Schema(
  { key: { type: String, trim: true }, value: { type: String } },
  { _id: false }
);

const savedRequestSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    collection: { type: mongoose.Schema.Types.ObjectId, ref: 'Collection', required: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    method: { type: String, enum: ['GET', 'POST', 'PUT', 'DELETE'], default: 'GET' },
    url: { type: String, required: true, trim: true },
    headers: { type: [pairSchema], default: [] },
    params: { type: [pairSchema], default: [] },
    body: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SavedRequest', savedRequestSchema);
