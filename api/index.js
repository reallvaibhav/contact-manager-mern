const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Load Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/contacts', require('./routes/contacts'));

// Root endpoint for API checking
app.get('/api', (req, res) => {
  res.json({ msg: 'Contact Manager API is running' });
});

// Database Connection Logic (Optimized for Serverless)
let isConnected;

const connectToDatabase = async () => {
  if (isConnected) {
    console.log('Using existing database connection');
    return;
  }
  try {
    const mongoUri = process.env.MONGO_URI;
    
    // For Vercel Serverless functions, a real MONGO_URI is required!
    if (!mongoUri) {
      console.warn('WARNING: No MONGO_URI found! In a production serverless environment like Vercel, mongodb-memory-server will not work. Please add MONGO_URI to your Vercel Environment Variables.');
      
      // Fallback to memory server ONLY if not in Vercel environment
      if (!process.env.VERCEL) {
        const { MongoMemoryServer } = require('mongodb-memory-server');
        const mongoServer = await MongoMemoryServer.create();
        const fallbackUri = mongoServer.getUri();
        console.log(`Fallback In-memory MongoDB started at: ${fallbackUri}`);
        const db = await mongoose.connect(fallbackUri);
        isConnected = db.connections[0].readyState;
      } else {
         throw new Error("Missing MONGO_URI environment variable");
      }
    } else {
      const db = await mongoose.connect(mongoUri);
      isConnected = db.connections[0].readyState;
      console.log('MongoDB connected');
    }

    // Seed Demo User
    const existingDemo = await User.findOne({ email: 'demo@example.com' });
    if (!existingDemo) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('password123', salt);
      await User.create({ email: 'demo@example.com', password: hashedPassword });
    }
  } catch (err) {
    console.error('Failed to connect to database', err);
    throw err;
  }
};

// Global Middleware to ensure DB connection before handling requests in serverless
app.use(async (req, res, next) => {
  try {
    await connectToDatabase();
    next();
  } catch (error) {
    res.status(500).json({ error: 'Database Connection Failed' });
  }
});

// For local development
if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  connectToDatabase().then(() => {
    app.listen(PORT, () => console.log(`Server started on port ${PORT}`));
  });
}

// Export the Express API for Vercel Serverless Functions
module.exports = app;
