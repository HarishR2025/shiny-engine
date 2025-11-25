
// Service to interact with a Perplexica instance (Local or Hosted)

export const getPerplexicaStatus = async (baseUrl) => {
  try {
    const response = await fetch(`${baseUrl}/providers`);
    return response.ok;
  } catch (e) {
    return false;
  }
};

export const searchPerplexica = async (query, baseUrl) => {
  try {
    // 1. Get Providers/Models
    const providersRes = await fetch(`${baseUrl}/providers`);
    if (!providersRes.ok) throw new Error("Perplexica not available at " + baseUrl);
    const data = await providersRes.json();

    // Simple logic: pick the first available provider and its first models
    const provider = data.providers[0];
    if (!provider) throw new Error("No providers configured in Perplexica");

    const chatModel = provider.chatModels[0];
    const embeddingModel = provider.embeddingModels[0];

    // 2. Perform Search
    // Refined instructions to get better data for deal cards
    const systemInstructions = `
      You are an expert shopping assistant. Your task is to find the best deals for the user's query.

      CRITICAL: For every product or deal you find, you MUST provide:
      1. Exact Product Name/Title.
      2. Current Price (and original price if available).
      3. The specific Source Website Name (e.g., Amazon, BestBuy).
      4. The direct Link/URL to the deal.
      5. Key specifications or details.

      Format your response clearly so it can be easily parsed. Prioritize finding "Black Friday" or "Latest" deals if requested.
    `;

    const searchRes = await fetch(`${baseUrl}/search`, {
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
        systemInstructions: systemInstructions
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
