const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');
const bcrypt = require('bcryptjs');

// Load environment variables from root .env file
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10kb' })); // Limit body size for security

// Database Connection Logic (Optimized for Serverless - connection caching)
let isConnected = false;

const connectToDatabase = async () => {
  if (isConnected) return;

  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('MONGO_URI environment variable is not set');
  }

  try {
    const db = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    isConnected = db.connections[0].readyState === 1;
    console.log('MongoDB connected successfully');

    // Seed Demo User on first connection
    const User = require('./models/User');
    const existingDemo = await User.findOne({ email: 'demo@example.com' });
    if (!existingDemo) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('password123', salt);
      await User.create({ email: 'demo@example.com', password: hashedPassword });
      console.log('Demo user seeded: demo@example.com / password123');
    }
  } catch (err) {
    isConnected = false;
    console.error('MongoDB connection error:', err.message);
    throw err;
  }
};

// Ensure DB connection before handling ANY request (critical for serverless)
app.use(async (req, res, next) => {
  try {
    await connectToDatabase();
    next();
  } catch (error) {
    console.error('DB middleware error:', error.message);
    res.status(503).json({ msg: 'Service temporarily unavailable. Database connection failed.' });
  }
});

// API Routes (MUST be after DB middleware)
app.use('/api/auth', require('./routes/auth'));
app.use('/api/contacts', require('./routes/contacts'));

// Health check endpoint
app.get('/api', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Contact Manager API is running',
    timestamp: new Date().toISOString()
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.message);
  res.status(500).json({ msg: 'Internal server error' });
});

// For local development only
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  connectToDatabase().then(() => {
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  }).catch(err => {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  });
}

// Export for Vercel Serverless Functions
module.exports = app;
