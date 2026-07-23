import React from 'react';

function AiAssistantWidget({
  highlightedText,
  aiWord,
  setAiWord,
  onExplainRequest,
  aiLoading,
  aiResult,
  suggestedWords = [],
  t
}) {
  return (
    <aside className="ai-assistant-widget" aria-label="AI Assistant Widget">
      <div className="ai-panel-header">
        <span>🤖 AI Reading Assistant</span>
      </div>
      <div className="ai-panel-body">
        <p className="ai-instruction">
          {t('aiInstruction') || 'Highlight any word or phrase in the text on the left, or type a concept below.'}
        </p>

        {highlightedText && (
          <div className="highlighted-text-badge">
            <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 600 }}>🔍 Selected Text:</span>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', wordBreak: 'break-word' }}>"{highlightedText}"</span>
          </div>
        )}

        {/* Story 7: Suggested Difficult Words Panel */}
        {suggestedWords && suggestedWords.length > 0 && (
          <div className="ai-suggested-words-section">
            <span className="ai-suggested-title">
              💡 {t('suggestedWordsLabel') || 'Suggested Words for Explanation:'}
            </span>
            <div className="ai-suggested-chips">
              {suggestedWords.map((item, idx) => (
                <button
                  key={item.cleanWord || idx}
                  className="suggested-chip-btn"
                  onClick={() => onExplainRequest(item.displayWord)}
                  title={`Click for instant explanation of "${item.displayWord}"`}
                >
                  ✨ {item.displayWord}
                </button>
              ))}
            </div>
          </div>
        )}
        
        <div className="ai-word-input-box">
          <input 
            type="text" 
            placeholder={t('aiInputPlaceholder') || "Type or highlight a word..."} 
            className="ai-word-input"
            value={aiWord}
            onChange={(e) => setAiWord(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && onExplainRequest(aiWord)}
          />
          <button 
            className="btn-primary btn-explain-request" 
            onClick={() => onExplainRequest(aiWord)}
            disabled={aiLoading || !aiWord.trim()}
          >
            {aiLoading ? (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <span className="spinner" style={{ width: '12px', height: '12px', borderWidth: '2px' }}></span>
                {t('askingAssistant') || 'Asking assistant...'}
              </span>
            ) : (
              t('requestExplanationBtn') || '✨ Explain'
            )}
          </button>
        </div>

        {aiLoading && (
          <div className="ai-loading-spinner">
            <div className="spinner"></div>
            <p>{t('askingAssistant') || 'Asking assistant...'}</p>
          </div>
        )}

        {aiResult && !aiLoading && (
          <div className="ai-result-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="ai-result-word">{aiResult.word}</span>
              <span className="ai-result-meta">{aiResult.context}</span>
            </div>
            
            <p className="ai-result-def">{aiResult.definition}</p>
            
            {aiResult.translation && (
              <div className="ai-result-trans">
                <strong>{t('localTranslation') || 'Local Translation:'}</strong>
                <p style={{ fontSize: '0.85rem', marginTop: '2px', color: 'inherit' }}>{aiResult.translation}</p>
              </div>
            )}

            {/* Cache metadata for explanation */}
            <div className="ai-result-cache-status-container" style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Status:</span>
              {aiResult.status === 'network-fresh' && (
                <span className="ai-result-cache-status fresh">Online (Fresh)</span>
              )}
              {aiResult.status && aiResult.status.startsWith('hit') && (
                <span className="ai-result-cache-status cached">Cached (Offline)</span>
              )}
              {aiResult.status === 'offline-error' && (
                <span className="ai-result-cache-status stale">Uncached (Offline Error)</span>
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}

export default AiAssistantWidget;
