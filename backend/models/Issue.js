const mongoose = require('mongoose');

const issueSchema = new mongoose.Schema({
  imageUrl: String,
  category: String,
  location: String,
  reportedBy: String,
  latitude: { type: Number, default: null },
  longitude: { type: Number, default: null },
  status: { type: String, default: 'Pending' },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Issue', issueSchema);

