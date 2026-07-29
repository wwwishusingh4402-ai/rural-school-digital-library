import React, { useState } from 'react';

const GRADE_OPTIONS = [
  'All',
  'Grade 1',
  'Grade 2',
  'Grade 3',
  'Grade 4',
  'Grade 5',
  'Grade 6',
  'Grade 7',
  'Grade 8',
  'Grade 9',
  'Grade 10',
  'Grade 11',
  'Grade 12'
];

const GROUP_OPTIONS = [
  'All',
  'Science Club',
  'Advanced Readers',
  'Beginner Readers',
  'Group A',
  'Group B',
  'Group C'
];

function PermissionsModal({ book, onClose, onPermissionsSaved, isOnline, uiLang }) {
  const initialGrades = Array.isArray(book?.allowedGrades) && book.allowedGrades.length > 0
    ? book.allowedGrades
    : ['All'];
  const initialGroups = Array.isArray(book?.allowedGroups) && book.allowedGroups.length > 0
    ? book.allowedGroups
    : ['All'];

  const [selectedGrades, setSelectedGrades] = useState(initialGrades);
  const [selectedGroups, setSelectedGroups] = useState(initialGroups);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);

  const toggleGrade = (grade) => {
    if (grade === 'All') {
      setSelectedGrades(['All']);
      return;
    }

    let updated = selectedGrades.filter(g => g !== 'All');
    if (updated.includes(grade)) {
      updated = updated.filter(g => g !== grade);
    } else {
      updated.push(grade);
    }

    if (updated.length === 0) {
      updated = ['All'];
    }
    setSelectedGrades(updated);
  };

  const toggleGroup = (group) => {
    if (group === 'All') {
      setSelectedGroups(['All']);
      return;
    }

    let updated = selectedGroups.filter(g => g !== 'All');
    if (updated.includes(group)) {
      updated = updated.filter(g => g !== group);
    } else {
      updated.push(group);
    }

    if (updated.length === 0) {
      updated = ['All'];
    }
    setSelectedGroups(updated);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!book) return;

    if (!isOnline) {
      setStatusMsg({
        type: 'danger',
        text: uiLang === 'hi'
          ? 'आप फ़िलहाल ऑफ़लाइन हैं। अनुमति सहेजने के लिए इंटरनेट से जुड़ें।'
          : 'You are currently offline. Connect to internet to update permissions.'
      });
      return;
    }

    setSaving(true);
    setStatusMsg(null);

    const bookId = book._id || book.id;

    try {
      const response = await fetch(`/api/books/${bookId}/permissions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          allowedGrades: selectedGrades,
          allowedGroups: selectedGroups
        })
      });

      const data = await response.json();

      if (response.ok && data.book) {
        setStatusMsg({
          type: 'success',
          text: uiLang === 'hi'
            ? 'अनुमतियां सफलतापूर्वक सहेजी गईं!'
            : 'Access permissions updated successfully!'
        });
        setTimeout(() => {
          if (onPermissionsSaved) {
            onPermissionsSaved(data.book);
          }
          onClose();
        }, 1000);
      } else {
        throw new Error(data.error || 'Failed to save permissions');
      }
    } catch (error) {
      console.error('Save permissions error:', error);
      setStatusMsg({
        type: 'danger',
        text: error.message || 'Failed to save permissions to server.'
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px' }}>
        <div className="modal-header">
          <div className="modal-title">
            <h2>🔒 {uiLang === 'hi' ? 'सामग्री पहुंच अनुमतियां' : 'Manage Access Permissions'}</h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>
              {book.title}
            </p>
          </div>
          <button className="btn-icon-only" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {statusMsg && (
            <div className={`notification-banner ${statusMsg.type}`}>
              <span>{statusMsg.type === 'success' ? '✅' : '⚠️'} {statusMsg.text}</span>
            </div>
          )}

          {/* Grade Permissions Selector */}
          <div>
            <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px', fontSize: '0.95rem' }}>
              🎓 {uiLang === 'hi' ? 'अनुमत कक्षा (Grades):' : 'Allowed Grades:'}
            </label>
            
            <div style={{ marginBottom: '10px' }}>
              <select
                className="category-select"
                style={{ width: '100%', padding: '8px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}
                value={selectedGrades.includes('All') ? 'All' : selectedGrades[0] || 'All'}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === 'All') {
                    setSelectedGrades(['All']);
                  } else {
                    toggleGrade(val);
                  }
                }}
              >
                {GRADE_OPTIONS.map(g => (
                  <option key={g} value={g}>
                    {g === 'All' ? (uiLang === 'hi' ? 'सभी कक्षाएं (All Grades)' : 'All Grades (Public)') : g}
                  </option>
                ))}
              </select>
            </div>

            {/* Multi-select Badges / Checkboxes */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {GRADE_OPTIONS.map(grade => {
                const isSelected = selectedGrades.includes(grade);
                return (
                  <button
                    key={grade}
                    type="button"
                    className={`btn-secondary ${isSelected ? 'active-perm-pill' : ''}`}
                    onClick={() => toggleGrade(grade)}
                    style={{
                      fontSize: '0.8rem',
                      padding: '4px 10px',
                      borderRadius: 'var(--radius-full)',
                      backgroundColor: isSelected ? 'var(--primary)' : 'var(--bg-tertiary)',
                      color: isSelected ? '#ffffff' : 'var(--text-secondary)',
                      borderColor: isSelected ? 'var(--primary)' : 'var(--border-color)',
                      cursor: 'pointer'
                    }}
                  >
                    {isSelected ? '✓ ' : ''}{grade}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Group Permissions Selector */}
          <div>
            <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px', fontSize: '0.95rem' }}>
              👥 {uiLang === 'hi' ? 'अनुमत समूह (Groups):' : 'Allowed Groups:'}
            </label>

            <div style={{ marginBottom: '10px' }}>
              <select
                className="category-select"
                style={{ width: '100%', padding: '8px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}
                value={selectedGroups.includes('All') ? 'All' : selectedGroups[0] || 'All'}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === 'All') {
                    setSelectedGroups(['All']);
                  } else {
                    toggleGroup(val);
                  }
                }}
              >
                {GROUP_OPTIONS.map(g => (
                  <option key={g} value={g}>
                    {g === 'All' ? (uiLang === 'hi' ? 'सभी समूह (All Groups)' : 'All Student Groups') : g}
                  </option>
                ))}
              </select>
            </div>

            {/* Multi-select Badges / Checkboxes */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {GROUP_OPTIONS.map(group => {
                const isSelected = selectedGroups.includes(group);
                return (
                  <button
                    key={group}
                    type="button"
                    className={`btn-secondary ${isSelected ? 'active-perm-pill' : ''}`}
                    onClick={() => toggleGroup(group)}
                    style={{
                      fontSize: '0.8rem',
                      padding: '4px 10px',
                      borderRadius: 'var(--radius-full)',
                      backgroundColor: isSelected ? 'var(--info)' : 'var(--bg-tertiary)',
                      color: isSelected ? '#ffffff' : 'var(--text-secondary)',
                      borderColor: isSelected ? 'var(--info)' : 'var(--border-color)',
                      cursor: 'pointer'
                    }}
                  >
                    {isSelected ? '✓ ' : ''}{group}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '12px' }}>
            <button className="btn-secondary" type="button" onClick={onClose}>
              {uiLang === 'hi' ? 'रद्द करें' : 'Cancel'}
            </button>
            <button 
              className="btn-primary" 
              type="button" 
              onClick={handleSave} 
              disabled={saving || !isOnline}
            >
              {saving
                ? (uiLang === 'hi' ? 'सहेजा जा रहा है...' : 'Saving...')
                : (uiLang === 'hi' ? 'अनुमतियां सहेजें' : 'Save Permissions')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PermissionsModal;
