# B2C Buying Journey Prototype

A React-based prototype demonstrating a conversational commerce interface. The application features a split-screen layout with a chat bot on the left and a dynamic content pane on the right.

## Features

- **Conversational Interface:** Chat with an AI assistant (powered by Azure OpenAI) to find products.
- **Real-Time Web Search:** Integrates with [Perplexica](https://github.com/ItzCrazyKns/Perplexica) running locally via Docker to fetch up-to-date deals and information.
- **Dynamic Content Pane:** Displays recommendations, product details, checkout forms, and payment mockups based on the conversation context.
- **Structured AI Responses:** The AI returns structured JSON to control the UI state and display dynamic content.
- **End-to-End Flow:** Search -> Recommendation -> Detail View -> Checkout -> Payment -> Confirmation.

## Project Structure

- `src/components/ChatPane.jsx`: Chat interface component.
- `src/components/RightPane.jsx`: Manager for the right-side dynamic content.
- `src/services/openai.js`: Service for communicating with Azure OpenAI.
- `src/services/perplexica.js`: Service for communicating with local Perplexica instance.
- `src/App.jsx`: Main application logic handling state and AI responses.

## Prerequisites

- Node.js (v14 or higher)
- npm (v6 or higher)
- Docker (for running Perplexica)
- Azure OpenAI Service credentials (optional, but recommended)

## Configuration

1. **Environment Variables**: Create a `.env` file in the root of the `b2c-journey-prototype` directory:

   ```env
   VITE_AZURE_OPENAI_API_KEY=your_api_key_here
   VITE_AZURE_OPENAI_ENDPOINT=https://your-resource-name.openai.azure.com
   VITE_AZURE_OPENAI_DEPLOYMENT_NAME=your_deployment_name
   VITE_AZURE_OPENAI_API_VERSION=2024-08-01-preview
   ```

## How to Run

1. **Start Perplexica (for Search capabilities):**
   This project uses Perplexica to fetch real-time search results.

   ```bash
   # Navigate to the project root
   cd b2c-journey-prototype

   # Run Perplexica using the provided docker-compose file
   docker-compose -f docker-compose.perplexica.yaml up -d
   ```

   *Note: Perplexica runs on `http://localhost:3000` by default. Ensure this port is free or update the docker-compose file and `src/services/perplexica.js` accordingly.*

2. **Run the React Application:**

   ```bash
   # Install dependencies
   npm install

   # Start the development server
   npm run dev
   ```

   *Note: If Perplexica is using port 3000, Vite will likely pick port 5173. Open the URL shown in your terminal.*

## Usage Guide

1. **Search:** Type "find me latest black friday laptop deals" or "find flights from Delhi to SFO".
   - The app will query Perplexica for real-world info and use Azure OpenAI to format it into product cards.
2. **Details:** Type "show me details on the top recommended deal".
3. **Next Item:** Type "next deal".
4. **Checkout:** Type "checkout".
5. **Payment:** Fill in the mock form and click "Proceed to Payment".
