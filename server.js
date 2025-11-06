require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cron = require('node-cron');
const path = require('path');

const hospitalRoutes = require('./routes/hospitals');
const favoriteRoutes = require('./routes/favorites');
const hhsService = require('./services/hhsService');
const seedService = require('./services/seedService');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Database connection
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => {
  console.log('✅ Connected to MongoDB');
  // Initial data sync if database is empty
  initializeData();
})
.catch(err => {
  console.error('❌ MongoDB connection error:', err);
});

// Initialize data if needed
async function initializeData() {
  try {
    const Hospital = require('./models/Hospital');
    const count = await Hospital.countDocuments();
    
    // Always seed Telangana hospitals
    await seedService.checkAndSeedIfNeeded();
    
    if (count === 0) {
      console.log('📊 Database is empty. Performing initial data sync...');
      await hhsService.syncToDatabase();
    } else {
      console.log(`📊 Database has ${count} hospitals`);
    }
  } catch (error) {
    console.error('Error initializing data:', error);
  }
}

// API Routes
app.use('/api/hospitals', hospitalRoutes);
app.use('/api/favorites', favoriteRoutes);

// Home route
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Schedule daily data refresh at midnight
cron.schedule('0 0 * * *', async () => {
  console.log('🔄 Running scheduled hospital data refresh...');
  try {
    const result = await hhsService.syncToDatabase();
    console.log('✅ Scheduled refresh completed:', result);
  } catch (error) {
    console.error('❌ Scheduled refresh failed:', error);
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong!',
    error: err.message
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📡 API endpoints available at http://localhost:${PORT}/api`);
  console.log(`⏰ Daily data refresh scheduled for midnight`);
});
