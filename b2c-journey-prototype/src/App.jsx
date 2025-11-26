import React, { useState } from 'react';
import ChatPane from './components/ChatPane';
import RightPane from './components/RightPane';
import SettingsModal from './components/SettingsModal';
import { sendMessageToAI } from './services/openai';
import './App.css';

function App() {
  const [messages, setMessages] = useState([
    { id: 1, text: "Hello! I'm DealsBuddy. Ask me about flights, laptops, or any other deals!", sender: 'bot' }
  ]);
  const [appState, setAppState] = useState('IDLE'); // IDLE, LIST, DETAIL, CHECKOUT, PAYMENT, CONFIRMATION
  const [currentData, setCurrentData] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [sourceOrigin, setSourceOrigin] = useState(null); // 'perplexica' | 'openai'

  // Perplexica Configuration
  const [perplexicaConfig, setPerplexicaConfig] = useState({
    mode: 'local',
    url: 'http://localhost:3000/api'
  });
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [rawSearchData, setRawSearchData] = useState(null);

  const handleSendMessage = async (text) => {
    // 1. Add user message
    const newMessage = { id: Date.now(), text, sender: 'user' };
    setMessages((prev) => [...prev, newMessage]);
    setIsLoading(true);
    setRawSearchData(null); // Clear previous debug data

    // 2. Call AI Service
    // We pass current state context so the fallback (or AI) knows what's going on
    const context = { appState, currentData, selectedItem };

    try {
      const response = await sendMessageToAI(text, context, perplexicaConfig.url);

      // Store raw perplexica result if available
      if (response.perplexicaResult) {
          setRawSearchData(response.perplexicaResult);
      }

      if (response.sourceOrigin) {
          setSourceOrigin(response.sourceOrigin);
      }

      // 3. Update State based on AI response
      if (response) {
        if (response.state) setAppState(response.state);

        // Only update data if provided, otherwise keep existing
        if (response.data && response.data.length > 0) {
          setCurrentData(response.data);
        }

        if (response.selectedItem) {
          setSelectedItem(response.selectedItem);
        }

        setMessages((prev) => [
          ...prev,
          { id: Date.now() + 1, text: response.message, sender: 'bot' }
        ]);
      }
    } catch (error) {
      console.error("Error processing message:", error);
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, text: "Sorry, something went wrong.", sender: 'bot' }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
      if (appState === 'DETAIL') {
          setAppState('LIST');
          setSelectedItem(null);
      } else if (appState === 'CHECKOUT') {
          setAppState('DETAIL');
      }
  };

  const handleUiAction = (action, payload) => {
    if (action === 'PAYMENT_SUCCESS') {
      setAppState('CONFIRMATION');
      setMessages((prev) => [...prev, { id: Date.now(), text: "Payment successful! Your order has been confirmed.", sender: 'bot' }]);
    } else if (action === 'GO_TO_PAYMENT') {
       setAppState('PAYMENT');
    }
  };

  return (
    <>
      <header className="app-header">
          <div className="app-logo">DealsBuddy</div>
          <button className="settings-btn" onClick={() => setIsSettingsOpen(true)}>
            Settings
          </button>
      </header>

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        config={perplexicaConfig}
        onSave={setPerplexicaConfig}
      />

      <div className="app-container">
        <div className="left-pane">
            <ChatPane messages={messages} onSendMessage={handleSendMessage} isLoading={isLoading} />
        </div>
        <div className="right-pane">
            <RightPane
                state={appState}
                data={currentData}
                selectedItem={selectedItem}
                onAction={handleUiAction}
                onBack={handleBack}
                rawSearchData={rawSearchData}
                sourceOrigin={sourceOrigin}
            />
        </div>
      </div>
    </>
  );
}

export default App;
