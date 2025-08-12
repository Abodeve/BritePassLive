/*
  # Add description field to profile_experiences

  1. Changes
    - Add optional description field (text) to profile_experiences table
    - Add index on profile_id for better query performance

  2. Notes
    - Field is nullable to maintain compatibility with existing records
    - Using text type to allow for longer descriptions
    - Index improves performance when querying experiences by profile
*/

DO $$ BEGIN
  -- Add description column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profile_experiences' AND column_name = 'description'
  ) THEN
    ALTER TABLE profile_experiences ADD COLUMN description text;
  END IF;

  -- Add index on profile_id if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE tablename = 'profile_experiences' AND indexname = 'profile_experiences_profile_id_idx'
  ) THEN
    CREATE INDEX profile_experiences_profile_id_idx ON profile_experiences(profile_id);
  END IF;
END $$;