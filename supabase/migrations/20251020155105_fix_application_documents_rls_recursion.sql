/*
  # Fix Application Documents RLS Recursion

  1. Problem
    - Infinite recursion in RLS policies when querying application_documents
    - The policies reference business_applications which causes circular dependencies

  2. Solution
    - Drop existing problematic policies
    - Create new simpler policies that avoid recursion
    - Use SECURITY DEFINER function to check ownership without triggering RLS

  3. Security
    - Maintain same security level
    - Users can only access their own documents
    - Staff can access all documents
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view own application documents" ON application_documents;
DROP POLICY IF EXISTS "Users can insert own application documents" ON application_documents;
DROP POLICY IF EXISTS "Users can update own application documents" ON application_documents;
DROP POLICY IF EXISTS "Users can delete own application documents" ON application_documents;

-- Create helper function to check document ownership without RLS recursion
CREATE OR REPLACE FUNCTION check_document_owner(app_id uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM business_applications
    WHERE business_applications.id = app_id
    AND business_applications.user_id = auth.uid()
  );
$$;

-- Create new policies using the helper function
CREATE POLICY "Users can view own documents"
  ON application_documents
  FOR SELECT
  TO authenticated
  USING (
    check_document_owner(application_id)
    OR
    EXISTS (
      SELECT 1
      FROM document_shares
      WHERE document_shares.document_id = application_documents.id
      AND document_shares.shared_with_user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own documents"
  ON application_documents
  FOR INSERT
  TO authenticated
  WITH CHECK (check_document_owner(application_id));

CREATE POLICY "Users can update own documents"
  ON application_documents
  FOR UPDATE
  TO authenticated
  USING (check_document_owner(application_id))
  WITH CHECK (check_document_owner(application_id));

CREATE POLICY "Users can delete own documents"
  ON application_documents
  FOR DELETE
  TO authenticated
  USING (check_document_owner(application_id));

-- Create staff policies for document access
CREATE POLICY "Staff can view all documents"
  ON application_documents
  FOR SELECT
  TO authenticated
  USING (is_staff_or_admin());

CREATE POLICY "Staff can update all documents"
  ON application_documents
  FOR UPDATE
  TO authenticated
  USING (is_staff_or_admin())
  WITH CHECK (is_staff_or_admin());
