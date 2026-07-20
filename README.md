# GyanGanga - Rural School Digital Library

## Project Description
GyanGanga is an offline-capable digital library and reading application designed for students in rural schools. The application caches digital books and static assets using a service worker, allowing students to browse and read book collections even when the internet is disconnected.

## Actual Features
- **Offline Library Access**: Caches the catalog of digital books for offline reading.
- **Connection & Cache Monitoring**: Automatically detects connection changes, showing whether the app is reading live data or offline cached data.
- **Auto and Manual Sync**: Syncs the library automatically when the connection is restored, with support for manual synchronization.
- **Librarian Desk**: Allows teachers and librarians to add new books to the digital collection (available in online mode).
- **AI Reading Assistant**: AI Reading Assistant helps students understand selected words while reading.
- **Theme Selection**: Supports Light and Dark modes.

## Technologies Used
- **Frontend**: React, Vite, Service Worker API, Vanilla CSS
- **Backend**: Node.js, Express, MongoDB (with local JSON file fallback)

## How to Run Frontend and Backend

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   npm start
   ```
   *(Note: The server runs on port 5000. It connects to MongoDB if available, otherwise it falls back to a local JSON file database).*

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open the displayed local URL in your web browser (typically `http://localhost:5173`).

## Simple Demo & Testing Steps

1. **Verify Online Mode**:
   - Ensure the server is running and internet is active.
   - Open the app. The header status badge will show green **Online** status, and the cache status displays **LIVE (NETWORK)**.
2. **Go Offline**:
   - Disconnect the internet or set browser DevTools Network tab to **Offline**.
   - The status badge will change to red **Offline Mode**, and the cache status displays **Offline (Fresh Cache)**.
3. **Verify Offline Persistence**:
   - Refresh the browser page while remaining offline.
   - The app loads successfully, and the list of books remains fully visible.
4. **Read Books Offline**:
   - Click **Read Offline** on any cached book.
   - Open the book and verify you can read it offline.
5. **Auto-Sync on Restored Connection**:
   - Turn internet back ON (or disable the "Offline" throttling).
   - The library syncs automatically in the background, and a banner displays `Sync completed automatically.`
6. **Manual Sync**:
   - While online, click the **Sync Library** button.
   - The app updates from the server and displays `Collection synced successfully.`