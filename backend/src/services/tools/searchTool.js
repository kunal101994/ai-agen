export const searchTool = {
  definition: {
    type: 'function',
    function: {
      name: 'web_search',
      description:
        'Searches the web for current information, news, facts, and real-time data. Use this when you need up-to-date information beyond your training data.',
      parameters: {
        type: 'object',
        properties: {
          query: {
            type: 'string',
            description: 'The search query to look up',
          },
          num_results: {
            type: 'number',
            description: 'Number of results to return (1-5). Defaults to 3.',
          },
        },
        required: ['query'],
      },
    },
  },

  execute: async ({ query, num_results = 3 }) => {
    try {
      // Using DuckDuckGo Instant Answer API (free, no key needed)
      const response = await fetch(
        `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_redirect=1&no_html=1`
      );
      const data = await response.json();

      const results = [];

      if (data.AbstractText) {
        results.push({
          title: data.Heading || query,
          snippet: data.AbstractText,
          source: data.AbstractSource || 'Wikipedia',
          url: data.AbstractURL || '',
        });
      }

      if (data.RelatedTopics) {
        data.RelatedTopics.slice(0, num_results - results.length).forEach((topic) => {
          if (topic.Text && topic.FirstURL) {
            results.push({
              title: topic.Text.split(' - ')[0] || query,
              snippet: topic.Text,
              source: 'DuckDuckGo',
              url: topic.FirstURL,
            });
          }
        });
      }

      if (results.length === 0) {
        return {
          query,
          message: 'No direct results found. Consider rephrasing your query.',
          suggestion: `Try searching for: "${query}" on Google or Bing`,
        };
      }

      return { query, results: results.slice(0, num_results), total: results.length };
    } catch (error) {
      return { error: `Search error: ${error.message}`, query };
    }
  },
};

