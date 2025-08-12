/*
  # Add career_aspirations column to profiles table

  1. Changes
    - Add career_aspirations column to profiles table
    - Make it nullable text field
    - Add to existing RLS policies

  2. Notes
    - Field is nullable to maintain compatibility with existing records
    - Using text type to allow for longer descriptions
*/

DO $$ BEGIN
  -- Add career_aspirations column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'career_aspirations'
  ) THEN
    ALTER TABLE profiles ADD COLUMN career_aspirations text;
  END IF;
END $$;