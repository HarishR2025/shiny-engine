import React, { useState } from 'react';

const SettingsModal = ({ isOpen, onClose, config, onSave }) => {
  const [mode, setMode] = useState(config.mode); // 'local' | 'hosted'
  const [url, setUrl] = useState(config.url);

  if (!isOpen) return null;

  const handleSave = () => {
    onSave({ mode, url });
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h3>Settings</h3>

        <div className="form-group">
            <label>Perplexica Connection</label>
            <div className="radio-group">
                <label>
                    <input
                        type="radio"
                        name="mode"
                        value="local"
                        checked={mode === 'local'}
                        onChange={() => {
                            setMode('local');
                            setUrl('http://localhost:3000/api');
                        }}
                    />
                    Local Docker
                </label>
                <label>
                    <input
                        type="radio"
                        name="mode"
                        value="hosted"
                        checked={mode === 'hosted'}
                        onChange={() => setMode('hosted')}
                    />
                    Hosted API
                </label>
            </div>
        </div>

        <div className="form-group">
            <label>API URL</label>
            <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="http://..."
            />
            {mode === 'local' && <small>Ensure Perplexica is running (docker-compose up)</small>}
        </div>

        <div className="modal-actions">
            <button className="cancel-btn" onClick={onClose}>Cancel</button>
            <button className="save-btn" onClick={handleSave}>Save Configuration</button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
