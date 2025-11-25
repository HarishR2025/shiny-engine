# B2C Buying Journey Prototype

A React-based prototype demonstrating a conversational commerce interface. The application features a split-screen layout with a chat bot on the left and a dynamic content pane on the right.

## Features

- **Conversational Interface:** Chat with an AI assistant (powered by Azure OpenAI) to find products.
- **Dynamic Content Pane:** Displays recommendations, product details, checkout forms, and payment mockups based on the conversation context.
- **Structured AI Responses:** The AI returns structured JSON to control the UI state and display dynamic content.
- **End-to-End Flow:** Search -> Recommendation -> Detail View -> Checkout -> Payment -> Confirmation.

## Project Structure

- `src/components/ChatPane.jsx`: Chat interface component.
- `src/components/RightPane.jsx`: Manager for the right-side dynamic content.
- `src/services/openai.js`: Service for communicating with Azure OpenAI (with mock fallback).
- `src/App.jsx`: Main application logic handling state and AI responses.

## Prerequisites

- Node.js (v14 or higher)
- npm (v6 or higher)
- Azure OpenAI Service credentials (optional, but required for real AI)

## Configuration

To use the real Azure OpenAI integration, create a `.env` file in the root of the `b2c-journey-prototype` directory with the following variables:

```env
VITE_AZURE_OPENAI_API_KEY=your_api_key_here
VITE_AZURE_OPENAI_ENDPOINT=https://your-resource-name.openai.azure.com
VITE_AZURE_OPENAI_DEPLOYMENT_NAME=your_deployment_name
VITE_AZURE_OPENAI_API_VERSION=2024-08-01-preview
```

If these variables are missing, the application will automatically fall back to using internal mock data.

## How to Run

1. **Navigate to the project directory:**
   ```bash
   cd b2c-journey-prototype
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open the application:**
   Open your browser and navigate to the URL shown in the terminal (usually `http://localhost:5173` or `http://localhost:3000`).

## Usage Guide

1. **Search:** Type "find me flights from delhi to sfo" or "show me laptop deals".
2. **Details:** After results appear, type "show me details" or "show me details on the top recommended deal".
3. **Next Item:** Type "next deal" to see the next recommendation.
4. **Checkout:** When satisfied, type "checkout" or "buy this".
5. **Payment:** Fill in the mock form and click "Proceed to Payment", then "Pay".
