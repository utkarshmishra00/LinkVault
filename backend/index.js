require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const linkRoutes = require('./routes/linkRoutes');
const cors = require('cors');

// 1. App Config
const app = express();
const PORT = process.env.PORT || 5000;

// 2. Middleware
app.use(cors()); // Allow frontend to talk to backend
app.use(express.json()); // Parse JSON bodies

// 3. Database Connection (MongoDB)
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected'))
  .catch((err) => console.error('MongoDB Connection Error:', err));

  app.use('/api', linkRoutes);
// 4. Basic Route
app.get('/', (req, res) => {
  res.send('LinkVault API is Running');
});

// 5. Start Server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});