const express = require('express');
const router = express.Router();
const multer = require('multer');
const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data');
const Issue = require('../models/Issue');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname),
});
const upload = multer({ storage });

// POST /api/issues/report
router.post('/report', upload.single('image'), async (req, res) => {
  try {
    const imagePath = req.file.path;
    const location = req.body.location;
    const reportedBy = req.body.reportedBy;

    // 🧠 Send actual image file to AI classifier
    const formData = new FormData();
    formData.append('file', fs.createReadStream(imagePath));

    const aiRes = await axios.post('http://localhost:8000/classify', formData, {
      headers: formData.getHeaders(),
    });

    const { category } = aiRes.data;
    const { latitude, longitude } = req.body;
    // 💾 Save to MongoDB
    const issue = await Issue.create({
      imageUrl: imagePath,
      category,
      location,
      reportedBy,
      latitude: req.body.latitude ? parseFloat(req.body.latitude) : null,
  longitude: req.body.longitude ? parseFloat(req.body.longitude) : null,
      status: 'Pending',
      createdAt: new Date(),
    });

    res.json(issue);
  } catch (err) {
    console.error('❌ Error in /report:', err);
    res.status(500).json({ message: 'Error reporting issue' });
  }
});

// GET /api/issues
router.get('/', async (req, res) => {
  const issues = await Issue.find().sort({ createdAt: -1 });
  res.json(issues);
});
// PATCH /api/issues/:id → Update issue status
router.patch('/:id', async (req, res) => {
  try {
    const { status } = req.body;
    const issue = await Issue.findByIdAndUpdate(req.params.id, { status }, { new: true });
    res.json(issue);
  } catch (err) {
    console.error("Error updating issue:", err);
    res.status(500).json({ message: "Error updating issue" });
  }
});


module.exports = router;

