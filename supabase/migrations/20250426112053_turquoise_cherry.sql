/*
  # Add age and gender fields to profiles table

  1. Changes
    - Add optional age field (text) to profiles table
    - Add optional gender field (text) to profiles table

  2. Notes
    - Both fields are nullable
    - Using text type for flexibility in age representation
    - Using text type for gender to allow free-form input
*/

DO $$ BEGIN
  -- Add age column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'age'
  ) THEN
    ALTER TABLE profiles ADD COLUMN age text;
  END IF;

  -- Add gender column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'gender'
  ) THEN
    ALTER TABLE profiles ADD COLUMN gender text;
  END IF;
END $$;