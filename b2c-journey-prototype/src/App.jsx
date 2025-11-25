import React, { useState } from 'react';
import ChatPane from './components/ChatPane';
import RightPane from './components/RightPane';
import { MOCK_DATA } from './data/mockData';
import './App.css';

function App() {
  const [messages, setMessages] = useState([
    { id: 1, text: "Hello! How can I help you today? Ask me about flights or laptop deals.", sender: 'bot' }
  ]);
  const [appState, setAppState] = useState('IDLE'); // IDLE, LIST, DETAIL, CHECKOUT, PAYMENT, CONFIRMATION
  const [currentData, setCurrentData] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);

  const handleSendMessage = (text) => {
    const newMessage = { id: Date.now(), text, sender: 'user' };
    setMessages((prev) => [...prev, newMessage]);

    // Simple Mock AI Logic
    setTimeout(() => {
      processUserMessage(text);
    }, 1000);
  };

  const processUserMessage = (text) => {
    const lowerText = text.toLowerCase();
    let botResponse = "I'm not sure I understand. Can you try asking about flights or laptops?";
    let nextState = appState;
    let nextData = currentData;
    let nextItem = selectedItem;

    // 1. Initial Search
    if (lowerText.includes('flight') || lowerText.includes('delhi to sfo')) {
      botResponse = "Here are the top flight recommendations for Delhi to SFO.";
      nextState = 'LIST';
      nextData = MOCK_DATA.flights;
    }
    else if (lowerText.includes('laptop') || lowerText.includes('black friday')) {
      botResponse = "Here are the best laptop deals I found.";
      nextState = 'LIST';
      nextData = MOCK_DATA.laptops;
    }
    // 2. Show Details
    else if (lowerText.includes('detail') || lowerText.includes('recommended')) {
       if (nextState === 'LIST' && nextData.length > 0) {
         botResponse = "Here are the details for the top recommendation.";
         nextState = 'DETAIL';
         nextItem = nextData[0]; // Pick the first one as "top recommended"
       } else if (nextState === 'DETAIL') {
         botResponse = "You are already viewing the details.";
       } else {
         botResponse = "I need to find some deals first. Ask me to find flights or laptops.";
       }
    }
    // 3. Next Deal
    else if (lowerText.includes('next') || lowerText.includes('another')) {
      if (nextState === 'DETAIL' && nextItem) {
        // Find current index
        const currentIndex = currentData.findIndex(d => d.id === nextItem.id);
        const nextIndex = (currentIndex + 1) % currentData.length;
        nextItem = currentData[nextIndex];
        botResponse = `Here is the next deal: ${nextItem.title} by ${nextItem.brand}.`;
      } else {
        botResponse = "Please search for deals first.";
      }
    }
    // 4. Checkout
    else if (lowerText.includes('checkout') || lowerText.includes('buy') || lowerText.includes('book')) {
      if (nextState === 'DETAIL' && nextItem) {
        botResponse = "Proceeding to checkout for " + nextItem.title;
        nextState = 'CHECKOUT';
      } else {
         botResponse = "You need to select a deal to checkout.";
      }
    }
    // 5. Payment (Simulated via UI interaction usually, but let's allow chat to trigger too if needed, though UI is better)

    setAppState(nextState);
    setCurrentData(nextData);
    setSelectedItem(nextItem);

    setMessages((prev) => [...prev, { id: Date.now() + 1, text: botResponse, sender: 'bot' }]);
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
    <div className="app-container">
      <div className="left-pane">
        <ChatPane messages={messages} onSendMessage={handleSendMessage} />
      </div>
      <div className="right-pane">
        <RightPane
          state={appState}
          data={currentData}
          selectedItem={selectedItem}
          onAction={handleUiAction}
        />
      </div>
    </div>
  );
}

export default App;
