import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import OpenAI from "https://esm.sh/openai";

// CORS headers
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

// Helper: Normalize domain
function getDomainName(domain) {
  if (typeof domain === "string") {
    try {
      const parsed = JSON.parse(domain);
      return parsed.name || domain;
    } catch {
      return domain;
    }
  }
  if (domain && typeof domain === "object") {
    return domain.name || JSON.stringify(domain);
  }
  return "Professional";
}

// Helper: Role pool by domain
function buildPool(domain) {
  if (/Artificial Intelligence|AI/i.test(domain)) {
    return [
      "Machine Learning Engineer",
      "Data Scientist",
      "AI Product Manager",
      "Research Scientist",
      "AI Consultant",
    ];
  } else if (/Data/i.test(domain)) {
    return [
      "Data Analyst",
      "Data Engineer",
      "Business Intelligence Analyst",
      "Data Scientist",
      "Data Architect",
    ];
  } else if (/Design/i.test(domain)) {
    return [
      "Interaction Designer",
      "UX Designer",
      "Product Designer",
      "Design Lead",
      "Design Operations Manager",
    ];
  } else if (/Marketing/i.test(domain)) {
    return [
      "Growth Marketing Manager",
      "Digital Marketing Specialist",
      "Content Strategist",
      "SEO/SEM Specialist",
      "Brand Manager",
    ];
  } else {
    return [
      `${domain} Specialist`,
      `Senior ${domain} Specialist`,
      `${domain} Manager`,
      `${domain} Consultant`,
      `${domain} Director`,
    ];
  }
}

// Helper: Fetch top 3 resources via SerpAPI
async function fetchResources(title) {
  const apiKey = Deno.env.get("SERPAPI_KEY");
  const query = encodeURIComponent(`${title} job overview`);
  const res = await fetch(`https://serpapi.com/search.json?engine=google&q=${query}&api_key=${apiKey}`);
  const json = await res.json();
  const results = (json.organic_results || []).slice(0, 3);
  return results.map((r) => ({
    title: r.title,
    url: r.link,
  }));
}

// Helper: Enrich rationale with OpenAI
async function enrichRationale({ title, domain, years, skills }) {
  const openai = new OpenAI({ apiKey: Deno.env.get("OPENAI_API_KEY") });

  const prompt = `
You are a friendly career coach. Write a 2–3 sentence blurb explaining why "${title}" is an excellent next step for someone with:
• ${years} years of experience in ${domain}
• Key skills: ${skills.join(", ")}

Make it personal, engaging, and specific to this role.
`;

  const chat = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.8,
    max_tokens: 100,
  });

  return chat.choices[0].message.content.trim();
}

// Main handler
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: corsHeaders,
    });
  }

  try {
    // Supabase setup
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    // Auth
    const token = req.headers.get("Authorization")?.replace("Bearer ", "") || "";
    const authRes = await supabase.auth.getUser(token);
    console.log("🔐 Supabase auth response:", authRes);

    if (authRes.error) throw new Error(`Auth failed: ${authRes.error.message}`);
    if (!authRes.data || !authRes.data.user) throw new Error("User not found");

    const user = authRes.data.user;

    // Parse payload
    const { profile } = await req.json();
    if (!profile) throw new Error("Invalid payload");

    console.log("📦 Payload profile:", profile);

    const domain = getDomainName(profile.domain);
    const skills = profile.skills || [];
    const years = profile.experienceYears || 0;

    // Build titles
    const titles = Array.from(new Set(buildPool(domain))).slice(0, 5);
    console.log("🧠 Generated titles:", titles);

    const suggestions = await Promise.all(
      titles.map(async (title) => {
        const resources = await fetchResources(title);
        const rationale = await enrichRationale({ title, domain, years, skills });
        return { title, rationale, resources };
      })
    );

    return new Response(JSON.stringify({ suggestions }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("❌ Error in career-switch-navigator:", err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});