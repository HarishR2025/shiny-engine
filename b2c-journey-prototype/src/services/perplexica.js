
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
      You are an expert shopping assistant called DealsBuddy.
      Your task is to find the top 5 deals from top 5 brands in the US for the user's query.

      Constraint: Do not include aggregators (like eBay, Groupon, generic coupon sites). Focus on direct brand sites or major reputable retailers (Amazon, BestBuy, Walmart, etc.).

      CRITICAL: For every product or deal you find, you MUST provide:
      1. Exact Product Name/Title.
      2. Current Deal Price.
      3. The specific Source Website Name.
      4. The direct Link/URL to the deal/product page.
      5. A valid Direct Image URL for the product. Prioritize finding a working image link.

      Format your response clearly so it can be easily parsed.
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
