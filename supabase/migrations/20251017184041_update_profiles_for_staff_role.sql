/*
  # Update Profiles for Staff Role

  1. Changes
    - Update role CHECK constraint to include 'staff' instead of 'admin' and 'accountant'
    - Add RLS policy for staff to view all profiles
    - Add RLS policy for staff to view all applications

  2. Security
    - Staff can view all user profiles
    - Staff can view all business applications
    - Users can only view their own data
*/

-- Drop old CHECK constraint and add new one with 'staff'
ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE profiles ADD CONSTRAINT profiles_role_check CHECK (role IN ('user', 'staff'));

-- Add policy for staff to view all profiles
CREATE POLICY "Staff can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'staff'
    )
  );

-- Add policy for staff to view all applications
CREATE POLICY "Staff can view all applications"
  ON business_applications FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'staff'
    )
  );

-- Add policy for staff to update application status
CREATE POLICY "Staff can update applications"
  ON business_applications FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'staff'
    )
  );
