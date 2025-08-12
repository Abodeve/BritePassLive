import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import OpenAI from "https://esm.sh/openai";
// CORS configuration matching exactly the headers your client sends
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info"
};
// Helper: Normalize domain
function getDomainName(domain) {
  if (typeof domain === "string") {
    try {
      const parsed = JSON.parse(domain);
      return parsed.name || domain;
    } catch  {
      return domain;
    }
  }
  if (domain && typeof domain === "object") {
    return domain.name || JSON.stringify(domain);
  }
  return "Professional";
}
// Helper: Build suggested roles by domain
function buildPool(domain) {
  if (/Artificial Intelligence|AI/i.test(domain)) {
    return [
      "Machine Learning Engineer",
      "Data Scientist",
      "AI Product Manager",
      "Research Scientist",
      "AI Consultant"
    ];
  } else if (/Data/i.test(domain)) {
    return [
      "Data Analyst",
      "Data Engineer",
      "Business Intelligence Analyst",
      "Data Scientist",
      "Data Architect"
    ];
  } else if (/Design/i.test(domain)) {
    return [
      "Interaction Designer",
      "UX Designer",
      "Product Designer",
      "Design Lead",
      "Design Operations Manager"
    ];
  } else if (/Marketing/i.test(domain)) {
    return [
      "Growth Marketing Manager",
      "Digital Marketing Specialist",
      "Content Strategist",
      "SEO/SEM Specialist",
      "Brand Manager"
    ];
  } else {
    return [
      `${domain} Specialist`,
      `Senior ${domain} Specialist`,
      `${domain} Manager`,
      `${domain} Consultant`,
      `${domain} Director`
    ];
  }
}
// Helper: Fetch top 3 resources from SerpAPI
async function fetchResources(title) {
  const apiKey = Deno.env.get("SERPAPI_KEY");
  const query = encodeURIComponent(`${title} job overview`);
  console.log("🔍 Fetching SERPAPI resources for:", query);
  const res = await fetch(`https://serpapi.com/search.json?engine=google&q=${query}&api_key=${apiKey}`);
  const json = await res.json();
  const results = (json.organic_results || []).slice(0, 3);
  return results.map((r)=>({
      title: r.title,
      url: r.link
    }));
}
// Helper: Enrich rationale using OpenAI
async function enrichRationale(opts) {
  const { title, domain, years, skills } = opts;
  const openai = new OpenAI({
    apiKey: Deno.env.get("OPENAI_API_KEY")
  });
  const prompt = `
You are a friendly career coach. Write a 2–3 sentence blurb explaining why "${title}" is an excellent next step for someone with:
• ${years} years of experience in ${domain}
• Key skills: ${skills.join(", ")}

Make it personal, engaging, and specific to this role.
`;
  console.log("💬 Sending prompt to OpenAI for:", title);
  const chat = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "user",
        content: prompt
      }
    ],
    temperature: 0.8,
    max_tokens: 100
  });
  return chat.choices[0].message.content.trim();
}
// Main handler
Deno.serve(async (req)=>{
  console.log("🟢 career-switch-navigator invoked, method:", req.method);
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    console.log("🟡 Handling preflight OPTIONS request");
    return new Response(null, {
      status: 204,
      headers: corsHeaders
    });
  }
  // Only POST allowed
  if (req.method !== "POST") {
    console.warn("⚠️ Method not allowed:", req.method);
    return new Response("Method Not Allowed", {
      status: 405,
      headers: corsHeaders
    });
  }
  try {
    // Parse payload
    const body = await req.json();
    const profile = body.profile;
    const targetIndustry = body.targetIndustry;
    const targetDomain = body.targetDomain;
    console.log("📥 Payload received:", JSON.stringify({
      profile,
      targetIndustry,
      targetDomain
    }, null, 2));
    if (!profile || !targetIndustry || !targetDomain) {
      throw new Error("Missing profile, targetIndustry, or targetDomain");
    }
    // Supabase auth (optional)
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });
    const token = req.headers.get("Authorization")?.replace("Bearer ", "") || "";
    console.log("🔐 Authenticating token...", token ? "[REDACTED]" : "[MISSING]");
    const { data: authData, error: authError } = await supabase.auth.getUser(token);
    if (authError || !authData.user) {
      console.error("❌ Auth failed:", authError);
      throw new Error("Authentication failed");
    }
    // Build suggestions
    const domainName = getDomainName(profile.domain);
    const years = profile.experienceYears || 0;
    const skills = profile.skills || [];
    console.log("🧠 Domain:", domainName, "| Years:", years, "| Skills:", skills);
    const titles = buildPool(domainName).slice(0, 5);
    console.log("📌 Title pool:", titles);
    const suggestions = await Promise.all(titles.map(async (title)=>{
      try {
        const resources = await fetchResources(title);
        const rationale = await enrichRationale({
          title,
          domain: domainName,
          years,
          skills
        });
        return {
          title,
          rationale,
          resources
        };
      } catch (innerErr) {
        console.error(`❌ Failed enrichment for ${title}:`, innerErr);
        return {
          title,
          rationale: "Could not generate rationale",
          resources: []
        };
      }
    }));
    console.log("📤 Suggestions:", JSON.stringify(suggestions, null, 2));
    // Return response
    const responsePayload = {
      suggestions
    };
    console.log("📤 Sending response:", JSON.stringify(responsePayload, null, 2));
    return new Response(JSON.stringify(responsePayload), {
      status: 200,
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json"
      }
    });
  } catch (err) {
    console.error("❌ Error in career-switch-navigator:", err);
    return new Response(JSON.stringify({
      error: err.message
    }), {
      status: 500,
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json"
      }
    });
  }
});
