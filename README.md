# Hospital Availability Finder

A web application to help users find hospitals near them with available beds, ICU capacity, and emergency rooms.

## Features

- **Real-time Hospital Data**: Pulls data from U.S. HHS Hospital Capacity API
- **Location Visualization**: Integrated with Google Maps for easy navigation
- **Smart Caching**: MongoDB caching with daily automatic refresh
- **Favorites**: Save your preferred hospitals for quick access
- **Search & Filter**: Find hospitals by state, city, or name

## Tech Stack

- **Backend**: Express.js
- **Database**: MongoDB with Mongoose
- **Frontend**: Bootstrap 5, Vanilla JavaScript
- **APIs**: HHS Hospital Capacity API, Google Maps API

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- Google Maps API Key

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables in `.env`:
   - Set your MongoDB URI
   - Add your Google Maps API Key

3. Start MongoDB (if using local):
   ```bash
   mongod
   ```

4. Run the application:
   ```bash
   npm start
   ```
   or for development with auto-reload:
   ```bash
   npm run dev
   ```

5. Open your browser and navigate to:
   ```
   http://localhost:3000
   ```

## API Endpoints

- `GET /api/hospitals` - Get all hospitals with optional filters
- `GET /api/hospitals/search` - Search hospitals by state/city
- `GET /api/hospitals/refresh` - Manually trigger data refresh
- `POST /api/favorites` - Add a hospital to favorites
- `DELETE /api/favorites/:id` - Remove from favorites
- `GET /api/favorites` - Get all favorite hospitals

## Usage

1. **Browse Hospitals**: View available hospitals with bed capacity data
2. **Search**: Filter by state or city using the search form
3. **Map View**: Click on hospital addresses to view on Google Maps
4. **Favorites**: Click the star icon to save hospitals to your favorites

## Data Refresh

Hospital data is automatically refreshed daily at midnight. You can also manually refresh using the "Refresh Data" button.

## Notes

- Replace `YOUR_GOOGLE_MAPS_API_KEY_HERE` in `.env` with your actual Google Maps API key
- The application uses the public HHS Hospital Capacity API (no authentication required)
