/*
  # Update Profile Experiences Schema

  1. Changes
    - Add description column (text) to profile_experiences
    - Add updated_at column with trigger
    - Add index on profile_id for better performance

  2. Notes
    - Description field is nullable
    - updated_at automatically updates on row changes
    - Index improves query performance for profile-based lookups
*/

-- Add description column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profile_experiences' AND column_name = 'description'
  ) THEN
    ALTER TABLE profile_experiences ADD COLUMN description text;
  END IF;
END $$;

-- Add updated_at column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profile_experiences' AND column_name = 'updated_at'
  ) THEN
    ALTER TABLE profile_experiences ADD COLUMN updated_at timestamptz DEFAULT now();
  END IF;
END $$;

-- Create trigger function if it doesn't exist
CREATE OR REPLACE FUNCTION update_experiences_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgname = 'update_experiences_updated_at'
  ) THEN
    CREATE TRIGGER update_experiences_updated_at
      BEFORE UPDATE ON profile_experiences
      FOR EACH ROW
      EXECUTE FUNCTION update_experiences_updated_at();
  END IF;
END $$;

-- Add index if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE tablename = 'profile_experiences' AND indexname = 'profile_experiences_profile_id_idx'
  ) THEN
    CREATE INDEX profile_experiences_profile_id_idx ON profile_experiences(profile_id);
  END IF;
END $$;