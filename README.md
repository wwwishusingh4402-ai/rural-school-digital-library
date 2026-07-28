# 📚 Rural School Digital Library (ज्ञानगंगा Digital Lib)

> An enterprise-grade, offline-first digital library platform built with Node.js, Express, MongoDB, and Hugging Face AI to empower rural Indian school students and educators with seamless digital textbook access.

---

## 🌟 Key Features & Highlights

### 1. 🎓 Role-Based Access Control (RBAC) & Portals
- **Student Learning Portal (`student-dashboard.html`)**: Interactive catalog search, book details modal, 14-day book borrowing & returns, reading history timeline, saved wishlist, AI explanation tutor, reading streak counter, and notifications drawer.
- **Educator Console (`teacher-dashboard.html`)**: Catalog CRUD management, student reading metrics, book procurement request approvals queue, category domain manager, and reports.
- **Master Admin Console (`admin-dashboard.html`)**: User directory management, pending teacher account approval queue, SVG analytics charts, CSV report exports, and system security controls.
- **User Profile Portal (`profile.html`)**: Personal details editing, avatar picture picker, password changes (SHA-256), activity timeline audit, and system preferences.

### 2. 🤖 AI Concept Tutor (Hugging Face Flan-T5)
- Integrates Hugging Face NLP models via REST APIs to explain complex science and math passages into simplified Hindi and English learning summaries with feedback rating controls.

### 3. ⚡ Low-Bandwidth Offline Sync Engine
- IndexedDB and ServiceWorker caching allow rural students to download digital textbooks once and read uninterrupted during network drops.

---

## 🛠️ Technology Stack

- **Frontend**: HTML5, Vanilla CSS3 (Design Tokens, Glassmorphism, CSS Grid & Flexbox), Modern ES6 JavaScript.
- **Backend Server**: Node.js, Express.js REST API.
- **Database**: MongoDB & Mongoose ORM (with seamless in-memory fallback store).
- **AI Integration**: Hugging Face Transformers API (Flan-T5).
- **State & Storage**: IndexedDB, LocalStorage, SessionStorage.

---

## 🚀 Quick Start & Local Setup

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB (Optional: Automatic in-memory fallback enabled if MongoDB is offline)

### Installation
```bash
# 1. Clone repository
git clone https://github.com/wwwishusingh4402-ai/rural-school-digital-library.git
cd rural-school-digital-library

# 2. Install dependencies
npm install

# 3. Environment configuration
cp .env.example .env

# 4. Start Express Server
npm start
# Server listens at http://localhost:5000
```

---

## 🔑 Demo Access Credentials

| Role | Email | Password | Access Portal |
| :--- | :--- | :--- | :--- |
| **Student** | `student@school.edu.in` | `student123` | Student Learning Portal |
| **Teacher / Librarian** | `teacher@school.edu.in` | `teacher123` | Educator & Admin Console |

---

## 📄 License & Attribution

Developed for **Rural School Digital Library (ज्ञानगंगा)**. Open-source educational technology platform.