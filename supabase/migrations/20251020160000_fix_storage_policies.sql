/*
  # Fix Storage Policies for Document Upload and Preview
  
  1. Verifică și recreează bucket-ul dacă este necesar
  2. Recreează policies pentru storage
  3. Adaugă policies pentru staff/admin să acceseze documentele
*/

-- Ensure the bucket exists with correct settings
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'application-documents',
  'application-documents',
  false,
  10485760, -- 10MB
  ARRAY['application/pdf', 'image/jpeg', 'image/jpg', 'image/png']
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 10485760,
  allowed_mime_types = ARRAY['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];

-- Drop existing policies to recreate them
DROP POLICY IF EXISTS "Users can upload documents to own folder" ON storage.objects;
DROP POLICY IF EXISTS "Users can view own documents" ON storage.objects;
DROP POLICY IF EXISTS "Users can update own documents" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own documents" ON storage.objects;
DROP POLICY IF EXISTS "Staff can view all documents" ON storage.objects;
DROP POLICY IF EXISTS "Admin can manage all documents" ON storage.objects;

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

-- Policy 5: Allow staff and admin to view all documents
CREATE POLICY "Staff can view all documents"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'application-documents'
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'staff')
    )
  );

-- Policy 6: Allow admin to manage all documents
CREATE POLICY "Admin can manage all documents"
  ON storage.objects FOR ALL
  TO authenticated
  USING (
    bucket_id = 'application-documents'
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  )
  WITH CHECK (
    bucket_id = 'application-documents'
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );