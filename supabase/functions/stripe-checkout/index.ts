import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import Stripe from "npm:stripe@13.2.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// 💡 Detect mode and assign key
const mode = Deno.env.get("STRIPE_MODE") || "test";
const stripeSecret = mode === "test"
  ? Deno.env.get("STRIPE_SECRET_KEY_TEST")
  : Deno.env.get("STRIPE_SECRET_KEY_LIVE");

console.log("🔍 Stripe Mode:", mode);
console.log("🔐 Stripe Key Type:", stripeSecret?.startsWith("sk_test_") ? "test" : "live");

if (!stripeSecret) {
  throw new Error(`Stripe key not set for ${mode} mode`);
}

const stripe = new Stripe(stripeSecret, {
  apiVersion: "2023-10-16",
});

const supabase = createClient(
  Deno.env.get("SUPABASE_URL") ?? '',
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ''
);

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
    const authHeader = req.headers.get("authorization") ?? "";
    const token = authHeader.replace("Bearer ", "");

    const { data: { user }, error: userError } = await supabase.auth.getUser(token);
    if (userError || !user) {
      throw new Error("User not authenticated");
    }

    const { price_id, success_url, cancel_url } = await req.json();
    if (!price_id || !success_url || !cancel_url) {
      throw new Error("Missing required parameters");
    }

    console.log("🏷️ Price ID:", price_id);

    // 🔄 Ensure customer record
    let customerId;
    const { data: existing } = await supabase
      .from("stripe_customers")
      .select("stripe_customer_id")
      .eq("id", user.id)
      .single();

    if (existing?.stripe_customer_id) {
      customerId = existing.stripe_customer_id;
    } else {
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: { supabase_user_id: user.id },
      });
      customerId = customer.id;

      const { error: insertError } = await supabase.from("stripe_customers").insert([
        { id: user.id, stripe_customer_id: customerId }
      ]);
      if (insertError) throw new Error("Failed to insert customer record: " + insertError.message);
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [{ price: price_id, quantity: 1 }],
      mode: "subscription",
      success_url,
      cancel_url,
      metadata: {
        supabase_user_id: user.id,
      }
    });

    return new Response(JSON.stringify({ id: session.id, url: session.url }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    console.error("❌ Stripe Checkout Error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 400,
    });
  }
});