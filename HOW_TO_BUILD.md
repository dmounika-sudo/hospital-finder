# How to Build This Project - Step by Step Guide

## 📋 Table of Contents
1. [Prerequisites](#prerequisites)
2. [Project Structure](#project-structure)
3. [Step-by-Step Build Process](#step-by-step-build-process)
4. [Code Explanation](#code-explanation)
5. [Testing](#testing)

---

## Prerequisites

Install these tools before starting:

### 1. Node.js (v14+)
```bash
# Check if installed
node --version

# Download from: https://nodejs.org/
```

### 2. MongoDB
**Option A - Local Installation:**
```bash
# Download from: https://www.mongodb.com/try/download/community
# Start MongoDB
mongod
```

**Option B - MongoDB Atlas (Cloud):**
- Sign up at https://www.mongodb.com/cloud/atlas
- Create free cluster
- Get connection string like: `mongodb+srv://username:password@cluster.mongodb.net/hospital-finder`

### 3. Git
```bash
# Check if installed
git --version

# Download from: https://git-scm.com/
```

---

## Project Structure

```
hospital-availability-finder/
├── data/
│   └── telanganaHospitals.js    # 15 Telangana hospital records
├── models/
│   ├── Hospital.js              # Hospital database schema
│   └── Favorite.js              # Favorites database schema
├── routes/
│   ├── hospitals.js             # Hospital API endpoints
│   └── favorites.js             # Favorites API endpoints
├── services/
│   ├── hhsService.js            # HHS API integration
│   └── seedService.js           # Telangana data seeding
├── public/
│   ├── index.html               # Frontend UI
│   └── app.js                   # Frontend JavaScript
├── .env                         # Environment variables
├── .gitignore                   # Git ignore rules
├── server.js                    # Main server file
├── package.json                 # Dependencies
└── README.md                    # Project documentation
```

---

## Step-by-Step Build Process

### Step 1: Initialize Project (5 minutes)

```bash
# Create project directory
mkdir hospital-availability-finder
cd hospital-availability-finder

# Initialize Node.js project
npm init -y
```

**What happened:**
- Created `package.json` file
- This file tracks project metadata and dependencies

---

### Step 2: Install Dependencies (2 minutes)

```bash
# Install production dependencies
npm install express mongoose axios dotenv cors node-cron

# Install development dependencies
npm install --save-dev nodemon
```

**Dependencies explained:**
- **express** - Web framework for creating API routes
- **mongoose** - MongoDB object modeling (ORM)
- **axios** - HTTP client for external API calls
- **dotenv** - Load environment variables from .env file
- **cors** - Enable cross-origin requests (frontend to backend)
- **node-cron** - Schedule recurring tasks (daily data refresh)
- **nodemon** - Auto-restart server on code changes (dev only)

---

### Step 3: Create Environment File (1 minute)

Create `.env` file:
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/hospital-finder
GOOGLE_MAPS_API_KEY=YOUR_KEY_HERE
HHS_API_URL=https://healthdata.gov/resource/g62h-syeh.json
```

**Line-by-line:**
- `PORT=3000` - Server will run on port 3000
- `MONGODB_URI=...` - MongoDB connection string
- `GOOGLE_MAPS_API_KEY=...` - Optional, for enhanced maps
- `HHS_API_URL=...` - U.S. Hospital data API endpoint

---

### Step 4: Create Database Models (10 minutes)

#### Hospital Model (`models/Hospital.js`)

```javascript
const mongoose = require('mongoose');

const hospitalSchema = new mongoose.Schema({
  hospitalId: { type: String, required: true, unique: true },
  hospitalName: { type: String, required: true },
  state: String,
  city: String,
  address: String,
  zipCode: String,
  hospitalType: String,
  totalBeds: Number,
  availableBeds: Number,
  icuBeds: Number,
  availableIcuBeds: Number,
  emergencyServices: Boolean,
  latitude: Number,
  longitude: Number,
  phoneNumber: String,
  website: String,
  lastUpdated: { type: Date, default: Date.now }
}, {
  timestamps: true  // Adds createdAt and updatedAt automatically
});

// Indexes for fast searches
hospitalSchema.index({ state: 1, city: 1 });
hospitalSchema.index({ hospitalName: 'text' });

module.exports = mongoose.model('Hospital', hospitalSchema);
```

**Key concepts:**
- **Schema** - Defines structure of documents in MongoDB
- **Types** - String, Number, Boolean, Date
- **required: true** - Field must have a value
- **unique: true** - No duplicate values allowed
- **Indexes** - Speed up database queries
- **timestamps: true** - Auto-add createdAt/updatedAt fields

#### Favorite Model (`models/Favorite.js`)

```javascript
const mongoose = require('mongoose');

const favoriteSchema = new mongoose.Schema({
  hospitalId: { type: String, required: true },
  userId: { type: String, default: 'default-user' },
  hospitalName: String,
  state: String,
  city: String,
  addedAt: { type: Date, default: Date.now }
}, {
  timestamps: true
});

// Prevent duplicate favorites (same user + hospital)
favoriteSchema.index({ userId: 1, hospitalId: 1 }, { unique: true });

module.exports = mongoose.model('Favorite', favoriteSchema);
```

**Why duplicate data?**
- Store hospitalName in favorites (denormalization)
- Faster queries - no need to join collections
- Works even if hospital is deleted

---

### Step 5: Create Main Server (15 minutes)

Create `server.js`:

```javascript
// 1. Load environment variables
require('dotenv').config();

// 2. Import packages
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cron = require('node-cron');
const path = require('path');

// 3. Import routes
const hospitalRoutes = require('./routes/hospitals');
const favoriteRoutes = require('./routes/favorites');
const hhsService = require('./services/hhsService');
const seedService = require('./services/seedService');

// 4. Initialize Express app
const app = express();
const PORT = process.env.PORT || 3000;

// 5. Setup middleware
app.use(cors());                           // Enable CORS
app.use(express.json());                   // Parse JSON request bodies
app.use(express.urlencoded({ extended: true }));  // Parse form data
app.use(express.static('public'));         // Serve static files from public/

// 6. Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => {
  console.log('✅ Connected to MongoDB');
  initializeData();  // Load initial data after connection
})
.catch(err => {
  console.error('❌ MongoDB connection error:', err);
});

// 7. Initialize database with data
async function initializeData() {
  try {
    const Hospital = require('./models/Hospital');
    const count = await Hospital.countDocuments();
    
    // Always seed Telangana hospitals
    await seedService.checkAndSeedIfNeeded();
    
    // If database is empty, fetch HHS data
    if (count === 0) {
      console.log('📊 Performing initial data sync...');
      await hhsService.syncToDatabase();
    } else {
      console.log(`📊 Database has ${count} hospitals`);
    }
  } catch (error) {
    console.error('Error initializing data:', error);
  }
}

// 8. Register API routes
app.use('/api/hospitals', hospitalRoutes);
app.use('/api/favorites', favoriteRoutes);

// 9. Serve frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 10. Schedule daily data refresh at midnight
cron.schedule('0 0 * * *', async () => {
  console.log('🔄 Running scheduled refresh...');
  try {
    await hhsService.syncToDatabase();
    console.log('✅ Scheduled refresh completed');
  } catch (error) {
    console.error('❌ Scheduled refresh failed:', error);
  }
});

// 11. Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong!',
    error: err.message
  });
});

// 12. Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
```

**Flow explanation:**
1. Load .env variables
2. Import all dependencies
3. Create Express app
4. Setup middleware (parsers, CORS, static files)
5. Connect to MongoDB
6. Initialize data on first run
7. Register API routes
8. Start HTTP server

---

### Step 6: Create API Routes (20 minutes)

#### Hospital Routes (`routes/hospitals.js`)

```javascript
const express = require('express');
const router = express.Router();
const Hospital = require('../models/Hospital');
const hhsService = require('../services/hhsService');
const seedService = require('../services/seedService');

// GET /api/hospitals - Get all hospitals with filters
router.get('/', async (req, res) => {
  try {
    const { state, city, search, limit } = req.query;
    
    const filters = {
      state,
      city,
      search,
      limit: parseInt(limit) || 100
    };

    const hospitals = await hhsService.getHospitals(filters);
    
    res.json({
      success: true,
      count: hospitals.length,
      data: hospitals
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching hospitals',
      error: error.message
    });
  }
});

// GET /api/hospitals/states - Get unique states
router.get('/states', async (req, res) => {
  try {
    const states = await Hospital.distinct('state');
    res.json({
      success: true,
      data: states.filter(s => s).sort()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching states',
      error: error.message
    });
  }
});

// POST /api/hospitals/refresh - Manually refresh data
router.post('/refresh', async (req, res) => {
  try {
    const result = await hhsService.syncToDatabase();
    res.json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error refreshing data',
      error: error.message
    });
  }
});

// POST /api/hospitals/seed-telangana - Seed Telangana hospitals
router.post('/seed-telangana', async (req, res) => {
  try {
    const result = await seedService.seedTelanganaHospitals();
    res.json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error seeding Telangana hospitals',
      error: error.message
    });
  }
});

// GET /api/hospitals/map-data - Get hospitals for map display
router.get('/map-data', async (req, res) => {
  try {
    const { state, city } = req.query;
    
    const query = {
      latitude: { $exists: true, $ne: null },
      longitude: { $exists: true, $ne: null }
    };
    
    if (state) query.state = new RegExp(state, 'i');
    if (city) query.city = new RegExp(city, 'i');

    const hospitals = await Hospital.find(query)
      .limit(200)
      .select('hospitalId hospitalName state city address latitude longitude totalBeds availableBeds icuBeds phoneNumber')
      .sort({ hospitalName: 1 });

    res.json({
      success: true,
      count: hospitals.length,
      data: hospitals
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching map data',
      error: error.message
    });
  }
});

module.exports = router;
```

**Route patterns:**
- `GET /api/hospitals` - List hospitals
- `GET /api/hospitals/states` - Get states
- `POST /api/hospitals/refresh` - Refresh data
- `POST /api/hospitals/seed-telangana` - Seed local data
- `GET /api/hospitals/map-data` - Get map markers

---

### Step 7: Create External API Service (15 minutes)

Create `services/hhsService.js`:

```javascript
const axios = require('axios');
const Hospital = require('../models/Hospital');

class HHSService {
  constructor() {
    this.apiUrl = process.env.HHS_API_URL;
  }

  // Fetch data from HHS API
  async fetchHospitalData() {
    try {
      const response = await axios.get(this.apiUrl, {
        params: {
          $limit: 10000,  // Get 10,000 records
          $offset: 0      // Start from beginning
        },
        timeout: 30000    // 30 second timeout
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching HHS data:', error.message);
      throw error;
    }
  }

  // Sync API data to MongoDB
  async syncToDatabase() {
    try {
      const hospitalData = await this.fetchHospitalData();
      
      if (!hospitalData || hospitalData.length === 0) {
        return { success: false, message: 'No data available' };
      }

      let updatedCount = 0;
      let createdCount = 0;

      for (const item of hospitalData) {
        try {
          // Map API fields to our schema
          const hospitalDoc = {
            hospitalId: item.hospital_pk || `${item.hospital_name}-${item.state}`,
            hospitalName: item.hospital_name || 'Unknown Hospital',
            state: item.state || '',
            city: item.city || '',
            address: item.address || '',
            zipCode: item.zip || '',
            hospitalType: item.hospital_type || '',
            totalBeds: parseInt(item.all_adult_hospital_beds_7_day_avg) || 0,
            availableBeds: parseInt(item.all_adult_hospital_inpatient_beds_7_day_avg) || 0,
            icuBeds: parseInt(item.total_icu_beds_7_day_avg) || 0,
            availableIcuBeds: parseInt(item.icu_beds_used_7_day_avg) || 0,
            emergencyServices: true,
            latitude: parseFloat(item.geocoded_hospital_address?.latitude) || null,
            longitude: parseFloat(item.geocoded_hospital_address?.longitude) || null,
            lastUpdated: new Date()
          };

          // Upsert: update if exists, create if new
          await Hospital.findOneAndUpdate(
            { hospitalId: hospitalDoc.hospitalId },
            hospitalDoc,
            { upsert: true, new: true, setDefaultsOnInsert: true }
          );
          
          createdCount++;
        } catch (itemError) {
          console.error(`Error processing hospital:`, itemError.message);
          continue;
        }
      }

      return {
        success: true,
        created: createdCount,
        updated: updatedCount,
        total: createdCount + updatedCount,
        message: 'Hospital data synced successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: error.message
      };
    }
  }

  // Get hospitals with filters
  async getHospitals(filters = {}) {
    try {
      const query = {};
      
      if (filters.state) {
        query.state = new RegExp(filters.state, 'i');  // Case-insensitive
      }
      
      if (filters.city) {
        query.city = new RegExp(filters.city, 'i');
      }

      if (filters.search) {
        query.$or = [
          { hospitalName: new RegExp(filters.search, 'i') },
          { city: new RegExp(filters.search, 'i') },
          { state: new RegExp(filters.search, 'i') }
        ];
      }

      const hospitals = await Hospital.find(query)
        .limit(filters.limit || 100)
        .sort({ hospitalName: 1 });

      return hospitals;
    } catch (error) {
      throw error;
    }
  }
}

// Export single instance (singleton pattern)
module.exports = new HHSService();
```

**Key concepts:**
- **axios.get()** - Make HTTP GET request
- **upsert** - Update existing or insert new document
- **RegExp(pattern, 'i')** - Case-insensitive search
- **parseFloat()** - Convert string to number
- **Singleton** - One instance shared across app

---

### Step 8: Create Frontend (25 minutes)

#### HTML (`public/index.html`)

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Hospital Availability Finder</title>
    
    <!-- Bootstrap CSS -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <!-- Bootstrap Icons -->
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.0/font/bootstrap-icons.css">
    <!-- Leaflet for maps -->
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
    
    <style>
        body {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            padding: 20px 0;
        }
        #map {
            height: 600px;
            border-radius: 15px;
        }
        /* Additional CSS... */
    </style>
</head>
<body>
    <div class="container">
        <!-- Header -->
        <h1><i class="bi bi-hospital"></i> Hospital Availability Finder</h1>
        
        <!-- Search Filters -->
        <div class="search-section">
            <select id="stateFilter"></select>
            <input type="text" id="cityFilter" placeholder="City">
            <button onclick="searchHospitals()">Search</button>
        </div>
        
        <!-- Tabs -->
        <ul class="nav nav-tabs">
            <li><button data-bs-toggle="tab" data-bs-target="#all-hospitals">All Hospitals</button></li>
            <li><button data-bs-toggle="tab" data-bs-target="#map-view" onclick="initMap()">Map View</button></li>
            <li><button data-bs-toggle="tab" data-bs-target="#favorites" onclick="loadFavorites()">Favorites</button></li>
        </ul>
        
        <!-- Tab Content -->
        <div class="tab-content">
            <div id="all-hospitals" class="tab-pane active">
                <div id="hospitalsList"></div>
            </div>
            <div id="map-view" class="tab-pane">
                <div id="map"></div>
            </div>
            <div id="favorites" class="tab-pane">
                <div id="favoritesList"></div>
            </div>
        </div>
    </div>
    
    <!-- Scripts -->
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
    <script src="app.js"></script>
</body>
</html>
```

#### JavaScript (`public/app.js`)

```javascript
const API_BASE_URL = window.location.origin + '/api';
let favoritesCache = new Set();
let map = null;
let markersLayer = null;

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    loadStates();
    loadHospitals();
    loadFavoritesCache();
});

// Load states for dropdown
async function loadStates() {
    const response = await fetch(`${API_BASE_URL}/hospitals/states`);
    const data = await response.json();
    
    const select = document.getElementById('stateFilter');
    data.data.forEach(state => {
        const option = document.createElement('option');
        option.value = state;
        option.textContent = state;
        select.appendChild(option);
    });
}

// Load hospitals
async function loadHospitals(filters = {}) {
    const params = new URLSearchParams();
    if (filters.state) params.append('state', filters.state);
    if (filters.city) params.append('city', filters.city);
    
    const response = await fetch(`${API_BASE_URL}/hospitals?${params}`);
    const data = await response.json();
    
    displayHospitals(data.data);
}

// Display hospitals
function displayHospitals(hospitals) {
    const container = document.getElementById('hospitalsList');
    let html = '';
    
    hospitals.forEach(hospital => {
        const isFavorite = favoritesCache.has(hospital.hospitalId);
        
        html += `
            <div class="hospital-card">
                <h3>${hospital.hospitalName}</h3>
                <p>${hospital.city}, ${hospital.state}</p>
                <p>Beds: ${hospital.availableBeds}/${hospital.totalBeds}</p>
                <button onclick="toggleFavorite('${hospital.hospitalId}')">
                    ${isFavorite ? '★' : '☆'}
                </button>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

// Initialize map
function initMap() {
    if (map) return;  // Already initialized
    
    // Create map centered on Hyderabad
    map = L.map('map').setView([17.4065, 78.4772], 11);
    
    // Add tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
    
    // Create marker layer
    markersLayer = L.layerGroup().addTo(map);
    
    loadMapData();
}

// Load map data
async function loadMapData() {
    const response = await fetch(`${API_BASE_URL}/hospitals/map-data`);
    const data = await response.json();
    
    markersLayer.clearLayers();
    
    data.data.forEach(hospital => {
        if (hospital.latitude && hospital.longitude) {
            const marker = L.marker([hospital.latitude, hospital.longitude]);
            marker.bindPopup(`<b>${hospital.hospitalName}</b><br>${hospital.address}`);
            marker.addTo(markersLayer);
        }
    });
}

// Toggle favorite
async function toggleFavorite(hospitalId) {
    if (favoritesCache.has(hospitalId)) {
        // Remove
        await fetch(`${API_BASE_URL}/favorites/${hospitalId}`, { method: 'DELETE' });
        favoritesCache.delete(hospitalId);
    } else {
        // Add
        await fetch(`${API_BASE_URL}/favorites`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ hospitalId })
        });
        favoritesCache.add(hospitalId);
    }
    
    loadHospitals();  // Refresh display
}
```

**JavaScript concepts:**
- **fetch()** - Modern way to make HTTP requests
- **async/await** - Handle asynchronous operations
- **URLSearchParams** - Build query strings
- **DOM manipulation** - Update HTML dynamically
- **Event listeners** - Respond to user actions
- **Leaflet.js** - Create interactive maps

---

## Testing

### Test 1: Start Server
```bash
npm start
```

Expected output:
```
🚀 Server running on http://localhost:3000
✅ Connected to MongoDB
📊 Database has 0 hospitals
📍 Seeding Telangana hospitals...
✅ Telangana hospitals seeded: 15 created
```

### Test 2: Access Frontend
Open browser: http://localhost:3000

You should see:
- Hospital search interface
- Empty hospital list (initially)
- Map view tab
- Favorites tab

### Test 3: Seed Telangana Data
Click "Seed Telangana" button

Expected:
- Success message
- 15 hospitals appear
- Can filter by "Telangana" state

### Test 4: View Map
- Click "Map View" tab
- Should see map centered on Hyderabad
- 15 markers for Telangana hospitals
- Click marker to see popup

### Test 5: Add Favorite
- Click star icon on any hospital
- Switch to "Favorites" tab
- Hospital should appear there

---

## Common Issues & Solutions

### Issue 1: MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```

**Solution:**
- Start MongoDB: `mongod`
- Or use MongoDB Atlas cloud connection string

### Issue 2: Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::3000
```

**Solution:**
```bash
# Windows
taskkill /F /IM node.exe

# Linux/Mac
killall node

# Or change port in .env
PORT=3001
```

### Issue 3: Module Not Found
```
Error: Cannot find module 'express'
```

**Solution:**
```bash
npm install
```

### Issue 4: API Not Returning Data
**Solution:**
- Check MongoDB is running
- Check .env file configuration
- Look at server console for errors
- Test API directly: http://localhost:3000/api/hospitals

---

## Summary

You've built a full-stack web application with:
- ✅ Express.js backend
- ✅ MongoDB database
- ✅ External API integration
- ✅ RESTful API design
- ✅ Frontend with Bootstrap
- ✅ Interactive maps with Leaflet
- ✅ Favorites functionality
- ✅ Automated data refresh

**Key Learning Points:**
1. **Backend**: Express routing, middleware, error handling
2. **Database**: MongoDB schemas, indexes, queries
3. **API Design**: RESTful endpoints, filtering, pagination
4. **Frontend**: Fetch API, DOM manipulation, event handling
5. **Integration**: External APIs, data mapping, caching
6. **DevOps**: Environment variables, scheduling, deployment

---

## Next Steps

1. **Add Authentication**: User login/signup
2. **Add Filtering**: More filter options (bed availability, distance)
3. **Add Notifications**: Email alerts for bed availability
4. **Improve Maps**: Clustering, custom markers, geolocation
5. **Add Tests**: Unit tests, integration tests
6. **Deploy**: Heroku, Vercel, or AWS

**Congratulations! You've built a production-ready hospital finder application!** 🎉
