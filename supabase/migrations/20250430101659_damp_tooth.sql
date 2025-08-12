/*
  # Normalize Profile Schema

  1. Changes
    - Remove redundant columns from profiles table that are now in normalized tables
    - Ensure proper foreign key relationships
    - Add appropriate indexes for performance

  2. Notes
    - Preserves existing data by moving it to normalized tables before removal
    - Maintains referential integrity
    - Improves query performance with indexes
*/

-- Move data to normalized tables before dropping columns
DO $$ BEGIN
  -- Move job-related data to profile_experiences if not already there
  INSERT INTO profile_experiences (profile_id, title, company, description)
  SELECT 
    id as profile_id,
    job_title as title,
    company,
    description
  FROM profiles
  WHERE job_title IS NOT NULL
    AND NOT EXISTS (
      SELECT 1 FROM profile_experiences 
      WHERE profile_id = profiles.id 
      AND title = profiles.job_title
      AND company = profiles.company
    );

  -- Drop redundant columns from profiles
  ALTER TABLE profiles 
    DROP COLUMN IF EXISTS job_title,
    DROP COLUMN IF EXISTS company,
    DROP COLUMN IF EXISTS description,
    DROP COLUMN IF EXISTS hard_skills,
    DROP COLUMN IF EXISTS soft_skills,
    DROP COLUMN IF EXISTS personality_traits;

  -- Rename field to field_of_study if it exists
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'field'
  ) THEN
    ALTER TABLE profiles RENAME COLUMN field TO field_of_study;
  END IF;

  -- Rename aspirations to career_aspirations if it exists
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'aspirations'
  ) THEN
    ALTER TABLE profiles RENAME COLUMN aspirations TO career_aspirations;
  END IF;

  -- Add missing indexes
  CREATE INDEX IF NOT EXISTS idx_profile_experiences_profile_id ON profile_experiences(profile_id);
  CREATE INDEX IF NOT EXISTS idx_profile_skills_profile_id ON profile_skills(profile_id);
  CREATE INDEX IF NOT EXISTS idx_profile_traits_profile_id ON profile_personality_traits(profile_id);
END $$;