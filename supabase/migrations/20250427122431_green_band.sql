/*
  # Convert domain storage to plain text names

  1. Changes
    - Convert domain column to store only the human-readable name
    - Extract name from JSON objects and store as plain text
    - Remove JSON structure entirely

  2. Notes
    - Preserves existing domain names while removing JSON structure
    - Maintains data integrity during conversion
    - Handles both JSON and plain text values safely
*/

DO $$ 
BEGIN
  -- Create temporary column
  ALTER TABLE profiles ADD COLUMN IF NOT EXISTS domain_name text;

  -- Extract name from JSON and store in temporary column
  UPDATE profiles 
  SET domain_name = (
    CASE 
      WHEN domain IS NOT NULL AND domain::text != '' THEN
        CASE 
          WHEN domain ~ '^[{].*[}]$' THEN -- Check if it's a JSON string
            (domain::json->>'name')::text
          ELSE
            domain -- Keep as is if it's already plain text
        END
      ELSE NULL
    END
  );

  -- Drop the old column and rename the new one
  ALTER TABLE profiles DROP COLUMN domain;
  ALTER TABLE profiles RENAME COLUMN domain_name TO domain;

  -- Add index for better performance
  CREATE INDEX IF NOT EXISTS profiles_domain_idx ON profiles(domain);
END $$;