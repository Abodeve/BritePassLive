export interface ArchetypeMatch {
  id: string;
  title: string;
  description: string;
  icon: string;
  tags: string[];
  matchScore: number;
  matchedTags: string[];
  strengths: string[];
  careerPaths: string[];
}

// Define archetypes with their associated tags
const ARCHETYPES: ArchetypeMatch[] = [
  {
    id: 'innovator',
    title: 'The Innovator',
    description: 'You thrive on creating new solutions and pushing boundaries. Innovation drives you, and you excel at turning ideas into reality.',
    icon: '💡',
    tags: ['creative', 'problem-solving', 'technology', 'entrepreneurial', 'future-focused', 'independent', 'analytical', 'innovation', 'making a difference', 'learning', 'autonomy', 'fast-paced', 'driving innovation', 'solving problems'],
    matchScore: 0,
    matchedTags: [],
    strengths: ['Creative thinking', 'Problem solving', 'Technology adoption', 'Strategic vision'],
    careerPaths: ['Product Manager', 'Startup Founder', 'R&D Engineer', 'Innovation Consultant'],
  },
  {
    id: 'collaborator',
    title: 'The Collaborator',
    description: 'You excel in team environments and believe the best results come from working together. Building relationships and fostering cooperation is your strength.',
    icon: '🤝',
    tags: ['empathetic', 'supportive', 'team-oriented', 'collaborative', 'helping others', 'building relationships', 'teaching others', 'supporting growth', 'healthcare', 'education', 'social impact'],
    matchScore: 0,
    matchedTags: [],
    strengths: ['Team leadership', 'Communication', 'Conflict resolution', 'Emotional intelligence'],
    careerPaths: ['Project Manager', 'HR Business Partner', 'Team Lead', 'Organizational Development'],
  },
  {
    id: 'analyst',
    title: 'The Analyst',
    description: 'You love diving deep into data and uncovering insights. Your analytical mind helps organizations make informed decisions.',
    icon: '📊',
    tags: ['analytical', 'organized', 'methodical', 'focused', 'learning', 'stability', 'improving systems', 'delivering results', 'finance', 'science', 'technology'],
    matchScore: 0,
    matchedTags: [],
    strengths: ['Data analysis', 'Critical thinking', 'Research skills', 'Pattern recognition'],
    careerPaths: ['Data Scientist', 'Business Analyst', 'Research Analyst', 'Strategy Consultant'],
  },
  {
    id: 'leader',
    title: 'The Leader',
    description: 'You naturally inspire and guide others toward success. Your vision and decisiveness make you effective at driving change.',
    icon: '👑',
    tags: ['decisive', 'independent', 'recognition', 'competition', 'leading teams', 'inspiring change', 'delivering results', 'business', 'finance'],
    matchScore: 0,
    matchedTags: [],
    strengths: ['Strategic thinking', 'Decision making', 'Team motivation', 'Change management'],
    careerPaths: ['Executive', 'Department Head', 'Entrepreneur', 'Management Consultant'],
  },
  {
    id: 'creator',
    title: 'The Creator',
    description: 'You express yourself through creative work and bring beauty and meaning to the world. Your imagination is your greatest asset.',
    icon: '🎨',
    tags: ['creative', 'adventurous', 'flexible', 'dynamic', 'creating beauty', 'arts & design', 'entertainment'],
    matchScore: 0,
    matchedTags: [],
    strengths: ['Creative expression', 'Visual design', 'Storytelling', 'Brand development'],
    careerPaths: ['Designer', 'Creative Director', 'Content Creator', 'Brand Manager'],
  },
  {
    id: 'helper',
    title: 'The Helper',
    description: 'You find fulfillment in supporting others and making a positive impact. Your empathy and dedication drive meaningful change.',
    icon: '🤲',
    tags: ['empathetic', 'supportive', 'making a difference', 'helping others', 'steady', 'teaching others', 'supporting growth', 'healthcare', 'education', 'social impact'],
    matchScore: 0,
    matchedTags: [],
    strengths: ['Emotional support', 'Active listening', 'Mentoring', 'Community building'],
    careerPaths: ['Social Worker', 'Counselor', 'Teacher', 'Non-profit Leader'],
  },
  {
    id: 'achiever',
    title: 'The Achiever',
    description: 'You are driven by results and excellence. Setting and reaching ambitious goals energizes you and pushes you forward.',
    icon: '🏆',
    tags: ['decisive', 'organized', 'financial success', 'recognition', 'competition', 'growth', 'structured', 'focused', 'delivering results', 'business', 'finance'],
    matchScore: 0,
    matchedTags: [],
    strengths: ['Goal achievement', 'Performance optimization', 'Competitive analysis', 'Results delivery'],
    careerPaths: ['Sales Director', 'Operations Manager', 'Performance Coach', 'Business Development'],
  },
  {
    id: 'explorer',
    title: 'The Explorer',
    description: 'You are curious about the world and love discovering new possibilities. Adventure and learning fuel your passion.',
    icon: '🧭',
    tags: ['curious', 'adventurous', 'learning', 'autonomy', 'flexible', 'dynamic', 'solving problems', 'environment'],
    matchScore: 0,
    matchedTags: [],
    strengths: ['Adaptability', 'Learning agility', 'Cultural awareness', 'Innovation'],
    careerPaths: ['Consultant', 'Researcher', 'Travel Writer', 'International Business'],
  },
];

// Helper function to normalize tags for better matching
function normalizeTag(tag: string): string {
  return tag.toLowerCase().trim().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ');
}

// Helper function to check if two tags are similar
function tagsMatch(userTag: string, archetypeTag: string): boolean {
  const normalizedUserTag = normalizeTag(userTag);
  const normalizedArchetypeTag = normalizeTag(archetypeTag);
  
  // Exact match
  if (normalizedUserTag === normalizedArchetypeTag) {
    return true;
  }
  
  // Partial match (one contains the other)
  if (normalizedUserTag.includes(normalizedArchetypeTag) || 
      normalizedArchetypeTag.includes(normalizedUserTag)) {
    return true;
  }
  
  // Word-level matching for compound phrases
  const userWords = normalizedUserTag.split(' ');
  const archetypeWords = normalizedArchetypeTag.split(' ');
  
  // Check if any significant words match
  const significantMatches = userWords.filter(word => 
    word.length > 2 && archetypeWords.some(archetypeWord => 
      archetypeWord.length > 2 && (word === archetypeWord || 
      word.includes(archetypeWord) || archetypeWord.includes(word))
    )
  );
  
  return significantMatches.length > 0;
}

export function matchArchetype(tags: string[]): ArchetypeMatch {
  console.log('🎯 Starting archetype matching with tags:', tags);
  
  if (!tags || tags.length === 0) {
    console.warn('⚠️ No tags provided for archetype matching');
    return {
      id: 'explorer',
      title: 'The Explorer',
      description: 'You are curious about the world and love discovering new possibilities. Complete the discovery process to get a more personalized result.',
      icon: '🧭',
      tags: [],
      matchScore: 0,
      matchedTags: [],
      strengths: ['Adaptability', 'Learning agility', 'Cultural awareness', 'Innovation'],
      careerPaths: ['Consultant', 'Researcher', 'Travel Writer', 'International Business'],
    };
  }

  // Calculate match scores and collect matched tags for each archetype
  const scoredArchetypes = ARCHETYPES.map(archetype => {
    const matchedTags: string[] = [];
    
    // Check each user tag against each archetype tag
    tags.forEach(userTag => {
      archetype.tags.forEach(archetypeTag => {
        if (tagsMatch(userTag, archetypeTag)) {
          // Only add if not already matched
          if (!matchedTags.some(matched => tagsMatch(matched, archetypeTag))) {
            matchedTags.push(archetypeTag);
          }
        }
      });
    });

    // Calculate match score based on matched tags vs total archetype tags
    const matchScore = matchedTags.length / Math.max(archetype.tags.length, 1);
    
    console.log(`📊 ${archetype.title}:`, {
      matchedTags: matchedTags.length,
      totalTags: archetype.tags.length,
      matchScore: matchScore.toFixed(2),
      matches: matchedTags
    });

    return {
      ...archetype,
      matchedTags,
      matchScore,
    };
  });

  // Sort by match score (descending) and get the best match
  const sortedArchetypes = scoredArchetypes.sort((a, b) => {
    // Primary sort: match score
    if (b.matchScore !== a.matchScore) {
      return b.matchScore - a.matchScore;
    }
    // Secondary sort: number of matched tags (in case of tie)
    return b.matchedTags.length - a.matchedTags.length;
  });

  const bestMatch = sortedArchetypes[0];

  // If no good matches found, ensure we still return a reasonable result
  if (bestMatch.matchScore === 0) {
    console.log('⚠️ No strong matches found, using Explorer as fallback');
    const explorerMatch = scoredArchetypes.find(a => a.id === 'explorer') || bestMatch;
    return {
      ...explorerMatch,
      matchScore: 0.3, // Give it a small score to indicate partial match
      matchedTags: tags.slice(0, 2), // Use some of the user's tags
    };
  }

  console.log('✨ Best archetype match:', {
    archetype: bestMatch.title,
    score: bestMatch.matchScore.toFixed(2),
    matchedTags: bestMatch.matchedTags,
    userTags: tags
  });

  return bestMatch;
}