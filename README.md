# 📚 Rural School Digital Library (ज्ञानगंगा Digital Lib)

> An enterprise-grade, low-bandwidth, offline-first digital library platform built with Node.js, Express, MongoDB, and AI capabilities to empower rural school students and educators with seamless access to educational textbooks and learning tools.

---

## 🌟 Project Overview

The **Rural School Digital Library (ज्ञानगंगा Digital Lib)** is designed specifically for rural educational environments where internet connectivity is intermittent, slow, or unavailable. It provides a modern, fast, and accessible digital library experience across desktop and mobile browsers. 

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

**Rural School Digital Library (ज्ञानगंगा) Development Team**  
*Empowering rural education through low-bandwidth digital library technology.*