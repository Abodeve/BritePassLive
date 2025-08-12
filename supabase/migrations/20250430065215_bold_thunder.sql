-- Create profile_experiences table if it doesn't exist
CREATE TABLE IF NOT EXISTS profile_experiences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  company text NOT NULL,
  start_year integer,
  end_year integer,
  description text,
  created_at timestamptz DEFAULT now(),
  CONSTRAINT valid_years CHECK (
    (start_year IS NULL) OR 
    (end_year IS NULL) OR 
    (start_year <= end_year)
  )
);

-- Create profile_skills table if it doesn't exist
CREATE TABLE IF NOT EXISTS profile_skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  skill text NOT NULL,
  type text NOT NULL CHECK (type IN ('hard', 'soft')),
  created_at timestamptz DEFAULT now()
);

-- Create profile_personality_traits table if it doesn't exist
CREATE TABLE IF NOT EXISTS profile_personality_traits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  trait_key text NOT NULL,
  trait_value text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE profile_experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_personality_traits ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can manage their own experiences" ON profile_experiences;
DROP POLICY IF EXISTS "Users can manage their own skills" ON profile_skills;
DROP POLICY IF EXISTS "Users can manage their own traits" ON profile_personality_traits;

-- Create policies for profile_experiences
CREATE POLICY "Users can manage their own experiences"
  ON profile_experiences
  FOR ALL
  USING (profile_id = auth.uid())
  WITH CHECK (profile_id = auth.uid());

-- Create policies for profile_skills
CREATE POLICY "Users can manage their own skills"
  ON profile_skills
  FOR ALL
  USING (profile_id = auth.uid())
  WITH CHECK (profile_id = auth.uid());

-- Create policies for profile_personality_traits
CREATE POLICY "Users can manage their own traits"
  ON profile_personality_traits
  FOR ALL
  USING (profile_id = auth.uid())
  WITH CHECK (profile_id = auth.uid());

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_profile_experiences_profile_id 
  ON profile_experiences(profile_id);

CREATE INDEX IF NOT EXISTS idx_profile_skills_profile_id 
  ON profile_skills(profile_id);

CREATE INDEX IF NOT EXISTS idx_profile_traits_profile_id 
  ON profile_personality_traits(profile_id);