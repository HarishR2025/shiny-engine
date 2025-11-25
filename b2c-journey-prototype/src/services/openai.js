import OpenAI from 'openai';
import { MOCK_DATA } from '../data/mockData';
import { searchPerplexica } from './perplexica';

// Initialize the OpenAI client
const getClient = () => {
  const apiKey = import.meta.env.VITE_AZURE_OPENAI_API_KEY;
  const endpoint = import.meta.env.VITE_AZURE_OPENAI_ENDPOINT;
  const deployment = import.meta.env.VITE_AZURE_OPENAI_DEPLOYMENT_NAME;
  const apiVersion = import.meta.env.VITE_AZURE_OPENAI_API_VERSION || "2024-08-01-preview";

  if (!apiKey || !endpoint || !deployment) {
    return null;
  }

  return new OpenAI({
    apiKey: apiKey,
    baseURL: `${endpoint}/openai/deployments/${deployment}`,
    defaultQuery: { 'api-version': apiVersion },
    dangerouslyAllowBrowser: true
  });
};

const SYSTEM_PROMPT = `
You are a helpful shopping assistant for a B2C e-commerce platform.
Your goal is to help users find products, view details, and checkout.

You must ALWAYS return your response as a valid JSON object. Do not include any markdown formatting.

The JSON structure must be:
{
  "message": "String. The natural language response to the user.",
  "state": "String. One of: 'IDLE', 'LIST', 'DETAIL', 'CHECKOUT'.",
  "data": [Array of objects. The list of products to display. Empty if not in LIST state.],
  "selectedItem": {Object or null. The specific item selected for DETAIL or CHECKOUT.}
}

Item Object Schema:
{
  "id": "Unique ID",
  "type": "flight" or "laptop",
  "brand": "String",
  "title": "String",
  "price": "String (e.g. $1200)",
  "description": "Short description",
  "details": "Longer details",
  "image": "URL string"
}

Logic:
- If I provide you with "Perplexica Search Results", use that information to populate the "data" array for "LIST" state. Extract the product name, price, and details from the search text.
- If user asks for recommendations/search -> state: "LIST".
- If user asks for details on a specific item -> state: "DETAIL".
- If user wants to buy/checkout -> state: "CHECKOUT".

Images:
- Use "https://via.placeholder.com/300x200?text=Product+Name" if no real image URL is available.
`;

export const sendMessageToAI = async (userMessage, currentContext = {}) => {
  const client = getClient();
  let perplexicaResult = null;

  // 1. Determine if we should search the web (Simple heuristic: "find", "search", "deals", "flight", "laptop")
  // In a real app, the LLM would decide to call the search tool. Here we do it eagerly for search queries.
  const lowerText = userMessage.toLowerCase();
  const isSearchIntent = lowerText.includes('find') || lowerText.includes('search') || lowerText.includes('deal') || lowerText.includes('flight') || lowerText.includes('laptop');

  if (isSearchIntent) {
      perplexicaResult = await searchPerplexica(userMessage);
  }

  // 2. Prepare Messages
  const messages = [
    { role: 'system', content: SYSTEM_PROMPT }
  ];

  if (perplexicaResult) {
      messages.push({
          role: 'system',
          content: `CONTEXT FROM REAL-TIME SEARCH (Perplexica):\n${perplexicaResult.message}\n\nSOURCES:\n${JSON.stringify(perplexicaResult.sources)}`
      });
  }

  messages.push({ role: 'user', content: userMessage });

  // 3. Call AI
  if (!client) {
    // If no Azure keys, we still might want to use Perplexica results if available,
    // but without an LLM to parse them into JSON, it's hard.
    // For this prototype, if Azure is missing, we fall back to Mock Data
    // OR we could try to just return the Perplexica text if state is simple.
    // Let's stick to the Mock Fallback but maybe append the Perplexica text if available?
    return mockFallback(userMessage, currentContext, perplexicaResult);
  }

  try {
    const response = await client.chat.completions.create({
      messages: messages,
      model: '',
    });

    const content = response.choices[0].message.content;
    try {
      const cleanContent = content.replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(cleanContent);
    } catch (e) {
      console.error("Failed to parse AI response:", content);
      return {
        message: "I'm having trouble processing that. Could you try again?",
        state: currentContext.appState || 'IDLE',
        data: currentContext.currentData || [],
        selectedItem: currentContext.selectedItem
      };
    }

  } catch (error) {
    console.error("Azure OpenAI API Error:", error);
    return mockFallback(userMessage, currentContext, perplexicaResult);
  }
};

// Fallback logic
const mockFallback = (text, context, searchResult) => {
    const lowerText = text.toLowerCase();
    let botResponse = "I'm not sure I understand. Can you try asking about flights or laptops?";
    let nextState = context.appState || 'IDLE';
    let nextData = context.currentData || [];
    let nextItem = context.selectedItem || null;

    if (searchResult) {
        // If we have search results but no LLM to format them, just show the text?
        // But our UI expects structured data.
        // We'll proceed with mock data but mention we found something.
        botResponse = `I found some info online: "${searchResult.message.substring(0, 100)}...". Here are some top recommendations based on that (Mocked for display).`;
    }

    if (lowerText.includes('flight') || lowerText.includes('delhi to sfo')) {
      if (!searchResult) botResponse = "Here are the top flight recommendations for Delhi to SFO (Mock).";
      nextState = 'LIST';
      nextData = MOCK_DATA.flights;
    }
    else if (lowerText.includes('laptop') || lowerText.includes('black friday')) {
       if (!searchResult) botResponse = "Here are the best laptop deals I found (Mock).";
      nextState = 'LIST';
      nextData = MOCK_DATA.laptops;
    }
    else if (lowerText.includes('detail') || lowerText.includes('recommended')) {
       if (nextState === 'LIST' && nextData.length > 0) {
         botResponse = "Here are the details for the top recommendation.";
         nextState = 'DETAIL';
         nextItem = nextData[0];
       } else if (nextState === 'DETAIL') {
         botResponse = "You are already viewing the details.";
       } else {
         botResponse = "I need to find some deals first. Ask me to find flights or laptops.";
       }
    }
    else if (lowerText.includes('next') || lowerText.includes('another')) {
      if (nextState === 'DETAIL' && nextItem) {
        const currentIndex = nextData.findIndex(d => d.id === nextItem.id);
        const nextIndex = (currentIndex + 1) % nextData.length;
        nextItem = nextData[nextIndex];
        botResponse = `Here is the next deal: ${nextItem.title} by ${nextItem.brand}.`;
      } else {
        botResponse = "Please search for deals first.";
      }
    }
    else if (lowerText.includes('checkout') || lowerText.includes('buy') || lowerText.includes('book')) {
      if (nextState === 'DETAIL' && nextItem) {
        botResponse = "Proceeding to checkout for " + nextItem.title;
        nextState = 'CHECKOUT';
      } else {
         botResponse = "You need to select a deal to checkout.";
      }
    }

    return {
      message: botResponse,
      state: nextState,
      data: nextData,
      selectedItem: nextItem
    };
};
