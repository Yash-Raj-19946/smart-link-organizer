const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const collectionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  description: String,
  createdAt: { type: Date, default: Date.now }
});

const linkSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  collectionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Collection' },
  url: { type: String, required: true },
  title: String,
  description: String,
  domain: { type: String, required: true },
  previewImage: String,
  favicon: String,
  tags: [String],
  opens: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  lastOpenedAt: Date,
  processing: { type: Boolean, default: true }
});

linkSchema.index({ userId: 1, domain: 1 });
linkSchema.index({ userId: 1, tags: 1 });

const User = mongoose.model('User', userSchema);
const Collection = mongoose.model('Collection', collectionSchema);
const Link = mongoose.model('Link', linkSchema);

module.exports = { User, Collection, Link };
