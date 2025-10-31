require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const axios = require('axios');
const Issue = require('./models/Issue');
const issueRoutes = require('./routes/issueRoutes');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));
app.use('/api/issues', issueRoutes);

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('DB Error:', err));

const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname),
});
const upload = multer({ storage });

app.post('/upload', upload.single('image'), async (req, res) => {
  try {
    const imagePath = req.file.path;
    const aiRes = await axios.post('http://localhost:8000/classify', { imagePath });
    const { category } = aiRes.data;

    const issue = await Issue.create({
      imageUrl: imagePath,
      category,
      status: 'Pending',
      createdAt: new Date(),
    });

    res.json(issue);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error uploading image' });
  }
});

app.get('/issues', async (req, res) => {
  const issues = await Issue.find().sort({ createdAt: -1 });
  res.json(issues);
});

app.listen(process.env.PORT, () => console.log(`Server running on ${process.env.PORT}`));
