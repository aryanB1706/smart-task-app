// src/app.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const taskRoutes = require('./routes/taskRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes connect karo
app.use('/api', taskRoutes);

// Health Check (Optional: Dekhne ke liye ki server zinda hai)
app.get('/', (req, res) => {
  res.send('Smart Task Manager API is running! 🚀');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});