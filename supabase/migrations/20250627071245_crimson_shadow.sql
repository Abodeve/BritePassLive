/*
  # Add Feedback and Consent Tables

  1. New Tables
    - `feedback` table for storing user feedback
    - Add consent_given_at column to profiles table

  2. Security
    - Enable RLS on feedback table
    - Add policies for authenticated users
*/

-- Create feedback table
CREATE TABLE IF NOT EXISTS feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  emoji_rating text NOT NULL,
  comment text,
  tag text,
  device_info jsonb,
  created_at timestamptz DEFAULT now()
);

-- Add consent_given_at to profiles if it doesn't exist
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'consent_given_at'
  ) THEN
    ALTER TABLE profiles ADD COLUMN consent_given_at timestamptz;
  END IF;
END $$;

-- Enable RLS on feedback table
ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;

-- Create policies for feedback table
CREATE POLICY "Users can insert their own feedback"
  ON feedback FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own feedback"
  ON feedback FOR SELECT
  USING (auth.uid() = user_id);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS feedback_user_id_idx ON feedback(user_id);
CREATE INDEX IF NOT EXISTS profiles_consent_given_at_idx ON profiles(consent_given_at);