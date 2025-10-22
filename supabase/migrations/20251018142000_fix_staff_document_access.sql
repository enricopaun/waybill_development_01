/*
  # Fix Staff Document Access Policies

  1. Changes
    - Add explicit policies for staff and admin to view all documents
    - Add policies for staff to view all business applications
    - Modify application_documents RLS to allow staff access
    - Ensure staff can view documents across all users

  2. Security
    - Staff and admin roles can view all documents
    - Staff and admin roles can view all business applications
    - Regular users maintain their existing restricted access
    - Document owners retain full control over their documents

  3. Important Notes
    - These policies check the user's role from the profiles table
    - Staff access is read-only for most operations
    - Audit trails are maintained through document_views table
*/

-- Drop existing restrictive policies if they exist
DROP POLICY IF EXISTS "Staff can view all documents" ON application_documents;
DROP POLICY IF EXISTS "Admin can view all documents" ON application_documents;

-- Create policy for staff to view all documents
CREATE POLICY "Staff can view all documents"
  ON application_documents FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('staff', 'admin')
    )
  );

-- Update the document_shares policy to allow staff to see shared documents
DROP POLICY IF EXISTS "Staff can view shared documents" ON application_documents;

CREATE POLICY "Staff can view shared documents"
  ON application_documents FOR SELECT
  TO authenticated
  USING (
    is_shared = true
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('staff', 'admin')
    )
  );

-- Ensure staff can view all business applications (needed for joins)
DROP POLICY IF EXISTS "Staff can view all business applications" ON business_applications;

CREATE POLICY "Staff can view all business applications"
  ON business_applications FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('staff', 'admin')
    )
  );

-- Add policy for staff to view all profiles (for client information)
DROP POLICY IF EXISTS "Staff can view all profiles" ON profiles;

CREATE POLICY "Staff can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid()
      AND p.role IN ('staff', 'admin')
    )
  );

-- Create index for better performance on role-based queries
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role) WHERE role IN ('staff', 'admin');

-- Create index for shared documents
CREATE INDEX IF NOT EXISTS idx_application_documents_shared ON application_documents(is_shared) WHERE is_shared = true;

-- Add comment explaining the security model
COMMENT ON POLICY "Staff can view all documents" ON application_documents IS
  'Allows staff and admin users to view all documents for client support purposes';

COMMENT ON POLICY "Staff can view all business applications" ON business_applications IS
  'Allows staff and admin users to view all business applications for support and management';
