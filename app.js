const express = require('express');
const cors = require('cors');
const trackingRoutes = require('./routes/tracking');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/tracking', trackingRoutes);

// Health check
app.get('/', (req, res) => {
  res.json({ 
    message: 'BL Tracking API',
    endpoints: {
      tracking: '/api/tracking/:billOfLading'
    }
  });
});

module.exports = app;

