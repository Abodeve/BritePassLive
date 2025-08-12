import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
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
    // Initialize Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    
    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error("Missing environment variables");
    }
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    // Verify authentication
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      throw new Error("Missing authorization header");
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      throw new Error("Unauthorized request");
    }

    console.log(`Starting account deletion process for user: ${user.id}`);

    // 1. Delete profile data
    const { error: profileError } = await supabase
      .from('profiles')
      .delete()
      .eq('id', user.id);
    
    if (profileError) {
      console.error("Error deleting profile:", profileError);
      throw new Error(`Failed to delete profile: ${profileError.message}`);
    }
    
    console.log("Profile data deleted successfully");

    // 2. Delete avatar from storage
    const { error: storageError } = await supabase
      .storage
      .from('avatars')
      .remove([`${user.id}.jpeg`]);
    
    if (storageError) {
      console.warn("Error deleting avatar (continuing anyway):", storageError);
      // Don't throw here, as the avatar might not exist
    } else {
      console.log("Avatar deleted successfully");
    }

    // 3. Delete premium insights if they exist
    const { error: insightsError } = await supabase
      .from('premium_insights')
      .delete()
      .eq('user_id', user.id);
    
    if (insightsError) {
      console.warn("Error deleting premium insights (continuing anyway):", insightsError);
      // Don't throw here, as insights might not exist
    } else {
      console.log("Premium insights deleted successfully");
    }

    // 4. Delete feedback entries
    const { error: feedbackError } = await supabase
      .from('feedback')
      .delete()
      .eq('user_id', user.id);
    
    if (feedbackError) {
      console.warn("Error deleting feedback (continuing anyway):", feedbackError);
      // Don't throw here, as feedback might not exist
    } else {
      console.log("Feedback entries deleted successfully");
    }

    // 5. Delete the user from auth
    const { error: userDeleteError } = await supabase.auth.admin.deleteUser(user.id);
    
    if (userDeleteError) {
      console.error("Error deleting user:", userDeleteError);
      throw new Error(`Failed to delete user: ${userDeleteError.message}`);
    }
    
    console.log("User deleted successfully");

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    console.error("Account deletion error:", error);
    
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Failed to delete account"
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});