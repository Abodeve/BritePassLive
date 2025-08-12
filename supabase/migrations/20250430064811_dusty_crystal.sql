/*
  # Initial Schema Setup

  1. New Tables
    - `profiles` table with all necessary fields and constraints
    - Support for user types, work preferences, and degree types
    - JSON storage for experiences, skills, and personality traits

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users
    - Create triggers for automatic updates
*/

-- Create enums if they don't exist
DO $$ BEGIN
  CREATE TYPE user_type AS ENUM ('graduate', 'professional', 'explorer');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE work_preference AS ENUM ('remote', 'hybrid', 'onsite');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE skill_type AS ENUM ('hard', 'soft');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE degree_type AS ENUM (
    'certificate',
    'diploma',
    'associate_degree',
    'bachelors_degree',
    'graduate_certificate',
    'postgraduate_diploma',
    'masters_degree',
    'doctorate_degree',
    'other'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- Create profiles table
DO $$ BEGIN
  CREATE TABLE IF NOT EXISTS profiles (
    id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    
    -- Personal Info
    first_name text NOT NULL,
    last_name text,
    email text,
    city text NOT NULL,
    country text NOT NULL,
    age text CHECK (age IS NULL OR (CAST(age AS INTEGER) >= 16 AND CAST(age AS INTEGER) <= 100)),
    gender text,
    
    -- Professional Info
    user_type user_type NOT NULL DEFAULT 'explorer',
    industry text,
    domain text,
    work_preference work_preference,
    
    -- Education
    degree_type degree_type,
    field text,
    institution text,
    graduation_year text,
    
    -- Career
    aspirations text,

    -- Constraints
    CONSTRAINT first_name_length CHECK (char_length(first_name) >= 1 AND char_length(first_name) <= 100),
    CONSTRAINT last_name_length CHECK (char_length(last_name) <= 100)
  );
EXCEPTION
  WHEN duplicate_table THEN NULL;
END $$;

-- Create profile_experiences table
DO $$ BEGIN
  CREATE TABLE IF NOT EXISTS profile_experiences (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
    title text NOT NULL,
    company text NOT NULL,
    start_year integer,
    end_year integer,
    description text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    CONSTRAINT valid_years CHECK (
      (start_year IS NULL) OR 
      (end_year IS NULL) OR 
      (start_year <= end_year)
    )
  );
EXCEPTION
  WHEN duplicate_table THEN NULL;
END $$;

-- Create profile_skills table
DO $$ BEGIN
  CREATE TABLE IF NOT EXISTS profile_skills (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
    skill text NOT NULL,
    type skill_type NOT NULL,
    created_at timestamptz DEFAULT now()
  );
EXCEPTION
  WHEN duplicate_table THEN NULL;
END $$;

-- Create profile_personality_traits table
DO $$ BEGIN
  CREATE TABLE IF NOT EXISTS profile_personality_traits (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
    trait_key text NOT NULL,
    trait_value text NOT NULL,
    created_at timestamptz DEFAULT now()
  );
EXCEPTION
  WHEN duplicate_table THEN NULL;
END $$;

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_personality_traits ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DO $$ BEGIN
  DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
  DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
  DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
EXCEPTION
  WHEN undefined_object THEN NULL;
END $$;

-- Create policies
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Create policies for related tables
CREATE POLICY "Users can manage their own experiences"
  ON profile_experiences FOR ALL
  USING (profile_id = auth.uid())
  WITH CHECK (profile_id = auth.uid());

CREATE POLICY "Users can manage their own skills"
  ON profile_skills FOR ALL
  USING (profile_id = auth.uid())
  WITH CHECK (profile_id = auth.uid());

CREATE POLICY "Users can manage their own traits"
  ON profile_personality_traits FOR ALL
  USING (profile_id = auth.uid())
  WITH CHECK (profile_id = auth.uid());

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_experiences_updated_at ON profile_experiences;
CREATE TRIGGER update_experiences_updated_at
  BEFORE UPDATE ON profile_experiences
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Create profile on signup trigger
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (
    id,
    first_name,
    last_name,
    email,
    city,
    country,
    user_type,
    industry,
    domain
  )
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'first_name', 'New'),
    COALESCE(NEW.raw_user_meta_data->>'last_name', 'User'),
    NEW.email,
    'Unknown City',
    'Unknown Country',
    'explorer',
    'Technology',
    'Software Development'
  );
  RETURN NEW;
END;
$$ language 'plpgsql' security definer;

-- Create trigger for new user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Create indexes
CREATE INDEX IF NOT EXISTS profiles_email_idx ON profiles(email);
CREATE INDEX IF NOT EXISTS profiles_city_country_idx ON profiles(city, country);
CREATE INDEX IF NOT EXISTS profiles_domain_idx ON profiles(domain);
CREATE INDEX IF NOT EXISTS profile_experiences_profile_id_idx ON profile_experiences(profile_id);
CREATE INDEX IF NOT EXISTS profile_skills_profile_id_idx ON profile_skills(profile_id);
CREATE INDEX IF NOT EXISTS profile_traits_profile_id_idx ON profile_personality_traits(profile_id);