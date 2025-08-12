import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

interface ProfileData {
  domain: any;
  skills: string[];
  experienceYears: number;
  personalityTraits: string[];
  careerAspirations?: string;
  location?: {
    city: string;
    country: string;
  };
  education?: {
    degreeType: string;
    fieldOfStudy: string;
  };
}

interface RequestPayload {
  profile: ProfileData;
  goal: string;
  timelineMonths: number;
  preferences: {
    jobFlexibility: boolean;
    fullTimeStudy: boolean;
    learningStyle: string;
  };
}

interface JourneyStep {
  title: string;
  durationMonths: number;
  skillsToLearn: string[];
  certifications: string[];
  resources: { title: string; url: string }[];
}

interface PathResponse {
  targetRole: string;
  transitionType: string[];
  estimatedSalary: { min: number; max: number; median: number };
  journey: JourneyStep[];
  summaryInsight: string;
  actionSteps: string[];
}

// Helper function to extract domain name
function getDomainName(domain: any): string {
  if (typeof domain === 'string') {
    try {
      const parsed = JSON.parse(domain);
      return parsed.name || domain;
    } catch {
      return domain;
    }
  }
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

// Generate mock path data based on user input
function generateMockPath(payload: RequestPayload): PathResponse {
  console.log("Generating mock path with payload:", JSON.stringify(payload, null, 2));
  
  const domainName = getDomainName(payload.profile.domain);
  const industry = getIndustry(payload.profile.domain);
  const skills = payload.profile.skills || [];
  const experienceYears = payload.profile.experienceYears || 1;
  const goal = payload.goal;
  const timelineMonths = payload.timelineMonths;
  
  // Determine target role based on goal and current domain
  let targetRole = "Senior " + domainName + " Professional";
  let transitionType = ["Upskilling"];
  let salaryIncrease = 1.3; // 30% increase by default
  
  if (goal === 'career-change') {
    // For career change, pick a related but different domain
    if (domainName.includes("Development") || domainName.includes("Engineering")) {
      targetRole = "Product Manager";
      transitionType = ["Career Change", "Lateral Move"];
    } else if (domainName.includes("Design")) {
      targetRole = "UX Researcher";
      transitionType = ["Career Change", "Specialization"];
    } else if (domainName.includes("Marketing")) {
      targetRole = "Growth Product Manager";
      transitionType = ["Career Change", "Upskilling"];
    } else if (domainName.includes("Data")) {
      targetRole = "AI Engineer";
      transitionType = ["Career Change", "Upskilling"];
    } else {
      targetRole = "Digital Transformation Consultant";
      transitionType = ["Career Change", "Upskilling"];
    }
    salaryIncrease = 1.4; // 40% increase for career change
  } else if (goal === 'income-increase') {
    // For income increase, focus on leadership or specialized roles
    targetRole = "Lead " + domainName + " Specialist";
    transitionType = ["Upskilling", "Leadership"];
    salaryIncrease = 1.5; // 50% increase
  } else if (goal === 'remote-work') {
    // For remote work, focus on roles that are commonly remote
    targetRole = "Remote " + domainName + " Consultant";
    transitionType = ["Remote Transition", "Freelancing"];
    salaryIncrease = 1.2; // 20% increase
  } else if (goal === 'work-life') {
    // For work-life balance, focus on roles with better balance
    targetRole = domainName + " Team Lead";
    transitionType = ["Work-Life Optimization", "Role Restructuring"];
    salaryIncrease = 1.15; // 15% increase
  } else if (goal === 'fulfillment') {
    // For fulfillment, focus on roles with purpose
    targetRole = domainName + " Impact Specialist";
    transitionType = ["Purpose Alignment", "Specialization"];
    salaryIncrease = 1.25; // 25% increase
  }
  
  // Base salary calculation
  const baseSalary = 60000 + (experienceYears * 5000);
  const targetSalary = Math.round(baseSalary * salaryIncrease);
  
  // Generate journey steps based on timeline and goal
  const journey: JourneyStep[] = [];
  
  // First step - usually involves learning or certification
  journey.push({
    title: "Associate " + domainName + " Specialist",
    durationMonths: Math.round(timelineMonths * 0.3),
    skillsToLearn: [
      skills.length > 0 ? skills[0] : "Technical Fundamentals",
      "Project Management",
      "Communication"
    ],
    certifications: [domainName + " Fundamentals Certification"],
    resources: [
      { 
        title: domainName + " Bootcamp", 
        url: "https://www.coursera.org/courses?query=" + encodeURIComponent(domainName) 
      },
      { 
        title: "Introduction to " + industry, 
        url: "https://www.udemy.com/courses/search/?src=ukw&q=" + encodeURIComponent(industry) 
      }
    ]
  });
  
  // Second step - intermediate role
  journey.push({
    title: domainName + " Specialist",
    durationMonths: Math.round(timelineMonths * 0.3),
    skillsToLearn: [
      "Advanced " + domainName + " Techniques",
      "Team Collaboration",
      "Strategic Thinking"
    ],
    certifications: ["Professional " + domainName + " Certification"],
    resources: [
      { 
        title: "Advanced " + domainName + " Course", 
        url: "https://www.edx.org/search?q=" + encodeURIComponent(domainName) 
      },
      { 
        title: industry + " Best Practices", 
        url: "https://www.linkedin.com/learning/search?keywords=" + encodeURIComponent(industry) 
      }
    ]
  });
  
  // Final step - target role
  journey.push({
    title: targetRole,
    durationMonths: Math.round(timelineMonths * 0.4),
    skillsToLearn: [
      "Leadership",
      "Strategic Planning",
      goal === 'remote-work' ? "Remote Collaboration" : "Team Management"
    ],
    certifications: [
      goal === 'income-increase' ? "Advanced " + domainName + " Leadership" : 
      goal === 'remote-work' ? "Remote Work Management" :
      "Senior " + domainName + " Professional"
    ],
    resources: [
      { 
        title: "Leadership in " + industry, 
        url: "https://www.masterclass.com/" 
      },
      { 
        title: targetRole + " Masterclass", 
        url: "https://www.pluralsight.com/search?q=" + encodeURIComponent(targetRole) 
      }
    ]
  });
  
  // Generate action steps
  const actionSteps = [
    "Complete " + domainName + " Fundamentals course within 30 days",
    "Join " + industry + " community and attend monthly meetups",
    "Build a portfolio with 3 " + domainName + " projects",
    "Connect with 5 professionals in your target role",
    "Prepare for " + journey[0].certifications[0] + " exam"
  ];
  
  // Generate summary insight
  let summaryInsight = "";
  if (goal === 'career-change') {
    summaryInsight = `Your background in ${domainName} provides a solid foundation for transitioning to ${targetRole}. Focus on transferable skills while building domain expertise in your new area.`;
  } else if (goal === 'income-increase') {
    summaryInsight = `With your ${experienceYears} years of experience, specializing in advanced ${domainName} skills and leadership will position you for significant income growth.`;
  } else if (goal === 'remote-work') {
    summaryInsight = `Your ${domainName} skills are highly adaptable to remote work. Building a strong portfolio and remote collaboration skills will open global opportunities.`;
  } else if (goal === 'work-life') {
    summaryInsight = `Transitioning to a ${targetRole} role will give you more control over your schedule while leveraging your ${domainName} expertise.`;
  } else {
    summaryInsight = `Aligning your ${domainName} skills with purpose-driven projects in ${industry} will increase your job satisfaction and impact.`;
  }
  
  return {
    targetRole,
    transitionType,
    estimatedSalary: {
      min: Math.round(targetSalary * 0.9),
      max: Math.round(targetSalary * 1.1),
      median: targetSalary
    },
    journey,
    summaryInsight,
    actionSteps
  };
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: corsHeaders,
    });
  }

  try {
    // Verify environment variables are available
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    
    if (!supabaseUrl || !supabaseServiceRoleKey) {
      console.error("Missing required environment variables:", {
        hasUrl: !!supabaseUrl,
        hasServiceKey: !!supabaseServiceRoleKey
      });
      throw new Error("Missing required environment variables");
    }

    // Initialize Supabase client with error handling
    let supabaseClient;
    try {
      supabaseClient = createClient(
        supabaseUrl,
        supabaseServiceRoleKey,
        {
          auth: {
            autoRefreshToken: false,
            persistSession: false,
          },
        }
      );
    } catch (clientError) {
      console.error("Failed to create Supabase client:", clientError);
      throw new Error("Failed to initialize Supabase client");
    }

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      throw new Error("Missing authorization header");
    }

    const { data: { user }, error: authError } = await supabaseClient.auth.getUser(
      authHeader.replace("Bearer ", "")
    );

    if (authError || !user) {
      console.error("Authentication error:", authError);
      throw new Error("Unauthorized request");
    }

    // Parse request payload
    const payload: RequestPayload = await req.json();
    
    if (!payload.profile || !payload.goal) {
      throw new Error("Invalid request payload");
    }

    console.log("Processing path builder request:", {
      userId: user.id,
      goal: payload.goal,
      timelineMonths: payload.timelineMonths,
      domain: typeof payload.profile.domain === 'object' ? payload.profile.domain.name : payload.profile.domain,
      skillsCount: payload.profile.skills?.length || 0,
      experienceYears: payload.profile.experienceYears
    });

    // Generate path data
    const pathData = generateMockPath(payload);

    return new Response(JSON.stringify(pathData), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    console.error("Path builder error:", error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Failed to generate career path"
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});