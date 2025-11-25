
// Service to interact with a local Perplexica instance
// Assumes Perplexica is running at http://localhost:3001 (default is 3000, but our app is 3000, so we might need to change one)
// Actually, usually React runs on 3000 (Vite on 5173). Perplexica defaults to 3000.
// We should instruct the user to run Perplexica on a different port or run our app on 5173.
// Vite defaults to 5173, so Perplexica on 3000 is fine.

const PERPLEXICA_API_URL = 'http://localhost:3000/api';

export const getPerplexicaStatus = async () => {
  try {
    const response = await fetch(`${PERPLEXICA_API_URL}/providers`);
    return response.ok;
  } catch (e) {
    return false;
  }
};

export const searchPerplexica = async (query) => {
  try {
    // 1. Get Providers/Models
    const providersRes = await fetch(`${PERPLEXICA_API_URL}/providers`);
    if (!providersRes.ok) throw new Error("Perplexica not available");
    const data = await providersRes.json();

    // Simple logic: pick the first available provider and its first models
    // Ideally we'd look for 'openai' or 'ollama' specifically, but let's be generic.
    const provider = data.providers[0];
    if (!provider) throw new Error("No providers configured in Perplexica");

    const chatModel = provider.chatModels[0];
    const embeddingModel = provider.embeddingModels[0];

    // 2. Perform Search
    const searchRes = await fetch(`${PERPLEXICA_API_URL}/search`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chatModel: {
          providerId: provider.id,
          key: chatModel.key
        },
        embeddingModel: {
          providerId: provider.id,
          key: embeddingModel.key
        },
        optimizationMode: "speed",
        focusMode: "webSearch",
        query: query,
        systemInstructions: "You are a shopping assistant. Find specific products with prices and details. Return the response in a structure that lists products clearly."
      })
    });

    if (!searchRes.ok) throw new Error("Search failed");

    const searchData = await searchRes.json();
    return searchData; // { message: "...", sources: [...] }

  } catch (error) {
    console.warn("Perplexica search error:", error);
    return null;
  }
};
