import React, { useState } from 'react';

function UploadForm({ onUploadSuccess, isOnline, t, uiLang }) {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [language, setLanguage] = useState('English');
  const [category, setCategory] = useState('General');
  const [description, setDescription] = useState('');
  const [allowedGrades, setAllowedGrades] = useState('All');
  const [allowedGroups, setAllowedGroups] = useState('All');
  
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  // Validate selected file (Type: PDF/EPUB, Size: <= 50MB)
  const validateAndSetFile = (selectedFile) => {
    if (!selectedFile) return;

    const allowedExtensions = ['.pdf', '.epub'];
    const fileName = selectedFile.name.toLowerCase();
    const isExtensionValid = allowedExtensions.some(ext => fileName.endsWith(ext));
    const isMimeValid = selectedFile.type === 'application/pdf' || 
                        selectedFile.type === 'application/epub+zip' ||
                        selectedFile.type === 'application/x-mobipocket-ebook' ||
                        isExtensionValid;

    if (!isExtensionValid && !isMimeValid) {
      setStatusMessage({
        type: 'danger',
        text: uiLang === 'hi'
          ? 'अमान्य फ़ाइल प्रकार! केवल PDF (.pdf) और EPUB (.epub) फ़ाइलें ही समर्थित हैं।'
          : 'Invalid file format! Only PDF (.pdf) and EPUB (.epub) files are allowed.'
      });
      setFile(null);
      return;
    }

    const MAX_SIZE_MB = 50;
    if (selectedFile.size > MAX_SIZE_MB * 1024 * 1024) {
      setStatusMessage({
        type: 'danger',
        text: uiLang === 'hi'
          ? `फ़ाइल का आकार अत्यधिक है! अधिकतम अनुमति दी गई सीमा ${MAX_SIZE_MB}MB है।`
          : `File size exceeds limit! Maximum allowed file size is ${MAX_SIZE_MB}MB.`
      });
      setFile(null);
      return;
    }

    setFile(selectedFile);
    setStatusMessage(null);

    // Auto-fill title if empty
    if (!title) {
      const cleanName = selectedFile.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
      setTitle(cleanName.charAt(0).toUpperCase() + cleanName.slice(1));
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!isOnline) {
      setStatusMessage({
        type: 'danger',
        text: uiLang === 'hi'
          ? 'आप फ़िलहाल ऑफ़लाइन हैं। डिजिटल पुस्तकें अपलोड करने के लिए कृपया इंटरनेट से जुड़ें।'
          : 'You are currently offline. Please connect to the internet to upload digital resources.'
      });
      return;
    }

    // Validate metadata
    if (!title.trim() || !author.trim() || !language.trim()) {
      setStatusMessage({
        type: 'danger',
        text: uiLang === 'hi'
          ? 'कृपया सभी आवश्यक मेटाडेटा (शीर्षक, लेखक, भाषा) दर्ज करें।'
          : 'Please enter all required metadata fields (Title, Author, Language).'
      });
      return;
    }

    if (!file) {
      setStatusMessage({
        type: 'danger',
        text: uiLang === 'hi'
          ? 'कृपया अपलोड करने के लिए एक PDF या EPUB फ़ाइल चुनें।'
          : 'Please select a PDF or EPUB file to upload.'
      });
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    setStatusMessage(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title.trim());
    formData.append('author', author.trim());
    formData.append('language', language);
    formData.append('category', category);
    formData.append('description', description.trim() || `Digital book: ${title.trim()}`);
    formData.append('allowedGrades', allowedGrades);
    formData.append('allowedGroups', allowedGroups);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/books/upload', true);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const percentComplete = Math.round((event.loaded / event.total) * 100);
        setUploadProgress(percentComplete);
      }
    };

    xhr.onload = () => {
      setUploading(false);
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const response = JSON.parse(xhr.responseText);
          setStatusMessage({
            type: 'success',
            text: uiLang === 'hi'
              ? `✅ "${title}" (${file.name.endsWith('.pdf') ? 'PDF' : 'EPUB'}) सफलतापूर्वक पुस्तकालय में अपलोड हो गया!`
              : `✅ "${title}" (${file.name.endsWith('.pdf') ? 'PDF' : 'EPUB'}) successfully uploaded to the library catalog!`
          });
          // Reset form
          setFile(null);
          setTitle('');
          setAuthor('');
          setLanguage('English');
          setCategory('General');
          setDescription('');
          setUploadProgress(0);

          if (onUploadSuccess) {
            onUploadSuccess(response.book);
          }
        } catch (err) {
          setStatusMessage({
            type: 'success',
            text: 'File uploaded successfully!'
          });
          if (onUploadSuccess) onUploadSuccess();
        }
      } else {
        let errorMsg = 'Upload failed. Please try again.';
        try {
          const res = JSON.parse(xhr.responseText);
          if (res.error) errorMsg = res.error;
        } catch (e) {}
        setStatusMessage({
          type: 'danger',
          text: `❌ ${errorMsg}`
        });
      }
    };

    xhr.onerror = () => {
      setUploading(false);
      setStatusMessage({
        type: 'danger',
        text: '❌ Network connection error during upload. Please check your network or server status.'
      });
    };

    xhr.send(formData);
  };

  return (
    <div className="upload-form-card">
      <div className="upload-header">
        <h2>📤 {uiLang === 'hi' ? 'डिजिटल पुस्तकें एवं संसाधन अपलोड करें (Story 9)' : 'Upload Digital Books & Educational Resources'}</h2>
        <p className="upload-subtitle">
          {uiLang === 'hi'
            ? 'शिक्षकों और पुस्तकालयाध्यक्षों के लिए PDF/EPUB फ़ाइलें और मेटाडेटा डिजिटल लाइब्रेरी में जोड़ने की सुविधा।'
            : 'Web form for teachers and librarians to upload new PDF/EPUB digital books and educational resources.'}
        </p>
      </div>

      {!isOnline && (
        <div className="notification-banner warning" style={{ marginBottom: '20px' }}>
          <span>⚠️ {uiLang === 'hi' ? 'अपलोड लॉक है: आप फ़िलहाल ऑफ़लाइन हैं।' : 'Upload feature locked: You are currently offline. Connect to internet to upload.'}</span>
        </div>
      )}

      {statusMessage && (
        <div className={`notification-banner ${statusMessage.type}`} style={{ marginBottom: '20px' }}>
          <span>{statusMessage.text}</span>
          <button 
            type="button" 
            className="btn-icon-only" 
            onClick={() => setStatusMessage(null)}
            style={{ padding: '2px 8px', fontSize: '0.8rem' }}
          >
            ✕
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="upload-form">
        {/* File Drop Zone / Selector */}
        <div className="form-group full-width">
          <label htmlFor="file-upload-input" className="field-label">
            {uiLang === 'hi' ? 'डिजिटल पुस्तक फ़ाइल (PDF या EPUB) *' : 'Select Digital Book / Resource File (PDF or EPUB) *'}
          </label>
          
          <div 
            className={`file-dropzone ${dragActive ? 'drag-active' : ''} ${file ? 'has-file' : ''}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <input 
              id="file-upload-input"
              type="file"
              accept=".pdf,.epub,application/pdf,application/epub+zip"
              onChange={handleFileChange}
              disabled={uploading || !isOnline}
              style={{ display: 'none' }}
            />
            
            {file ? (
              <div className="selected-file-info">
                <div className="file-icon-badge">
                  {file.name.endsWith('.pdf') ? '📕 PDF' : '📘 EPUB'}
                </div>
                <div className="file-details">
                  <span className="file-name" title={file.name}>{file.name}</span>
                  <span className="file-size">{(file.size / (1024 * 1024)).toFixed(2)} MB</span>
                </div>
                <button 
                  type="button" 
                  className="btn-secondary remove-file-btn"
                  onClick={() => setFile(null)}
                  disabled={uploading}
                >
                  ✕ {uiLang === 'hi' ? 'हटाएं' : 'Remove'}
                </button>
              </div>
            ) : (
              <label htmlFor="file-upload-input" className="dropzone-label">
                <div className="dropzone-icon">📁</div>
                <div className="dropzone-text">
                  <strong>{uiLang === 'hi' ? 'फ़ाइल चुनने के लिए क्लिक करें' : 'Click to select a PDF or EPUB file'}</strong>
                  <span>{uiLang === 'hi' ? 'या यहाँ PDF / EPUB ड्रैग और ड्रॉप करें' : 'or drag and drop PDF or EPUB file here'}</span>
                </div>
                <span className="dropzone-hint">
                  {uiLang === 'hi' ? 'समर्थित प्रारूप: .pdf, .epub (अधिकतम 50MB)' : 'Supported formats: PDF (.pdf) and EPUB (.epub) | Max size: 50MB'}
                </span>
              </label>
            )}
          </div>
        </div>

        {/* Required Metadata Fields */}
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="upload-title">
              {uiLang === 'hi' ? 'शीर्षक (Title) *' : 'Book Title *'}
            </label>
            <input 
              type="text" 
              id="upload-title" 
              placeholder={uiLang === 'hi' ? 'जैसे: सौर मंडल का विज्ञान' : 'e.g. Science of the Solar System'} 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={uploading || !isOnline}
              required 
            />
          </div>

          <div className="form-group">
            <label htmlFor="upload-author">
              {uiLang === 'hi' ? 'लेखक (Author) *' : 'Author *'}
            </label>
            <input 
              type="text" 
              id="upload-author" 
              placeholder={uiLang === 'hi' ? 'जैसे: डॉ. ए.पी.जे. अब्दुल कलाम' : 'e.g. Dr. Jane Goodall'} 
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              disabled={uploading || !isOnline}
              required 
            />
          </div>

          <div className="form-group">
            <label htmlFor="upload-language">
              {uiLang === 'hi' ? 'भाषा (Language) *' : 'Language *'}
            </label>
            <select 
              id="upload-language" 
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              disabled={uploading || !isOnline}
              required
            >
              <option value="English">English</option>
              <option value="Hindi">Hindi (हिंदी)</option>
              <option value="Bilingual">Bilingual (द्विभाषी)</option>
              <option value="Regional">Regional / Other</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="upload-category">
              {uiLang === 'hi' ? 'श्रेणी (Category)' : 'Category'}
            </label>
            <select 
              id="upload-category" 
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              disabled={uploading || !isOnline}
            >
              <option value="General">General Knowledge</option>
              <option value="Science">Science & Nature</option>
              <option value="Literature">Literature & Stories</option>
              <option value="Mathematics">Mathematics & Puzzles</option>
              <option value="History">History & Geography</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="upload-allowed-grades">
              🎓 {uiLang === 'hi' ? 'अनुमत कक्षा (Grade Access)' : 'Allowed Grade Access'}
            </label>
            <select 
              id="upload-allowed-grades" 
              value={allowedGrades}
              onChange={(e) => setAllowedGrades(e.target.value)}
              disabled={uploading || !isOnline}
            >
              <option value="All">{uiLang === 'hi' ? 'सभी कक्षाएं (All Grades)' : 'All Grades (Public)'}</option>
              <option value="Grade 1">Grade 1</option>
              <option value="Grade 2">Grade 2</option>
              <option value="Grade 3">Grade 3</option>
              <option value="Grade 4">Grade 4</option>
              <option value="Grade 5">Grade 5</option>
              <option value="Grade 6">Grade 6</option>
              <option value="Grade 7">Grade 7</option>
              <option value="Grade 8">Grade 8</option>
              <option value="Grade 9">Grade 9</option>
              <option value="Grade 10">Grade 10</option>
              <option value="Grade 11">Grade 11</option>
              <option value="Grade 12">Grade 12</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="upload-allowed-groups">
              👥 {uiLang === 'hi' ? 'अनुमत समूह (Group Access)' : 'Allowed Group Access'}
            </label>
            <select 
              id="upload-allowed-groups" 
              value={allowedGroups}
              onChange={(e) => setAllowedGroups(e.target.value)}
              disabled={uploading || !isOnline}
            >
              <option value="All">{uiLang === 'hi' ? 'सभी समूह (All Groups)' : 'All Groups (Public)'}</option>
              <option value="Science Club">Science Club</option>
              <option value="Advanced Readers">Advanced Readers</option>
              <option value="Beginner Readers">Beginner Readers</option>
              <option value="Group A">Group A</option>
              <option value="Group B">Group B</option>
              <option value="Group C">Group C</option>
            </select>
          </div>

          <div className="form-group full-width">
            <label htmlFor="upload-description">
              {uiLang === 'hi' ? 'विवरण (Description)' : 'Short Description / Summary'}
            </label>
            <textarea 
              id="upload-description" 
              rows="3"
              placeholder={uiLang === 'hi' ? 'संक्षिप्त विवरण लिखें...' : 'Provide a brief summary or target grade level...'}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={uploading || !isOnline}
            ></textarea>
          </div>
        </div>

        {/* Upload Progress Indicator & Loading Spinner */}
        {uploading && (
          <div className="upload-progress-container" style={{ margin: '16px 0' }}>
            <div className="upload-progress-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span className="upload-progress-text" style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--primary)' }}>
                ⏳ {uiLang === 'hi' ? 'अपलोड हो रहा है...' : 'Uploading digital book to GridFS storage...'}
              </span>
              <span className="upload-progress-percent" style={{ fontWeight: 700, color: 'var(--primary)' }}>{uploadProgress}%</span>
            </div>
            <div className="progress-bar-track" style={{ height: '8px', backgroundColor: 'var(--bg-tertiary)', borderRadius: '4px', overflow: 'hidden' }}>
              <div 
                className="progress-bar-fill" 
                style={{ width: `${uploadProgress}%`, height: '100%', backgroundColor: 'var(--primary)', transition: 'width 0.2s ease' }}
              ></div>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <div className="form-actions">
          <button 
            type="submit" 
            className="btn-primary upload-submit-btn"
            disabled={uploading || !isOnline || !file}
            style={{ width: '100%', justifyContent: 'center', padding: '12px' }}
          >
            {uploading ? (
              <>
                <span className="spinner-small" style={{ display: 'inline-block', width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 1s linear infinite', marginRight: '8px' }}></span>
                {uiLang === 'hi' ? `अपलोड हो रहा है (${uploadProgress}%)...` : `Uploading... (${uploadProgress}%)`}
              </>
            ) : (
              <>
                📤 {uiLang === 'hi' ? 'डिजिटल पुस्तक एवं संसाधन अपलोड करें' : 'Upload Digital Resource to Library'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default UploadForm;
