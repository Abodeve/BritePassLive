/*
  # Add description and updated_at columns to profile_experiences

  1. Changes
    - Add optional description field (text) to profile_experiences table
    - Add updated_at timestamp field with trigger
    - Add index on profile_id for better performance

  2. Notes
    - Description field is nullable
    - Updated_at automatically updates on record changes
    - Index improves query performance for profile lookups
*/

-- Add description column if it doesn't exist
ALTER TABLE profile_experiences ADD COLUMN IF NOT EXISTS description text;

-- Add updated_at column if it doesn't exist
ALTER TABLE profile_experiences ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

-- Create trigger function
CREATE OR REPLACE FUNCTION update_experiences_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger
DROP TRIGGER IF EXISTS update_experiences_updated_at ON profile_experiences;
CREATE TRIGGER update_experiences_updated_at
  BEFORE UPDATE ON profile_experiences
  FOR EACH ROW
  EXECUTE FUNCTION update_experiences_updated_at();

-- Add index for better performance
CREATE INDEX IF NOT EXISTS profile_experiences_profile_id_idx ON profile_experiences(profile_id);