/*
  # Add Logging to User Sync Trigger

  1. Changes
    - Add detailed logging to sync_user_email trigger function
    - Log input parameters and execution steps
    - Improve error handling with specific messages
    - Add validation checks for required fields

  2. Notes
    - Logs will appear in Supabase logs
    - Maintains existing functionality while adding debugging
*/

-- Create or replace the sync function with logging
CREATE OR REPLACE FUNCTION sync_user_email()
RETURNS TRIGGER AS $$
BEGIN
  -- Log incoming data
  RAISE NOTICE 'sync_user_email triggered for user_id: %, email: %', NEW.id, NEW.email;
  RAISE NOTICE 'raw_user_meta_data: %', NEW.raw_user_meta_data;

  -- Validate required data
  IF NEW.id IS NULL THEN
    RAISE EXCEPTION 'user_id cannot be null';
  END IF;

  IF NEW.email IS NULL THEN
    RAISE EXCEPTION 'email cannot be null';
  END IF;

  -- Log profile creation attempt
  RAISE NOTICE 'Attempting to create/update profile with first_name: %, last_name: %',
    (NEW.raw_user_meta_data->>'first_name'),
    (NEW.raw_user_meta_data->>'last_name');

  -- Insert or update profile with logging
  BEGIN
    INSERT INTO public.profiles (
      id,
      email,
      first_name,
      last_name,
      city,
      country,
      user_type,
      industry,
      domain
    )
    VALUES (
      NEW.id,
      NEW.email,
      COALESCE((NEW.raw_user_meta_data->>'first_name')::text, 'New'),
      COALESCE((NEW.raw_user_meta_data->>'last_name')::text, 'User'),
      'Unknown City',
      'Unknown Country',
      'explorer',
      'Technology',
      'Software Development'
    )
    ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email;

    RAISE NOTICE 'Profile created/updated successfully for user_id: %', NEW.id;
  EXCEPTION WHEN OTHERS THEN
    -- Log any errors that occur during insert/update
    RAISE NOTICE 'Error creating/updating profile: %, SQLSTATE: %', SQLERRM, SQLSTATE;
    RAISE;
  END;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Recreate the trigger
DROP TRIGGER IF EXISTS sync_user_email ON auth.users;
CREATE TRIGGER sync_user_email
  AFTER INSERT OR UPDATE OF email
  ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION sync_user_email();