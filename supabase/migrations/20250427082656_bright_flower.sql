/*
  # Add description field to work experience

  1. Changes
    - Add description field to profile_experiences table
    - Make it optional (nullable)
    - Add it to existing RLS policies

  2. Notes
    - Text field to store detailed job descriptions
    - Maintains existing security policies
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