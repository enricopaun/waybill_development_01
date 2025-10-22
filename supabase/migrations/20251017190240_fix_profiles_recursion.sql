/*
  # Fix infinite recursion in profiles RLS

  1. Changes
    - Drop all existing SELECT policies on profiles
    - Create single simple policy: users can view their own profile
    - Staff access will be handled at application level, not RLS level
*/

DROP POLICY IF EXISTS "Staff can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;

CREATE POLICY "Users can view own profile"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);
