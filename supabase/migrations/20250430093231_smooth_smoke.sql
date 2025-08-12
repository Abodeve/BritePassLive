/*
  # Add missing fields to profiles table

  1. Changes
    - Add field_of_study column to replace field
    - Add career_aspirations column to replace aspirations
    - Add indexes for better query performance

  2. Notes
    - Both fields are nullable
    - Maintains existing data integrity
    - Improves query performance with indexes
*/

DO $$ BEGIN
  -- Add field_of_study column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'field_of_study'
  ) THEN
    ALTER TABLE profiles ADD COLUMN field_of_study text;
  END IF;

  -- Add career_aspirations column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'career_aspirations'
  ) THEN
    ALTER TABLE profiles ADD COLUMN career_aspirations text;
  END IF;

  -- Add indexes for better performance
  CREATE INDEX IF NOT EXISTS profiles_field_of_study_idx ON profiles(field_of_study);
END $$;