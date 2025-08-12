import { createClient } from 'npm:@supabase/supabase-js@2.39.7';

interface Domain {
  name: string;
  industry: string;
}

interface RequestPayload {
  domain: Domain | string;
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

// Mock data generator based on domain/industry
function generateMockTrends(domain: Domain | string) {
  const domainName = typeof domain === 'string' ? domain : domain.name;
  const industry = typeof domain === 'string' ? 'Technology' : domain.industry;

  const trends = [
    {
      title: `Latest ${domainName} Innovation Trends in ${industry}`,
      url: 'https://example.com/innovation',
      summary: `Recent developments in ${domainName} are reshaping the ${industry} landscape, with new technologies emerging daily.`,
      category: 'Innovation'
    },
    {
      title: `AI Applications in ${industry}: ${domainName} Case Study`,
      url: 'https://example.com/ai-applications',
      summary: `Artificial Intelligence is transforming how ${domainName} operates in the ${industry} sector, leading to increased efficiency.`,
      category: 'AI'
    },
    {
      title: `Remote Work Evolution in ${industry}`,
      url: 'https://example.com/remote-work',
      summary: `The shift to remote work has significantly impacted ${domainName} and similar companies in ${industry}.`,
      category: 'Remote'
    },
    {
      title: `${industry} Growth Forecast: ${domainName} Sector Analysis`,
      url: 'https://example.com/growth',
      summary: `Market analysis shows promising growth trends for ${domainName} within the ${industry} sector.`,
      category: 'Growth'
    },
    {
      title: `Financial Outlook: ${domainName} in ${industry}`,
      url: 'https://example.com/finance',
      summary: `Financial experts predict strong performance for ${domainName} and similar companies in the ${industry} market.`,
      category: 'Finance'
    }
  ];

  return {
    articles: trends.map(t => ({ title: t.title, url: t.url, category: t.category })),
    summary: trends.map(t => t.summary)
  };
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: corsHeaders
    });
  }

  try {
    // Verify request method
    if (req.method !== 'POST') {
      throw new Error('Method not allowed');
    }

    // Parse request body
    const { domain } = await req.json() as RequestPayload;
    if (!domain) {
      throw new Error('Domain information is required');
    }

    // Generate mock trends based on domain
    const trends = generateMockTrends(domain);

    // Return the response with CORS headers
    return new Response(
      JSON.stringify(trends),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json'
        }
      }
    );

  } catch (error) {
    // Handle errors
    return new Response(
      JSON.stringify({
        error: error.message || 'An error occurred while fetching market trends'
      }),
      {
        status: 400,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json'
        }
      }
    );
  }
});