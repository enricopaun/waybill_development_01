/*
  # Fix Staff Profile Access Policy

  1. Changes
    - Drop the incorrect "Staff can view all profiles" policy that checks JWT
    - Create new policy that checks the profiles table directly for staff role
    - This allows staff to view all profiles by checking their role in the database

  2. Security
    - Users can still only view their own profile
    - Staff members can view all profiles once authenticated
    - Policy checks the actual role from profiles table, not JWT metadata
*/

-- Drop the old incorrect policy
DROP POLICY IF EXISTS "Staff can view all profiles" ON profiles;

-- Create new policy that checks profiles table for staff role
CREATE POLICY "Staff can view all profiles"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = id 
    OR 
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role IN ('staff', 'admin')
    )
  );
