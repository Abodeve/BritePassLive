import { createClient } from "npm:@supabase/supabase-js@2.39.7";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

interface ProfileData {
  domain: string;
  location: string;
}

interface LifestyleData {
  monthlyIncome: number;
  monthlyExpenses: number;
}

interface TargetCityData {
  country: string;
  city: string;
}

interface RequestPayload {
  profile: ProfileData;
  lifestyle: LifestyleData;
  targetCity: TargetCityData;
}

// Cost of living adjustment factors (mock data)
const CITY_FACTORS: Record<string, number> = {
  "Dublin": 1.0,
  "London": 1.2,
  "Berlin": 0.85,
  "Paris": 1.1,
  "Amsterdam": 0.95,
  "Barcelona": 0.8,
  "New York": 1.4,
  "San Francisco": 1.5,
  "Toronto": 1.05,
  "Sydney": 1.15,
  "Singapore": 1.25,
  "Tokyo": 1.3,
};

// Salary adjustment factors (mock data)
const SALARY_FACTORS: Record<string, number> = {
  "Dublin": 1.0,
  "London": 1.15,
  "Berlin": 0.9,
  "Paris": 1.05,
  "Amsterdam": 1.0,
  "Barcelona": 0.85,
  "New York": 1.35,
  "San Francisco": 1.45,
  "Toronto": 1.0,
  "Sydney": 1.1,
  "Singapore": 1.2,
  "Tokyo": 1.25,
};

// City vibes (mock data)
const CITY_VIBES: Record<string, string> = {
  "Dublin": "Friendly and vibrant with a strong tech scene",
  "London": "Fast-paced and cosmopolitan with diverse opportunities",
  "Berlin": "Creative, affordable, and culturally rich",
  "Paris": "Elegant with a strong work-life balance",
  "Amsterdam": "Progressive with excellent quality of life",
  "Barcelona": "Relaxed Mediterranean lifestyle with growing tech hub",
  "New York": "Dynamic and fast-paced with endless opportunities",
  "San Francisco": "Innovation-driven with strong tech culture",
  "Toronto": "Multicultural and welcoming with stable economy",
  "Sydney": "Outdoor lifestyle with strong work-life balance",
  "Singapore": "Efficient and modern with strong Asian market access",
  "Tokyo": "Blend of tradition and cutting-edge technology",
};

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: corsHeaders,
    });
  }

  try {
    // Verify authentication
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

    // Parse request payload
    const payload: RequestPayload = await req.json();
    
    if (!payload.profile || !payload.lifestyle || !payload.targetCity) {
      throw new Error("Invalid request payload");
    }

    console.log("Processing city switch request:", {
      currentLocation: payload.profile.location,
      targetCity: `${payload.targetCity.city}, ${payload.targetCity.country}`,
      domain: payload.profile.domain,
      monthlyIncome: payload.lifestyle.monthlyIncome,
      monthlyExpenses: payload.lifestyle.monthlyExpenses
    });

    // Get adjustment factors (with fallbacks)
    const currentCity = payload.profile.location.split(',')[0].trim();
    const targetCity = payload.targetCity.city;
    
    const costFactor = CITY_FACTORS[targetCity] || 1.0;
    const salaryFactor = SALARY_FACTORS[targetCity] || 1.0;
    const currentCostFactor = CITY_FACTORS[currentCity] || 1.0;
    const currentSalaryFactor = SALARY_FACTORS[currentCity] || 1.0;
    
    // Calculate new values
    const newMonthlyIncome = Math.round(payload.lifestyle.monthlyIncome * (salaryFactor / currentSalaryFactor));
    const newMonthlyExpenses = Math.round(payload.lifestyle.monthlyExpenses * (costFactor / currentCostFactor));
    const newDisposableIncome = newMonthlyIncome - newMonthlyExpenses;
    const currentDisposableIncome = payload.lifestyle.monthlyIncome - payload.lifestyle.monthlyExpenses;
    const disposableIncomeDifference = newDisposableIncome - currentDisposableIncome;
    
    // Determine lifestyle zone
    let lifestyleZone = "Balanced";
    if (newDisposableIncome > newMonthlyIncome * 0.2) {
      lifestyleZone = "Growth";
    } else if (newDisposableIncome < 0) {
      lifestyleZone = "Rebuilding";
    }
    
    // Generate summary
    let summary = "";
    if (disposableIncomeDifference > 0) {
      summary = `You could save an extra €${disposableIncomeDifference}/month compared to your current setup in ${currentCity}.`;
    } else if (disposableIncomeDifference < 0) {
      summary = `You would have €${Math.abs(disposableIncomeDifference)}/month less disposable income compared to ${currentCity}.`;
    } else {
      summary = `Your disposable income would be similar to your current situation in ${currentCity}.`;
    }
    
    // Get city vibe
    const cityVibe = CITY_VIBES[targetCity] || "Unique lifestyle with its own opportunities and challenges";

    const response = {
      location: `${targetCity}, ${payload.targetCity.country}`,
      averageSalary: newMonthlyIncome,
      costOfLiving: newMonthlyExpenses,
      disposableIncome: newDisposableIncome,
      summary: summary,
      lifestyleZone: lifestyleZone,
      cityVibe: cityVibe,
      comparison: {
        current: {
          income: payload.lifestyle.monthlyIncome,
          expenses: payload.lifestyle.monthlyExpenses,
          disposable: currentDisposableIncome
        },
        new: {
          income: newMonthlyIncome,
          expenses: newMonthlyExpenses,
          disposable: newDisposableIncome
        }
      }
    };

    return new Response(JSON.stringify(response), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    console.error("City switch analysis error:", error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Failed to generate city insights"
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});