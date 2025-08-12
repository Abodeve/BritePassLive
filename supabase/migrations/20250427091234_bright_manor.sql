/*
  # Add description field to profile_experiences

  1. Changes
    - Add optional description field (text) to profile_experiences table

  2. Notes
    - Field is nullable to maintain compatibility with existing records
    - Using text type to allow for longer descriptions
*/

DO $$ BEGIN
  -- Add description column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profile_experiences' AND column_name = 'description'
  ) THEN
    ALTER TABLE profile_experiences ADD COLUMN description text;
  END IF;
END $$;