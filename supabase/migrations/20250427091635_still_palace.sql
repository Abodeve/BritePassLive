/*
  # Convert domain column from JSON to text

  1. Changes
    - Convert profiles.domain from JSON to text
    - Extract and store only the domain key
    - Add index for better query performance

  2. Notes
    - Backfills existing JSON data by extracting the "key" value
    - Maintains data integrity during conversion
*/

DO $$ 
BEGIN
  -- Create temporary column
  ALTER TABLE profiles ADD COLUMN IF NOT EXISTS domain_key text;

  -- Extract key from JSON and store in temporary column
  UPDATE profiles 
  SET domain_key = (
    CASE 
      WHEN domain IS NOT NULL AND domain::text != '' THEN
        CASE 
          WHEN domain::json->>'key' IS NOT NULL THEN domain::json->>'key'
          ELSE domain::text
        END
      ELSE NULL
    END
  );

  -- Drop the old column and rename the new one
  ALTER TABLE profiles DROP COLUMN domain;
  ALTER TABLE profiles RENAME COLUMN domain_key TO domain;

  -- Add index for better performance
  CREATE INDEX IF NOT EXISTS profiles_domain_idx ON profiles(domain);
END $$;