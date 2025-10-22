/*
  # Fix Infinite Recursion - Complete Solution v3

  1. Problem
    - "infinite recursion detected in policy for relation application_documents"
    - Helper functions trigger RLS on tables they query
    - Creating circular dependency chain

  2. Solution
    - Drop ALL policies manually before recreating functions
    - Recreate functions with SECURITY DEFINER + plpgsql (bypasses RLS)
    - Recreate all policies in correct order

  3. Order of Operations
    - Drop all policies on all affected tables
    - Drop and recreate helper functions
    - Recreate all policies

  4. Tables Affected
    - application_documents (main problem area)
    - business_applications (queried by check_document_owner)
    - businesses (uses is_staff_or_admin)
    - profiles (queried by is_staff_or_admin)
*/

-- =====================================================
-- STEP 1: Drop ALL policies on affected tables
-- =====================================================

-- Drop application_documents policies
DROP POLICY IF EXISTS "Users can view own documents" ON application_documents;
DROP POLICY IF EXISTS "Users can insert own documents" ON application_documents;
DROP POLICY IF EXISTS "Users can update own documents" ON application_documents;
DROP POLICY IF EXISTS "Users can delete own documents" ON application_documents;

-- Drop business_applications policies
DROP POLICY IF EXISTS "Users can view own applications" ON business_applications;
DROP POLICY IF EXISTS "Staff can view all applications" ON business_applications;
DROP POLICY IF EXISTS "Users can insert own applications" ON business_applications;
DROP POLICY IF EXISTS "Users can update own applications" ON business_applications;
DROP POLICY IF EXISTS "Staff can update all applications" ON business_applications;
DROP POLICY IF EXISTS "Users can delete own applications" ON business_applications;

-- Drop businesses policies
DROP POLICY IF EXISTS "Staff can view all businesses" ON businesses;
DROP POLICY IF EXISTS "Staff can update all businesses" ON businesses;

-- =====================================================
-- STEP 2: Recreate helper functions with RLS bypass
-- =====================================================

-- Drop functions (now safe since policies are gone)
DROP FUNCTION IF EXISTS check_document_owner(uuid);
DROP FUNCTION IF EXISTS is_staff_or_admin();

-- Create check_document_owner with complete RLS bypass
CREATE OR REPLACE FUNCTION check_document_owner(app_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result boolean;
BEGIN
  -- This query runs with superuser-like privileges
  -- NO RLS policies are checked on business_applications
  SELECT EXISTS (
    SELECT 1
    FROM business_applications
    WHERE id = app_id
    AND user_id = auth.uid()
  ) INTO result;
  
  RETURN COALESCE(result, false);
END;
$$;

-- Create is_staff_or_admin with complete RLS bypass
CREATE OR REPLACE FUNCTION is_staff_or_admin()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result boolean;
BEGIN
  -- This query runs with superuser-like privileges
  -- NO RLS policies are checked on profiles
  SELECT EXISTS (
    SELECT 1
    FROM profiles
    WHERE id = auth.uid()
    AND role IN ('staff', 'admin')
  ) INTO result;
  
  RETURN COALESCE(result, false);
END;
$$;

-- =====================================================
-- STEP 3: Recreate application_documents policies
-- =====================================================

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

CREATE POLICY "Users can insert own documents"
  ON application_documents
  FOR INSERT
  TO authenticated
  WITH CHECK (check_document_owner(application_id));

CREATE POLICY "Users can update own documents"
  ON application_documents
  FOR UPDATE
  TO authenticated
  USING (check_document_owner(application_id) OR is_staff_or_admin())
  WITH CHECK (check_document_owner(application_id) OR is_staff_or_admin());

CREATE POLICY "Users can delete own documents"
  ON application_documents
  FOR DELETE
  TO authenticated
  USING (check_document_owner(application_id) OR is_staff_or_admin());

-- =====================================================
-- STEP 4: Recreate business_applications policies
-- =====================================================

CREATE POLICY "Users can view own applications"
  ON business_applications
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Staff can view all applications"
  ON business_applications
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR is_staff_or_admin());

CREATE POLICY "Users can insert own applications"
  ON business_applications
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own applications"
  ON business_applications
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Staff can update all applications"
  ON business_applications
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id OR is_staff_or_admin());

CREATE POLICY "Users can delete own applications"
  ON business_applications
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- =====================================================
-- STEP 5: Recreate businesses policies
-- =====================================================

CREATE POLICY "Staff can view all businesses"
  ON businesses
  FOR SELECT
  TO authenticated
  USING (is_staff_or_admin());

CREATE POLICY "Staff can update all businesses"
  ON businesses
  FOR UPDATE
  TO authenticated
  USING (is_staff_or_admin())
  WITH CHECK (is_staff_or_admin());

-- =====================================================
-- STEP 6: Final configurations
-- =====================================================

-- Ensure RLS is enabled
ALTER TABLE application_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE business_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE businesses ENABLE ROW LEVEL SECURITY;

-- Grant permissions
GRANT EXECUTE ON FUNCTION check_document_owner(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION is_staff_or_admin() TO authenticated;

-- Add comments
COMMENT ON FUNCTION check_document_owner(uuid) IS 'Checks application ownership without RLS recursion. SECURITY DEFINER bypasses all RLS policies.';
COMMENT ON FUNCTION is_staff_or_admin() IS 'Checks staff/admin role without RLS recursion. SECURITY DEFINER bypasses all RLS policies.';
