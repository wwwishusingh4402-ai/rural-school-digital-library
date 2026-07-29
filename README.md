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
- **Offline Storage & Cache Manager (Story 4)**: Enables users to manually select and download digital books for offline reading, view total storage usage, and manage cached items.
- **Storage Usage Calculation & Progress (Story 4)**: Calculates exact storage used by cached books (in KB/MB) along with browser storage quota estimates (`navigator.storage.estimate`).
- **Cache Item Management & Deletion (Story 4)**: Supports removing individual cached books or clearing all offline cache entries, freeing local storage.
- **Real-Time Cache UI Updates (Story 4)**: Dynamically updates storage metrics, cached item counts, and action buttons in real-time as books are downloaded or deleted.
- **Teacher Reading Progress Dashboard (Story 5)**: Provides teachers with a comprehensive dashboard to view, filter, and analyze student reading progress, page completion, and engagement.
- **Student Progress Summaries & Reports (Story 5)**: Lists all students with detailed progress summaries including pages read, completion percentages, total reading time, last active dates, and status badges.
- **Multi-Criteria Filtering (Story 5)**: Allows filtering student reading records dynamically by class, book title, date, or searching by student name/ID.
- **Aggregate Statistics Display (Story 5)**: Computes and displays real-time aggregate statistics, prominently featuring Average Pages Read per student, Total Monitored Students, Total Pages Read, and Average Completion Rate.
- **Student Reading Progress Component (Story 6)**: React component displaying a student's reading progress, including books read, pages completed, and last activity.
- **Progress Bars & Activity Dates (Story 6)**: Renders a user-friendly progress bar for each book showing page completion percentage along with the last activity date (`Last Activity: YYYY-MM-DD`).
- **Loading Spinner, Error Banner & Retry Functionality (Story 6)**: Displays a loading spinner while fetching progress data from `/api/student/progress`, a clear user-friendly error banner explaining progress data could not be loaded when API requests fail, and a "🔄 Retry" button inside the error banner to re-attempt fetching and hide the banner upon success.
- **Word Difficulty Detection (Story 7)**: Automatically analyzes book text and detects potentially difficult or complex words for rural school learners using frequency lists and NLP heuristics.
- **Automatic Highlighting (Story 7)**: Automatically highlights detected difficult words in the text reader with visual indicators so students can easily identify terms for lookup.
- **Explanation Suggestions (Story 7)**: Displays a list of suggested words for explanation relevant to rural learners directly above the reader text and inside the AI Reading Assistant panel.
- **Instant Clickable Explanation (Story 7)**: Allows students to click any highlighted word or suggestion chip to immediately trigger the AI explanation widget with definitions and local translations.
- **Automatic Popular Books Caching (Story 8)**: Automatically collects book usage statistics (`borrowedCount` & `readCount`), selects top N popular books, and caches them locally in the background for offline access.
- **Storage Quota & Eviction Management (Story 8)**: Checks available local device storage quota before auto-caching, automatically evicting least popular cached books if space is needed for higher-popularity books.
- **Digital Resource Upload Form (Story 9)**: Web form for teachers and librarians to upload PDF/EPUB books and educational resources into the library catalog with required metadata (title, author, language), MongoDB/GridFS file storage, file validation, real-time upload progress, loading indicator, and success/error status messages.
- **Grade & Group Access Permissions (Story 10)**: Interface for teachers and librarians to configure grade-level (`Grade 1` through `Grade 12`) and group-level (`Science Club`, `Advanced Readers`, `Group A`, etc.) access permissions for each book/resource.
- **Backend Permission Enforcement (Story 10)**: Stores permissions in MongoDB and local JSON schema, enforcing grade/group access rules on resource retrieval API endpoints (`GET /api/books`, `GET /api/books/:id`, `GET /api/books/file/:id`), returning `403 Forbidden` for unauthorized attempts.
- **Unauthorized Access Restriction (Story 10)**: Prevents unauthorized student users from viewing, borrowing, or reading restricted digital books and resources.

## Technologies Used
- **Frontend**: React, Vite, Service Worker API, Cache API, Vanilla CSS
- **Backend**: Node.js, Express, MongoDB (with local JSON file fallback)
- **API Endpoints**:
  - `GET /api/books` - Retrieve all books in catalog (supports grade/group permission filtering for students).
  - `GET /api/books/:id` - Retrieve single book details with permission enforcement (Story 10).
  - `POST /api/books` - Add a new book (Teacher / Librarian) with optional permission fields.
  - `POST /api/books/:id/permissions` (or `PUT /api/books/:id/permissions`) - Set/update grade and group access permissions for a book (Story 10).
  - `POST /api/books/:id/borrow` (or `POST /api/borrow/:id`) - Borrow an available book.
  - `POST /api/books/:id/return` (or `POST /api/return/:id`) - Return a borrowed book.
  - `GET/POST /api/ai/clarify` - AI word/phrase lookup and explanation.
  - `POST /api/nlp/difficult-words` - Perform NLP difficulty analysis on text and return detected difficult words (Story 7).
  - `GET /api/dashboard/progress` - Fetch student reading progress records with filtering (`class`, `book`, `date`, `search`).
  - `GET /api/student/progress` (or `/api/progress`) - Retrieve student reading progress records with book completion rates and last activity dates (Story 6).
  - `GET /api/dashboard/stats` - Retrieve aggregate reading summary statistics.
  - `GET /api/dashboard/filters` - Fetch available filter metadata options (classes, books, dates).
  - `POST /api/books/:id/read` (or `/api/read/:id`) - Increment book read popularity counter (Story 8).
  - `GET /api/books/popular` (or `/api/popularity`) - Retrieve top popular books sorted by usage statistics (`borrowedCount + readCount`) (Story 8).
  - `POST /api/books/upload` (or `/api/upload`) - Upload PDF/EPUB file and metadata into MongoDB/GridFS storage with grade/group permission options (Story 9 & 10).
  - `GET /api/books/file/:id` (or `/api/files/:id`) - Retrieve and download uploaded file resource with permission enforcement (Story 9 & 10).


## Story 7: Automatic Word Difficulty Detection & Suggestions

### Overview
Story 7 adds automatic word difficulty detection using basic NLP techniques and frequency lists to identify challenging vocabulary for rural school learners. Flagged words are automatically highlighted in the book reader, and explanation suggestions are displayed for instant click-to-explain interactions.

### Key Features Implemented in Story 7
1. **NLP Word Difficulty Detection**:
   - Integrates word frequency lists (distinguishing basic common words from rare/academic words).
   - Applies NLP heuristic rules (word length, syllable counting, domain technical terms in Science, Math, History, Literature, and Hindi).
2. **Automatic Visual Highlighting**:
   - Automatically detects and highlights flagged words in the text reader with soft amber background accents and distinct borders.
   - Includes a toggle switch (`⚡ Highlighting: ON / OFF`) allowing students to turn difficulty highlights on or off.
3. **Explanation Suggestions Bar & Widget Integration**:
   - Displays a "💡 Suggested Words for Explanation" bar above the book reader text.
   - Embeds clickable suggestion chips inside the AI Reading Assistant panel.
4. **Clickable Highlights & Instant Clarification**:
   - Clicking any highlighted word in the text OR any suggestion chip triggers the AI clarification widget instantly with definitions, context, and Hindi translation.

### Frontend & Backend Changes
- **Frontend**:
  - Added `difficultyDetector.js` NLP utility module.
  - Updated `App.jsx` and `renderInteractiveText` to automatically detect and style difficult words.
  - Updated `AiAssistantWidget.jsx` to render clickable suggested word chips.
  - Added CSS styles for highlighted difficult words and suggestion bars in `index.css`.
  - Added bilingual i18n support for Story 7 UI elements.
- **Backend**:
  - Added `POST /api/nlp/difficult-words` endpoint in `server.js` for server-side NLP difficulty analysis.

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
14. **Offline & Cache Manager Tab (Story 4)**:
    - Click the **💾 Offline & Cache** (or **💾 ऑफ़लाइन एवं कैश**) tab.
    - Confirm the storage dashboard shows total storage used, number of cached books, and network mode.
15. **Manual Selection & Offline Download (Story 4)**:
    - Under **Available Books for Offline Download**, click **⬇️ Download Offline** on any available book.
    - Verify that the button switches to loading state and the book immediately moves into the **Downloaded Books for Offline** list.
16. **Real-Time Storage & UI Updates (Story 4)**:
    - Confirm the **Storage Used** counter and **Cached Books** count update in real-time right after downloading.
    - Return to the **📚 Browse Digital Books** tab and verify the book displays a **💾 Cached** / **💾 ऑफ़लाइन** badge on its cover.
17. **Deleting Cached Books (Story 4)**:
    - Switch back to the **💾 Offline & Cache** tab.
    - Click **🗑️ Delete Cache** on a cached book.
    - Verify the book is immediately removed from local storage and cache, and storage usage metrics decrease instantly.
18. **Clear All Cache Action (Story 4)**:
    - Click **🗑️ Clear All Offline Cache** and confirm the prompt.
    - Verify all cached entries are removed and storage usage resets to 0 KB in real-time.
19. **Teacher Reading Dashboard Tab (Story 5)**:
    - Click the **📊 Teacher Dashboard** (or **📊 शिक्षक डैशबोर्ड**) tab.
    - Confirm the dashboard loads with summary statistics and a student reading progress report table.
20. **Aggregate Statistics & Average Pages Read (Story 5)**:
    - Verify that summary statistic cards are displayed at the top, showing **Average Pages Read**, **Total Students**, **Total Pages Read**, and **Avg. Completion Rate**.
21. **Filtering Progress Reports (Story 5)**:
    - Change the **Filter by Class** dropdown to `Class 5` or `Class 6`.
    - Change the **Filter by Book** dropdown to a specific book, or type a student's name into **Search Student Name or ID...**.
    - Confirm that the student list and aggregate statistics update dynamically based on the selected filters.
22. **Reset Filters Action (Story 5)**:
    - Click **🔄 Reset Filters**.
    - Confirm all filter controls reset to `All` and all student reading records are re-displayed.
23. **Student Reading Progress Tab (Story 6)**:
    - Click the **📈 Student Progress** (or **📈 छात्र प्रगति**) tab.
    - Confirm the student progress component loads and fetches reading progress records from the API (`/api/student/progress`).
24. **Progress Bars & Completion Metrics (Story 6)**:
    - Verify that each book card displays a list of books read with visual progress bars indicating completion percentage (`%`).
    - Confirm that the number of pages completed (`X / Y pages completed`) and completion status (`✓ Completed` / `⏳ In Progress`) are clearly shown.
25. **Last Activity Date Verification (Story 6)**:
    - Verify that each book card prominently displays the **Last Activity** date (`📅 Last Activity: YYYY-MM-DD`).
26. **Loading Spinner, Error Banner & Retry Functionality (Story 6)**:
    - **Loading Spinner**: Verify that a loading spinner (`Loading student reading progress data...`) is displayed while fetching progress.
    - **Error Banner**: Stop the backend server or simulate network failure. Verify that a clear, user-friendly error banner appears on API failure (`Unable to load student progress. Please check your connection or try again.`).
    - **Retry Button**: Click the functional **🔄 Retry** button inside the error banner to call the Progress API again. If the request succeeds (e.g., after restarting the server), verify that the error banner is automatically removed and the student progress data is displayed.
27. **Automatic Word Difficulty Highlighting (Story 7)**:
    - Open any book in the reader modal.
    - Verify that complex terms (e.g. `photosynthesis`, `chlorophyll`, `satyagraha`, `democracy`, `equation`, `asteroid`, `himalayas`, `परछाईं`) are automatically highlighted with soft amber indicators.
28. **Explanation Suggestions & Click-to-Explain (Story 7)**:
    - Verify that a "💡 Suggested Words for Explanation" bar appears above the reader text and inside the AI assistant panel.
    - Click any highlighted word in text or suggestion chip to verify that the AI assistant opens and displays definitions, context, and local translations instantly.
29. **Highlight Toggle (Story 7)**:
    - Click `⚡ Highlighting: ON/OFF` to toggle automatic difficulty highlighting on and off.
30. **Automatic Popular Book Caching (Story 8)**:
    - Launch the app or restore connection online.
    - Confirm the background worker automatically determines top popular books based on borrow and read counts (`borrowedCount + readCount`) and downloads them for offline use.
31. **Popularity API Endpoint Verification (Story 8)**:
    - Send a request to `GET /api/books/popular`.
    - Confirm that books are returned sorted descending by popularity score (`popularityScore = borrowedCount + readCount`).
32. **Read Counter Tracking (Story 8)**:
    - Open any book in the reader modal (`Read Offline`).
    - Confirm a `POST /api/books/:id/read` request is dispatched, incrementing the book's read counter and updating usage statistics in real-time.
33. **Storage Quota & Least Popular Book Eviction (Story 8)**:
    - Open the **💾 Offline & Cache** tab.
    - Confirm that total storage usage and popular auto-caching status are displayed.
    - Verify that when local storage quota limit is approached, the least popular cached books are automatically evicted to make room for higher-popularity titles without exceeding device limits.
34. **Upload Digital Resource Web Form (Story 9)**:
    - Open the app and navigate to the **✏️ Manage Collection (Teachers)** tab.
    - Confirm the **Upload Digital Books & Educational Resources** form is displayed with file dropzone and metadata fields.
35. **PDF / EPUB File Selection & Type Validation (Story 9)**:
    - Select a non-PDF/EPUB file (e.g. .png or .txt). Confirm an error message appears: `"Invalid file format! Only PDF (.pdf) and EPUB (.epub) files are allowed."`
    - Select a valid `.pdf` or `.epub` file. Confirm file details (name, size, format badge) appear inside the dropzone.
36. **Metadata Input & Submission (Story 9)**:
    - Enter required metadata: **Book Title**, **Author**, and **Language** (e.g. Title: "Wonders of Astronomy", Author: "Dr. Carl Sagan", Language: "English").
    - Click **Upload Digital Resource to Library**.
37. **Upload Progress Bar & Status Messages (Story 9)**:
    - Verify real-time progress percentage (0% - 100%) and button loading spinner during upload.
    - Upon completion, confirm a success notification banner appears: `"✅ "Wonders of Astronomy" (PDF) successfully uploaded to the library catalog!"`
    - Switch to **📚 Browse Digital Books** tab and verify the uploaded digital book appears in the catalog.
38. **Manage Access Permissions UI (Story 10)**:
    - Switch role to **👨‍🏫 Teacher / Librarian**. Click **🔒 Permissions** on any book card (or assign allowed grades/groups during resource upload/create).
    - Select specific allowed grades (e.g. `Grade 5`, `Grade 6`) and groups (e.g. `Science Club`), then click **Save Permissions**.
39. **Student Access Restriction & Enforcement (Story 10)**:
    - Switch role to **👨‍🎓 Student**, select `Grade 1` and `All Groups`.
    - Unauthorized users cannot view restricted resources because restricted books are automatically hidden based on the selected grade and group.

## Story 8: Automatic Popular Books Offline Caching & Storage Quota Management

### Overview
Story 8 introduces automatic background caching of popular digital books based on usage statistics (borrow and read counts). The application automatically identifies top popular books, downloads them for offline use, and manages local device storage limits by evicting the least popular cached items when space is tight.

### Key Features Implemented in Story 8
1. **Book Popularity Tracking**:
   - Collects and updates both `borrowedCount` and `readCount` statistics in MongoDB and local JSON storage.
   - Dispatches automatic read counter updates (`POST /api/books/:id/read`) whenever a student opens a book to read.
   - Exposes `GET /api/books/popular` API endpoint returning books sorted by combined popularity score (`borrowedCount + readCount`).
2. **Automatic Background Popular Caching**:
   - Automatically selects and downloads top N popular books for local offline access.
   - Operates asynchronously in the background when the app is online without blocking user interactions.
3. **Storage Quota Management & Eviction**:
   - Checks available local device storage quota using `navigator.storage.estimate()`.
   - Prevents auto-caching from exceeding device storage limits.
   - Evicts least popular cached books (titles with the lowest popularity score) if additional storage space is required to cache higher-popularity books.

## Story 9: Digital Resource Upload Form & GridFS File Storage

### Overview
Story 9 provides teachers and librarians with a web form to upload new digital books and educational resources (PDF and EPUB formats) into the digital library catalog. The feature stores uploaded files in MongoDB GridFS (with local file fallback), enforces file type and size validations, validates required metadata (title, author, language), and displays real-time upload progress and success/error status messages.

### Key Features Implemented in Story 9
1. **React Upload Web Form**:
   - Integrated inside the **✏️ Manage Collection (Teachers)** tab.
   - Includes drag & drop zone and file selector supporting PDF (`.pdf`) and EPUB (`.epub`) files.
   - Includes input fields for mandatory metadata: **Title**, **Author**, and **Language**, plus optional **Category** and **Description**.
2. **Express File Upload API & MongoDB/GridFS Storage**:
   - Implemented `POST /api/books/upload` (and `POST /api/upload`) using `multer` for multipart form data.
   - Stores file binary data directly into MongoDB GridFS bucket (`uploads`) when connected, or falls back to local storage directory.
   - Saves corresponding book entry to the library collection database so the resource immediately appears in the catalog.
   - Implemented `GET /api/books/file/:id` (and `GET /api/files/:id`) to download/retrieve uploaded resources.
3. **File Type & Size Validation**:
   - Validates file format: Only PDF (`.pdf`) and EPUB (`.epub`) files are accepted.
   - Enforces a 50MB maximum file size limit.
   - Displays clear error notifications if an invalid file format or oversized file is selected.
4. **Real-Time Upload Progress & Status Feedback**:
   - Tracks upload percentage (0% to 100%) using `XMLHttpRequest` upload progress events.
   - Displays animated progress bar track and button loading spinner (`⏳ Uploading... (45%)`).
   - Shows clear success notification banners on completed uploads and error banners on network or validation failures.

## Story 10: Grade & Group Resource Access Permission Controls

### Overview
Story 10 equips teachers and librarians with access permission controls to restrict digital books and educational resources by grade levels (`Grade 1` through `Grade 12`) or student groups (`Science Club`, `Advanced Readers`, `Group A`, etc.). Permissions are saved to the backend database and enforced on all resource retrieval endpoints so unauthorized students cannot view, borrow, or read restricted materials.

### Key Features Implemented in Story 10
1. **Permissions Assignment UI (`PermissionsModal.jsx` & `UploadForm.jsx`)**:
   - **Manage Permissions Modal**: Accessible from any book card for teachers and librarians via the `🔒 Permissions` action button. Includes multi-select grade and group controls and instant backend sync.
   - **Upload & Add Form Dropdowns**: Enables teachers/librarians to assign allowed grade levels and student groups when adding or uploading new digital resources.
   - **Visual Access Badges**: Displays clean access badges on book cards (e.g. `🌐 All Grades & Groups` or `🔒 Grade 5, Grade 6 | Science Club`).
2. **Backend Permission Logic & Storage (`backend/server.js`)**:
   - **Resource Schema Modification**: Updated `bookSchema` and fallback JSON data structures to include `allowedGrades` and `allowedGroups` arrays (defaulting to `['All']`).
   - **Update Permissions API**: Implemented `POST /api/books/:id/permissions` and `PUT /api/books/:id/permissions` endpoints to update access controls.
   - **Enforcement on Resource Retrieval**: Enforces grade/group permissions on `GET /api/books`, `GET /api/books/:id`, and file retrieval endpoints (`GET /api/books/file/:id`), returning `403 Forbidden` for unauthorized requests.
3. **Student Access Restriction & Filtering**:
   - **Role & Grade/Group Switcher Bar**: Provides user controls to switch between **Teacher/Librarian** mode and **Student** mode with grade and group selectors.
   - **Client-Side Filtering & Access Enforcement**: Unauthorized users cannot view restricted resources because restricted books are automatically hidden based on the selected grade and group.

> An enterprise-grade, low-bandwidth, offline-first digital library platform built with Node.js, Express, MongoDB, and AI capabilities to empower rural school students and educators with seamless access to educational textbooks and learning tools.

---

## 🌟 Project Overview

The Rural School Digital Library is designed specifically for rural educational environments where internet connectivity is intermittent, slow, or unavailable. It provides a modern, fast, and accessible digital library experience across desktop and mobile browsers. 

Key goals of the project:
* **Offline Accessibility**: Download textbooks locally and read without an active internet connection.
* **Low-Bandwidth Optimization**: Lightweight assets, minimal payload sizes, and responsive pagination.
* **Interactive AI Learning**: Simplified explanations for complex concepts in both English and Hindi.
* **Role-Based Portals**: Dedicated interfaces for Students, Teachers/Librarians, and Administrators.

---

## 🚀 Features Implemented (Stories 1–28)

The application includes 28 fully implemented feature modules (Stories 1 to 28) organized into logical functional areas:

### 📖 1. Library Catalog & Navigation
* **Story 1: Basic Digital Library Interface** — Interactive HTML/CSS digital library template with responsive catalog layout.
* **Story 2: Category & Subject Tagging System** — Filter and organize books by grade levels, subjects (Science, Math, Social Studies), and custom tags.
* **Story 7: Book Catalog & Pagination** — Paginated browsing across 28+ digital textbooks with local language i18n support.
* **Story 13: Low-Bandwidth Digital Library** — Ultra-lightweight catalog presentation optimized for slow 2G/3G connectivity in rural areas.
* **Story 14: Real-time Multi-Criteria Search & Filter** — Instant keyword search combined with subject, grade level, and availability filters.
* **Story 24: Student Book Request & Peer Upvoting** — Allows students to request new book titles and upvote suggestions from classmates.

### 🤖 2. AI Concept Tutor & NLP Workbench
* **Story 4: AI Feedback Workbench** — Interactive interface for rating AI explanations and submitting student comprehension feedback.
* **Story 5: Express NLP API Backend** — Node.js Express server integration using Hugging Face Transformer models (Flan-T5) to simplify educational text passages.
* **Story 28: AI Explanation Display & Feedback Controls** — Interactive UI modal displaying AI-generated explanations with one-click rating and feedback options.

### ⚡ 3. Low-Bandwidth, Offline Reading & Sync
* **Story 3: Offline Reading Engine** — IndexedDB and LocalStorage persistent caching allowing uninterrupted reading during network dropouts.
* **Story 9: Low-Bandwidth Progress Sync Engine** — Queue-based offline progress tracking that syncs reading position when network connectivity resumes.
* **Story 15: Distraction-Free Reader Pro** — Fullscreen reading interface supporting dark mode toggle, font size adjustments, line spacing, and bookmarking.
* **Story 17: Progress Tracking & Background Sync** — Automatic background syncing of page position, reading duration, and completion milestones.
* **Story 18: Offline Storage & Cache Inspector** — Storage quota manager allowing users to inspect cached books, clear local cache, and monitor storage usage.

### 📊 4. Database Models & Analytics Backend
* **Story 6: MongoDB Book Schema Data Model** — Mongoose schema defining book metadata, ISBN, stock quantity, available copies, and grade tags.
* **Story 8: Database Data Model Inspector** — Developer and admin inspection interface for reviewing MongoDB database collections and schema structures.
* **Story 10: Student Reading Progress Mongoose Integration** — Mongoose `StudentProgress` data model tracking active readers, completed milestones, and query performance.
* **Story 11: Mongoose Database Operations Workbench** — Full CRUD management workbench for books, issue records, and user accounts.
* **Story 12: End-to-End Mongoose Integration** — Connects frontend reading state directly to backend MongoDB models with real-time UI updates.

### 🛡️ 5. Role-Based Portals, Security & Administration
* **Story 16: Authentication & Navigation Header** — Global navigation bar displaying current user session, quick login/logout, and role indicators.
* **Story 19: Multilingual i18n Translation Manager** — Dynamic language switcher supporting English and Hindi UI localizations.
* **Story 20: Enterprise Admin Dashboard & CRUD APIs** — Centralized admin portal for viewing high-level metrics, system statistics, and inventory control.
* **Story 21: Student Borrowing & Return Management** — Interactive 14-day book issuance system with due date tracking and automated return calculations.
* **Story 22: Educator & Teacher Control Console** — Specialized dashboard for teachers to monitor student reading metrics, approve book requests, and assign reading material.
* **Story 23: Student Personal Reading Dashboard** — Personal dashboard showing currently borrowed books, reading streaks, wishlist items, and completion badges.
* **Story 25: Book Audit Trail & Soft Delete System** — Soft deletion system with a Recycle Bin restore feature and full audit logging for catalog changes.
* **Story 26: User Profile & Security Settings** — User management portal for updating profile details, selecting avatars, and changing passwords securely.
* **Story 27: System Security & Session Auth Guard** — Role-Based Access Control (RBAC) route guard protecting administrative pages based on user roles (`student`, `teacher`, `admin`).

---

## 🛠️ Tech Stack

* **Frontend**: Vanilla HTML5, Vanilla CSS3 (Design Tokens, Glassmorphism, CSS Grid & Flexbox), Modern ES6 JavaScript (No heavyweight framework required).
* **Backend**: Node.js, Express.js REST API.
* **Database**: MongoDB with Mongoose ORM (includes built-in seamless in-memory fallback store for offline development).
* **AI / NLP**: Hugging Face Inference API / Transformers (Flan-T5 model integration).
* **Offline Storage & Sync**: IndexedDB API, ServiceWorker Caching, LocalStorage.
* **Authentication & Security**: Session Storage, Client Auth Guards (`auth-guard.js`), SHA-256 password hashing logic.

---

## 📁 Project Structure

```
Rural school digital lib/
├── assets/                    # Static assets (images, icons, vectors)
├── models/                    # Mongoose database models (Book, User, StudentProgress, etc.)
├── index.html                 # Catalog Manager & Add Book Page
├── dashboard.html             # General Library Home Dashboard
├── student-dashboard.html     # Student Learning Portal (Story 23)
├── teacher-dashboard.html     # Educator Console & Approvals (Story 22)
├── admin-dashboard.html       # Enterprise Admin Console (Story 20)
├── profile.html               # User Profile & Security Settings (Story 26)
├── login.html                 # Authentication & Login Page
├── story1.html - story28.html # Individual Feature Story Web Interfaces (Stories 1 to 28)
├── app.js                     # Core frontend application logic
├── server.js                  # Express REST API backend server
├── auth-guard.js              # Session & Role-Based Access Control (RBAC) Guard
├── auth-header-init.js        # Navigation Header Initialization
├── nav-global.js              # Global Navigation & UI Dropdown Script
├── styles.css                 # Primary Design System & CSS Utility Token Library
├── package.json               # Node.js project manifest and script dependencies
└── README.md                  # Project documentation
```

---

## ⚙️ Installation & Setup

### Prerequisites
* **Node.js** (v18+ recommended)
* **npm** (comes with Node.js)
* **MongoDB** *(Optional: An automatic in-memory fallback store is enabled if MongoDB is not running locally)*

### Steps

1. **Clone the Repository**
   ```bash
   git clone https://github.com/wwwishusingh4402-ai/rural-school-digital-library.git
   cd "Rural school digital lib"
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment Variables**
   Create a `.env` file in the root directory (or copy from `.env.example`):
   ```bash
   cp .env.example .env
   ```

4. **Run Development Server**
   ```bash
   npm run dev
   # OR
   npm start
   ```

5. **Access the Application**
   Open your browser and navigate to:
   `http://localhost:5000`

---

## 🔑 Environment Variables

Create a `.env` file in the root directory containing the following variables:

| Variable | Default Value | Description |
| :--- | :--- | :--- |
| `PORT` | `5000` | Port on which the Express server listens. |
| `MONGODB_URI` | `mongodb://localhost:27017/rural_library` | MongoDB connection URI string. |
| `HF_API_KEY` | `hf_xxxxxxxxxxxxxxxxxxxxxxxxx` | Hugging Face API key for AI text simplification models. |
| `NODE_ENV` | `development` | Application environment (`development` or `production`). |

---

## 📖 How to Use

### Demo Access Credentials

| Role | Email | Password | Access Portal |
| :--- | :--- | :--- | :--- |
| **Student** | `student@school.edu.in` | `student123` | Student Learning Portal ([student-dashboard.html](file:///c:/Users/soura/OneDrive/Desktop/supriya%20kumari/Rural%20school%20digital%20lib/student-dashboard.html)) |
| **Teacher / Librarian** | `teacher@school.edu.in` | `teacher123` | Educator Console ([teacher-dashboard.html](file:///c:/Users/soura/OneDrive/Desktop/supriya%20kumari/Rural%20school%20digital%20lib/teacher-dashboard.html)) |
| **Admin** | `admin@school.edu.in` | `admin123` | Master Admin Console ([admin-dashboard.html](file:///c:/Users/soura/OneDrive/Desktop/supriya%20kumari/Rural%20school%20digital%20lib/admin-dashboard.html)) |

### User Workflow

1. **Log In**: Open `login.html` and sign in using any of the demo credentials above.
2. **Browse & Search Catalog**: Navigate to the Library Catalog to search for books by subject, title, or grade level.
3. **Read Offline**: Open a book in the Distraction-Free Reader (`story15.html`). The content automatically caches locally in IndexedDB for offline reading.
4. **Use AI Explanation**: Select or view complex science/math text passages to generate simplified explanations in Hindi or English using the AI Concept Tutor (`story28.html`).
5. **Manage & Request Books**: Students can request new books (`story24.html`), while Teachers and Admins can approve requests and update catalog inventory (`teacher-dashboard.html` / `admin-dashboard.html`).

---

## 📸 Screenshots

> *Place screenshots of the main application interfaces here.*

| Home Catalog Dashboard | Distraction-Free Offline Reader |
| :---: | :---: |
| ![Catalog Dashboard](assets/screenshot-catalog.png) | ![Offline Reader](assets/screenshot-reader.png) |

| Student Dashboard | Admin Console |
| :---: | :---: |
| ![Student Portal](assets/screenshot-student.png) | ![Admin Dashboard](assets/screenshot-admin.png) |

---

## 🔮 Future Improvements

Planned features for future iterations:
* 🎙️ **Voice-to-Text & Audiobooks**: Speech synthesis support for listening to textbook passages in local dialects.
* 📱 **Native Progressive Web App (PWA)**: Enhanced standalone mobile app installation with background push notifications.
* 📶 **Peer-to-Peer Local Mesh Sharing**: Direct device-to-device textbook transfer over local Wi-Fi hotspots without internet.
* 📈 **Advanced Learning Analytics**: Deep insights into student reading comprehension and subject difficulty levels.

---

## 🤝 Contributing

Contributions are welcome! Follow these steps to contribute:
1. Fork the repository.
2. Create a new feature branch (`git checkout -b feature/amazing-feature`).
3. Commit your changes (`git commit -m "Add amazing feature"`).
4. Push to the branch (`git push origin feature/amazing-feature`).
5. Open a Pull Request.

---

## 📜 License

This project is open-source and licensed under the **MIT License**.

---

## ✍️ Author

**Rural School Digital Library (GyanGanga) Development Team**  
*Empowering rural education through low-bandwidth digital library technology.*
