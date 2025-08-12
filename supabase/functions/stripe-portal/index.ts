import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import Stripe from "npm:stripe@13.2.0";

// 💡 Use same mode selection logic
const mode = Deno.env.get("STRIPE_MODE") || "test";
const stripeSecret = mode === "test"
  ? Deno.env.get("STRIPE_SECRET_KEY_TEST")
  : Deno.env.get("STRIPE_SECRET_KEY_LIVE");

// ✅ Add debug logs
console.log("🔍 Stripe Mode:", mode);
console.log("🔐 Stripe Key Type:", stripeSecret?.startsWith("sk_test_") ? "test" : "live");

if (!stripeSecret) {
  throw new Error(`Stripe key not set for ${mode} mode`);
}

const stripe = new Stripe(stripeSecret, {
  apiVersion: "2023-10-16",
});

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-requested-with',
  'Access-Control-Max-Age': '86400',
};

serve(async (req) => {
  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: corsHeaders,
    });
  }

  try {
    const { customer_id } = await req.json();

    if (!customer_id) {
      throw new Error("Missing customer_id parameter");
    }

    // 🔍 Log customer ID and verify it matches mode
    const isCustomerTest = customer_id.startsWith("cus_test_");
    console.log("👤 Customer ID:", customer_id);
    console.log("🧪 Customer is test:", isCustomerTest);

    // ⚠️ Fail fast if modes don't match
    if (mode === "test" && !isCustomerTest) {
      throw new Error("Test mode requires a test customer ID");
    }

    const session = await stripe.billingPortal.sessions.create({
      customer: customer_id,
      return_url: req.headers.get("Referer") || "https://your-domain.com",
    });

    return new Response(
      JSON.stringify({ url: session.url }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error) {
    console.error("❌ Stripe Portal Error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 400,
    });
  }
});