/*
  # Fix Infinite Recursion in Profiles RLS Policies

  1. Changes
    - Drop the recursive "Staff can view all profiles" policy
    - Create a new policy that uses auth.jwt() to check role without recursion
    - Drop and recreate the staff policies for business_applications

  2. Security
    - Staff can view all profiles using jwt metadata check (no recursion)
    - Staff can view and update all business applications
    - Users can still only access their own data
*/

-- Drop problematic policies that cause infinite recursion
DROP POLICY IF EXISTS "Staff can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Staff can view all applications" ON business_applications;
DROP POLICY IF EXISTS "Staff can update applications" ON business_applications;

-- Create corrected policy for staff to view all profiles
-- Using auth.jwt() to check role without causing recursion
CREATE POLICY "Staff can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    (auth.jwt()->>'role')::text = 'staff'
    OR auth.uid() = id
  );

-- Create corrected policy for staff to view all applications
CREATE POLICY "Staff can view all applications"
  ON business_applications FOR SELECT
  TO authenticated
  USING (
    (auth.jwt()->>'role')::text = 'staff'
    OR auth.uid() = user_id
  );

-- Create corrected policy for staff to update applications
CREATE POLICY "Staff can update applications"
  ON business_applications FOR UPDATE
  TO authenticated
  USING (
    (auth.jwt()->>'role')::text = 'staff'
    OR auth.uid() = user_id
  )
  WITH CHECK (
    (auth.jwt()->>'role')::text = 'staff'
    OR auth.uid() = user_id
  );
