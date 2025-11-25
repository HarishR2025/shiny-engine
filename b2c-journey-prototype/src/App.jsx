import React, { useState } from 'react';
import ChatPane from './components/ChatPane';
import RightPane from './components/RightPane';
import { sendMessageToAI } from './services/openai';
import './App.css';

function App() {
  const [messages, setMessages] = useState([
    { id: 1, text: "Hello! I'm DealHunter AI. Ask me about flights, laptops, or any other deals!", sender: 'bot' }
  ]);
  const [appState, setAppState] = useState('IDLE'); // IDLE, LIST, DETAIL, CHECKOUT, PAYMENT, CONFIRMATION
  const [currentData, setCurrentData] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSendMessage = async (text) => {
    // 1. Add user message
    const newMessage = { id: Date.now(), text, sender: 'user' };
    setMessages((prev) => [...prev, newMessage]);
    setIsLoading(true);

    // 2. Call AI Service
    // We pass current state context so the fallback (or AI) knows what's going on
    const context = { appState, currentData, selectedItem };

    try {
      const response = await sendMessageToAI(text, context);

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
      // Logic to determine where 'Back' goes.
      // Usually DETAIL -> LIST
      // CHECKOUT -> DETAIL
      if (appState === 'DETAIL') {
          setAppState('LIST');
          setSelectedItem(null);
      } else if (appState === 'CHECKOUT') {
          setAppState('DETAIL');
      }
  };

  // Callback for UI actions to update state (e.g., clicking "Pay Now")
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
          <div className="app-logo">DealHunter AI</div>
      </header>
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
            />
        </div>
      </div>
    </>
  );
}

export default App;
