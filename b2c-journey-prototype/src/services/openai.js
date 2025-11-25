import OpenAI from 'openai';
import { MOCK_DATA } from '../data/mockData';

// Initialize the OpenAI client
// Note: In a real production app, you should not expose API keys on the client side.
// This is for prototype demonstration purposes only.
const getClient = () => {
  const apiKey = import.meta.env.VITE_AZURE_OPENAI_API_KEY;
  const endpoint = import.meta.env.VITE_AZURE_OPENAI_ENDPOINT;
  const deployment = import.meta.env.VITE_AZURE_OPENAI_DEPLOYMENT_NAME;
  const apiVersion = import.meta.env.VITE_AZURE_OPENAI_API_VERSION || "2024-08-01-preview";

  if (!apiKey || !endpoint || !deployment) {
    console.warn("Azure OpenAI credentials not found. Falling back to mock logic.");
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
Your goal is to help users find products (specifically flights and laptops for this prototype), view details, and checkout.

You must ALWAYS return your response as a valid JSON object. Do not include any markdown formatting (like \`\`\`json). Just the raw JSON object.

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

Logic for "state":
- If user asks for recommendations/search -> state: "LIST". Generate 3-4 items.
- If user asks for details on a specific item or "top recommendation" -> state: "DETAIL". Set "selectedItem" to the relevant item.
- If user wants to buy/checkout -> state: "CHECKOUT". Set "selectedItem" to the item being bought.
- Otherwise -> state: "IDLE" (or keep previous state if just chatting).

Images:
- Always include a valid image URL. Use "https://via.placeholder.com/300x200?text=Product+Name" if you don't have a real one, replacing "Product+Name" with the item name.
`;

export const sendMessageToAI = async (userMessage, currentContext = {}) => {
  const client = getClient();

  if (!client) {
    return mockFallback(userMessage, currentContext);
  }

  try {
    const response = await client.chat.completions.create({
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userMessage }
      ],
      model: '', // Azure OpenAI handles model selection via deployment name in baseURL usually, but SDK might require a non-empty string.
    });

    const content = response.choices[0].message.content;
    try {
      // Attempt to clean markdown if present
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
    return mockFallback(userMessage, currentContext);
  }
};

// Fallback logic (original mock logic) for when API keys are missing
const mockFallback = (text, context) => {
    const lowerText = text.toLowerCase();
    let botResponse = "I'm not sure I understand. Can you try asking about flights or laptops?";
    let nextState = context.appState || 'IDLE';
    let nextData = context.currentData || [];
    let nextItem = context.selectedItem || null;

    if (lowerText.includes('flight') || lowerText.includes('delhi to sfo')) {
      botResponse = "Here are the top flight recommendations for Delhi to SFO (Mock).";
      nextState = 'LIST';
      nextData = MOCK_DATA.flights;
    }
    else if (lowerText.includes('laptop') || lowerText.includes('black friday')) {
      botResponse = "Here are the best laptop deals I found (Mock).";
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
