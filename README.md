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
- **Book Borrowing Workflow (Story 2)**: Allows students to borrow available books, view borrowing status, and return borrowed books.
- **Borrowing Status Indicators (Story 2)**: Displays clear status badges (`Available`, `Borrowed`, `Unavailable`) and total borrow counts per book.
- **Graceful Error Handling (Story 2)**: Handles edge cases gracefully, such as unavailable books, already borrowed books, and offline borrowing attempts.
- **Local Language Support / Localization (Story 2)**: Toggles the borrowing workflow UI, button labels, status indicators, and notification messages between English and local language (Hindi).
- **Embedded AI Assistant Widget (Story 3)**: Embeds a dedicated AI assistant widget on the book reader screen with low-bandwidth optimized controls.
- **Text Highlighting & Detection (Story 3)**: Allows students to highlight any word or multi-word phrase in the reader text area, automatically detecting and passing the selection to the widget.
- **Explanation Request Action & Loading Feedback (Story 3)**: Provides an explanation request button that queries the clarification service, showing real-time loading state and offline cached responses.

## Technologies Used
- **Frontend**: React, Vite, Service Worker API, Vanilla CSS
- **Backend**: Node.js, Express, MongoDB (with local JSON file fallback)
- **API Endpoints**:
  - `GET /api/books` - Retrieve all books in catalog.
  - `POST /api/books` - Add a new book (Teacher / Librarian).
  - `POST /api/books/:id/borrow` (or `POST /api/borrow/:id`) - Borrow an available book.
  - `POST /api/books/:id/return` (or `POST /api/return/:id`) - Return a borrowed book.
  - `GET/POST /api/ai/clarify` - AI word/phrase lookup and explanation.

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
7. **Borrow Available Book (Story 2)**:
   - While online, click **Borrow Book** on an available book card.
   - The status badge updates to **Borrowed**, the borrow count increments, and a success banner appears.
8. **Unavailable Book Handling (Story 2)**:
   - Locate an unavailable book (marked **Unavailable** with a disabled button).
   - Confirm that unavailable books cannot be borrowed and display clear status indicators.
9. **Offline Borrowing Error Handling (Story 2)**:
   - Disconnect internet / switch to Offline mode.
   - Click the **Borrow Book** button.
   - A user-friendly error message is displayed: `"You are offline. Please connect to the internet to borrow books."`
10. **Local Language Support Verification (Story 2)**:
    - Click the language toggle button in the header (`🌐 English` / `🌐 हिंदी`).
    - Verify that borrowing buttons, status indicators, tabs, and notification messages translate instantly into Hindi.
11. **Embedded AI Assistant Widget (Story 3)**:
    - Click **Read Offline** on any book to open the reader screen.
    - Confirm the AI Assistant Widget is embedded on the right sidebar panel with low-bandwidth styled controls.
12. **Text Highlighting & Selection (Story 3)**:
    - Highlight any word or multi-word phrase in the reader text area.
    - Confirm that the highlighted selection is detected and automatically displayed in the widget input and selection badge.
13. **Request Explanation & Loading State (Story 3)**:
    - Click the **✨ Explain** (or **✨ व्याख्या का अनुरोध करें**) button in the widget.
    - Confirm the loading spinner appears while querying, followed by the definition, context, local translation, and cache status.