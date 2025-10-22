/*
  # Create Storage RLS Policies for Application Documents

  1. Overview
    - Implements Row Level Security policies for the `application-documents` storage bucket
    - Allows authenticated users to upload, view, update, and delete their own documents
    - Enforces security by checking that the first folder in the path matches auth.uid()

  2. Security Policies
    - INSERT: Users can upload files to folders that start with their user ID
    - SELECT: Users can view/download files from folders that start with their user ID
    - UPDATE: Users can modify files in folders that start with their user ID
    - DELETE: Users can delete files from folders that start with their user ID

  3. Path Structure
    - Expected path format: {user_id}/{application_id}/{document_type}/{filename}
    - Policy validates that (storage.foldername(name))[1] matches auth.uid()::text

  4. Important Notes
    - These policies apply to the storage.objects table
    - All policies are restricted to authenticated users only
    - Policies prevent users from accessing other users' documents
*/

-- Policy 1: Allow authenticated users to upload documents to their own folders
CREATE POLICY "Users can upload documents to own folder"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'application-documents' 
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Policy 2: Allow authenticated users to view their own documents
CREATE POLICY "Users can view own documents"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'application-documents' 
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Policy 3: Allow authenticated users to update their own documents
CREATE POLICY "Users can update own documents"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'application-documents' 
    AND (storage.foldername(name))[1] = auth.uid()::text
  )
  WITH CHECK (
    bucket_id = 'application-documents' 
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Policy 4: Allow authenticated users to delete their own documents
CREATE POLICY "Users can delete own documents"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'application-documents' 
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
