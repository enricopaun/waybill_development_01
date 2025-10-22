/*
  # Fix Application Documents Infinite Recursion - Final Solution

  1. Problem
    - "infinite recursion detected in policy for relation application_documents"
    - Policies reference business_applications causing circular RLS dependencies
    - Current policies trigger RLS checks that reference back to themselves

  2. Solution
    - Drop ALL existing problematic policies on application_documents
    - Create SECURITY DEFINER helper function check_document_owner() to break recursion
    - Use existing is_staff_or_admin() function (already exists in database)
    - Create new simplified policies that avoid circular RLS checks

  3. Security
    - Users can only access their own documents (verified via helper function)
    - Staff can access all documents
    - Document sharing works through document_shares table
    - All policies properly verify authentication and ownership

  4. Implementation
    - Drop 10+ old policies on application_documents
    - Create check_document_owner() SECURITY DEFINER function
    - Create 4 new non-recursive policies for users
    - RLS enforcement maintained
*/

-- Drop ALL existing policies on application_documents to start clean
DROP POLICY IF EXISTS "Users can view own application documents" ON application_documents;
DROP POLICY IF EXISTS "Users can insert own application documents" ON application_documents;
DROP POLICY IF EXISTS "Users can update own application documents" ON application_documents;
DROP POLICY IF EXISTS "Users can delete own application documents" ON application_documents;
DROP POLICY IF EXISTS "Users can view own documents" ON application_documents;
DROP POLICY IF EXISTS "Users can insert own documents" ON application_documents;
DROP POLICY IF EXISTS "Users can update own documents" ON application_documents;
DROP POLICY IF EXISTS "Users can delete own documents" ON application_documents;
DROP POLICY IF EXISTS "Staff can view all documents" ON application_documents;
DROP POLICY IF EXISTS "Staff can update all documents" ON application_documents;

-- Drop and recreate check_document_owner function
DROP FUNCTION IF EXISTS check_document_owner(uuid);

-- Create helper function to check document ownership WITHOUT triggering RLS recursion
-- SECURITY DEFINER means it runs with creator privileges, bypassing RLS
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

-- Policy 1: Users can SELECT (read) own documents
-- Includes: own documents, shared documents, and all documents if staff
CREATE POLICY "Users can view own documents"
  ON application_documents
  FOR SELECT
  TO authenticated
  USING (
    check_document_owner(application_id)
    OR
    is_staff_or_admin()
    OR
    EXISTS (
      SELECT 1
      FROM document_shares
      WHERE document_shares.document_id = application_documents.id
      AND document_shares.shared_with_user_id = auth.uid()
    )
  );

-- Policy 2: Users can INSERT (create) own documents
-- Only allows inserting documents for applications they own
CREATE POLICY "Users can insert own documents"
  ON application_documents
  FOR INSERT
  TO authenticated
  WITH CHECK (
    check_document_owner(application_id)
  );

-- Policy 3: Users can UPDATE (modify) own documents
-- Users can update their own, staff can update all
CREATE POLICY "Users can update own documents"
  ON application_documents
  FOR UPDATE
  TO authenticated
  USING (
    check_document_owner(application_id)
    OR
    is_staff_or_admin()
  )
  WITH CHECK (
    check_document_owner(application_id)
    OR
    is_staff_or_admin()
  );

-- Policy 4: Users can DELETE own documents
-- Users can delete their own, staff can delete all
CREATE POLICY "Users can delete own documents"
  ON application_documents
  FOR DELETE
  TO authenticated
  USING (
    check_document_owner(application_id)
    OR
    is_staff_or_admin()
  );

-- Ensure RLS is enabled on application_documents table
ALTER TABLE application_documents ENABLE ROW LEVEL SECURITY;

-- Grant execute permission on helper function to authenticated users
GRANT EXECUTE ON FUNCTION check_document_owner(uuid) TO authenticated;

-- Add helpful comment to function
COMMENT ON FUNCTION check_document_owner(uuid) IS 'Helper function to check document ownership without triggering RLS recursion. Uses SECURITY DEFINER to bypass RLS when checking business_applications ownership.';
