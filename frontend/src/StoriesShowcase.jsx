import React, { useState } from 'react';

export default function StoriesShowcase({ language = 'en' }) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeStoryModal, setActiveStoryModal] = useState(null);

  const storiesData = [
    { id: 1, title: 'Basic Digital Library Interface', category: 'Catalog', desc: 'Interactive HTML/CSS digital library template with responsive catalog layout.', file: 'story1.html' },
    { id: 2, title: 'Category & Subject Tagging System', category: 'Catalog', desc: 'Filter and organize books by grade levels, subjects (Science, Math, Social Studies), and custom tags.', file: 'story2.html' },
    { id: 3, title: 'Offline Reading Engine', category: 'Offline & Sync', desc: 'IndexedDB and LocalStorage persistent caching allowing uninterrupted reading during network dropouts.', file: 'story3.html' },
    { id: 4, title: 'AI Feedback Workbench', category: 'AI & NLP', desc: 'Interactive interface for rating AI explanations and submitting student comprehension feedback.', file: 'story4.html' },
    { id: 5, title: 'Express NLP API Backend', category: 'AI & NLP', desc: 'Node.js Express server integration using Hugging Face Transformer models (Flan-T5) to simplify text.', file: 'story5.html' },
    { id: 6, title: 'MongoDB Book Schema Model', category: 'Database & Analytics', desc: 'Mongoose schema defining book metadata, ISBN, stock quantity, available copies, and grade tags.', file: 'story6.html' },
    { id: 7, title: 'Book Catalog & Pagination', category: 'Catalog', desc: 'Paginated browsing across digital textbooks with local language i18n support.', file: 'story7.html' },
    { id: 8, title: 'Database Model Inspector', category: 'Database & Analytics', desc: 'Developer inspection interface for reviewing MongoDB database collections and schema structures.', file: 'story8.html' },
    { id: 9, title: 'Low-Bandwidth Progress Sync', category: 'Offline & Sync', desc: 'Queue-based offline progress tracking that syncs reading position when network connectivity resumes.', file: 'story9.html' },
    { id: 10, title: 'Student Reading Progress Model', category: 'Database & Analytics', desc: 'Mongoose StudentProgress data model tracking active readers and completed milestones.', file: 'story10.html' },
    { id: 11, title: 'Mongoose Operations Workbench', category: 'Database & Analytics', desc: 'Full CRUD management workbench for books, issue records, and user accounts.', file: 'story11.html' },
    { id: 12, title: 'End-to-End Database Integration', category: 'Database & Analytics', desc: 'Connects frontend reading state directly to backend MongoDB models with real-time UI updates.', file: 'story12.html' },
    { id: 13, title: 'Low-Bandwidth Presentation Engine', category: 'Offline & Sync', desc: 'Ultra-lightweight catalog presentation optimized for slow 2G/3G connectivity in rural areas.', file: 'story13.html' },
    { id: 14, title: 'Real-time Search & Filter', category: 'Catalog', desc: 'Instant keyword search combined with subject, grade level, and availability filters.', file: 'story14.html' },
    { id: 15, title: 'Distraction-Free Reader Pro', category: 'Offline & Sync', desc: 'Fullscreen reading interface supporting dark mode toggle, font size adjustments, and line spacing.', file: 'story15.html' },
    { id: 16, title: 'Authentication & Session Header', category: 'RBAC & Portals', desc: 'Global navigation bar displaying current user session, quick login/logout, and role indicators.', file: 'story16.html' },
    { id: 17, title: 'Background Progress Sync Engine', category: 'Offline & Sync', desc: 'Automatic background syncing of page position, reading duration, and completion milestones.', file: 'story17.html' },
    { id: 18, title: 'Offline Cache Storage Manager', category: 'Offline & Sync', desc: 'Storage quota manager allowing users to inspect cached books, clear local cache, and monitor storage.', file: 'story18.html' },
    { id: 19, title: 'Multilingual i18n Engine', category: 'RBAC & Portals', desc: 'Dynamic language switcher supporting English and Hindi UI localizations.', file: 'story19.html' },
    { id: 20, title: 'Enterprise Admin Dashboard', category: 'RBAC & Portals', desc: 'Centralized admin portal for viewing high-level metrics, system statistics, and inventory control.', file: 'story20.html' },
    { id: 21, title: 'Student Borrowing & Return System', category: 'RBAC & Portals', desc: 'Interactive 14-day book issuance system with due date tracking and automated return calculations.', file: 'story21.html' },
    { id: 22, title: 'Educator Control Console', category: 'RBAC & Portals', desc: 'Specialized dashboard for teachers to monitor student reading metrics, approve book requests, and assign materials.', file: 'story22.html' },
    { id: 23, title: 'Student Personal Reading Dashboard', category: 'RBAC & Portals', desc: 'Personal dashboard showing currently borrowed books, reading streaks, wishlist items, and completion badges.', file: 'story23.html' },
    { id: 24, title: 'Student Book Requests & Upvoting', category: 'RBAC & Portals', desc: 'Allows students to request new book titles and upvote suggestions from classmates.', file: 'story24.html' },
    { id: 25, title: 'Soft Delete & Audit Trail', category: 'Database & Analytics', desc: 'Soft deletion system with a Recycle Bin restore feature and full audit logging for catalog changes.', file: 'story25.html' },
    { id: 26, title: 'User Profile & Security Settings', category: 'RBAC & Portals', desc: 'User management portal for updating profile details, selecting avatars, and changing passwords securely.', file: 'story26.html' },
    { id: 27, title: 'Role-Based Access Control Guard', category: 'RBAC & Portals', desc: 'Role-Based Access Control (RBAC) route guard protecting administrative pages based on user roles.', file: 'story27.html' },
    { id: 28, title: 'AI Explanation Display & Feedback', category: 'AI & NLP', desc: 'Interactive UI modal displaying AI-generated explanations with one-click rating and feedback options.', file: 'story28.html' }
  ];

  const categories = ['All', 'Catalog', 'AI & NLP', 'Offline & Sync', 'Database & Analytics', 'RBAC & Portals'];

  const filteredStories = selectedCategory === 'All'
    ? storiesData
    : storiesData.filter(s => s.category === selectedCategory);

  const txt = {
    en: {
      title: '🏛️ General Library Dashboard & Feature Hub',
      subtitle: 'Explore and manage all integrated educational library modules, AI reading assistants, offline sync managers, and administrative control tools.',
      btnLaunch: '🚀 Open Module View'
    },
    hi: {
      title: '🏛️ सामान्य पुस्तकालय डैशबोर्ड एवं फ़ीचर हब',
      subtitle: 'सभी एकीकृत शैक्षिक पुस्तकालय मॉड्यूल, AI पठन सहायक, ऑफ़लाइन सिंक प्रबंधक, और प्रशासनिक नियंत्रण उपकरणों का अन्वेषण करें।',
      btnLaunch: '🚀 मॉड्यूल देखें'
    }
  }[language] || txt.en;

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)',
        color: '#fff',
        padding: '24px',
        borderRadius: '16px',
        marginBottom: '24px',
        boxShadow: '0 10px 25px -5px rgba(0,0,0,0.2)'
      }}>
        <h2 style={{ fontSize: '1.75rem', fontWeight: '700', margin: '0 0 8px 0', color: '#c084fc' }}>
          {txt.title}
        </h2>
        <p style={{ margin: '0 0 16px 0', color: '#e9d5ff', fontSize: '0.95rem' }}>
          {txt.subtitle}
        </p>

        {/* Category filter pills */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              style={{
                background: selectedCategory === cat ? '#9333ea' : 'rgba(255,255,255,0.15)',
                color: '#fff',
                border: 'none',
                padding: '6px 14px',
                borderRadius: '20px',
                fontSize: '0.85rem',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Stories Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
        {filteredStories.map(story => (
          <div key={story.id} style={{
            background: '#fff',
            borderRadius: '14px',
            padding: '20px',
            border: '1px solid #e2e8f0',
            boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
            display: 'flex',
            flexDirection: 'column',
            justify: 'space-between'
          }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ background: '#f3e8ff', color: '#7e22ce', padding: '2px 8px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '700' }}>
                  {story.category}
                </span>
                <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: '600' }}>Module #{story.id}</span>
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: '#0f172a', margin: '0 0 8px 0' }}>
                {story.title}
              </h3>
              <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '0 0 16px 0', lineHeight: '1.4' }}>
                {story.desc}
              </p>
            </div>

            <button
              onClick={() => setActiveStoryModal(story)}
              style={{
                width: '100%',
                background: '#7e22ce',
                color: '#fff',
                border: 'none',
                padding: '10px',
                borderRadius: '8px',
                fontWeight: '600',
                fontSize: '0.85rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justify: 'center',
                gap: '6px'
              }}
            >
              {txt.btnLaunch}
            </button>
          </div>
        ))}
      </div>

      {/* Embedded Story Modal Viewer */}
      {activeStoryModal && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(15, 23, 42, 0.75)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 2000,
          padding: '20px'
        }}>
          <div style={{
            background: '#fff',
            borderRadius: '16px',
            width: '100%',
            maxWidth: '1100px',
            height: '85vh',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
          }}>
            {/* Modal Header */}
            <div style={{
              background: '#0f172a',
              color: '#fff',
              padding: '14px 20px',
              display: 'flex',
              justify: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#c084fc' }}>
                  {activeStoryModal.title}
                </h3>
                <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Path: /{activeStoryModal.file}</span>
              </div>
              <button
                onClick={() => setActiveStoryModal(null)}
                style={{
                  background: '#ef4444',
                  color: '#fff',
                  border: 'none',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                ✖ Close
              </button>
            </div>

            {/* Modal Iframe */}
            <iframe
              src={`/${activeStoryModal.file}`}
              title={activeStoryModal.title}
              style={{ width: '100%', height: '100%', border: 'none' }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
