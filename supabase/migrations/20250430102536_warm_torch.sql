/*
  # Remove start_year and end_year from profiles table

  1. Changes
    - Remove start_year and end_year columns from profiles table
    - These fields now belong in profile_experiences table only

  2. Notes
    - No data migration needed as fields should already exist in profile_experiences
    - Maintains existing table structure and constraints
*/

ALTER TABLE profiles 
  DROP COLUMN IF EXISTS start_year,
  DROP COLUMN IF EXISTS end_year;