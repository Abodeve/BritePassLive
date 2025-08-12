/*
  # Add industry field to profiles table

  1. Changes
    - Add optional industry field (text) to profiles table

  2. Notes
    - Field is nullable
    - Using text type to store industry selection
*/

DO $$ BEGIN
  -- Add industry column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'industry'
  ) THEN
    ALTER TABLE profiles ADD COLUMN industry text;
  END IF;
END $$;