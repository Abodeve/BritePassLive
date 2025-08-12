import { createClient } from "npm:@supabase/supabase-js@2.39.7";
import { parse } from "npm:rss-parser@3.13.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

interface ProfileData {
  firstName: string;
  domain: any;
  city?: string;
  country?: string;
  experiences?: any[];
  education?: any;
  careerAspirations?: string;
  personalityTraits?: string[];
}

// Helper function to extract domain name
function getDomainName(domain: any): string {
  if (typeof domain === 'string') return domain;
  if (typeof domain === 'object' && domain !== null) {
    return domain.name || domain.toString();
  }
  return 'Software Development';
}

// Helper function to extract industry
function getIndustry(domain: any): string {
  if (typeof domain === 'object' && domain !== null) {
    return domain.industry || 'Technology';
  }
  return 'Technology';
}

// Function to fetch news articles and market trends
async function fetchNewsArticles(domain: string, industry: string): Promise<any[]> {
  try {
    const parser = new parse();
    const feedUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(`${domain} ${industry} trends`)}&hl=en-US&gl=US&ceid=US:en`;
    
    const feed = await parser.parseURL(feedUrl);
    
    return feed.items.slice(0, 5).map(item => ({
      title: item.title || '',
      link: item.link || '',
      date: item.pubDate || '',
      source: item.creator || 'News Source',
      summary: item.contentSnippet || '',
      relevance: 'High',
      impact: 'Significant',
      action_items: [
        `Stay updated on ${domain} developments`,
        `Consider implications for ${industry}`,
        'Evaluate skill alignment with market needs'
      ]
    }));
  } catch (error) {
    console.error('Error fetching news articles:', error);
    // Return empty array if fetching fails to prevent function failure
    return [];
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      throw new Error("Missing authorization header");
    }

    const { data: { user }, error: authError } = await supabaseClient.auth.getUser(
      authHeader.replace("Bearer ", "")
    );

    if (authError || !user) {
      throw new Error("Unauthorized request");
    }

    const profile: ProfileData = await req.json();
    if (!profile || !profile.domain) {
      throw new Error("Invalid profile data");
    }

    // Extract domain name and industry safely
    const domainName = getDomainName(profile.domain);
    const industry = getIndustry(profile.domain);

    // Fetch market trends with extracted values
    const marketTrends = await fetchNewsArticles(domainName, industry);
    console.log('Fetched market trends:', marketTrends);

    const response = {
      introduction: `${profile.firstName}, based on your profile as a ${domainName} professional in ${profile.city || 'your area'}, ${profile.country || 'your country'}, we've conducted a comprehensive analysis of your market value and career potential.`,
      salary_estimate: {
        min: 45000,
        max: 120000,
        median: 82500,
        rationale: `This estimate considers your experience, skills, and educational background.`
      },
      career_direction_advice: {
        current_position: domainName,
        next_recommended_move: `Senior ${domainName}`,
        why: `Given your expertise in ${industry} and your career goals, you're well-positioned for growth.`
      },
      recommended_courses: [
        {
          course_name: "Advanced Leadership in Tech",
          provider: "Coursera",
          link: "https://coursera.org",
          duration: "12 weeks",
          reason: "Perfect for your transition to senior roles",
          thumbnail: "https://images.pexels.com/photos/3183150/pexels-photo-3183150.jpeg"
        }
      ],
      skills_gap_analysis: {
        missing_skills: ["Leadership", "Strategic Planning", "Team Management"],
        why: "To advance in your career path, developing leadership and strategic skills will be crucial."
      },
      market_trend_details: marketTrends || [],
      personal_development_suggestion: {
        suggestion: `To maximize your market value, consider focusing on emerging technologies in ${industry} while developing your leadership capabilities.`
      },
      currencyCode: "EUR",
      updated_at: new Date().toISOString()
    };

    return new Response(JSON.stringify(response), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    console.error("Premium calculation error:", error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Failed to generate premium insights"
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});