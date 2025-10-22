/*
  # Create Storage Bucket for Application Documents

  1. Storage Setup
    - Create `application-documents` bucket for storing user-uploaded documents
    - Configure bucket to be private (not public)
    - Set file size limits and allowed MIME types
  
  2. Security
    - Enable RLS policies for the bucket
    - Users can upload documents only for their own applications
    - Users can view/download only their own documents
    - Users can delete only their own documents
    - File path structure: {user_id}/{application_id}/{document_type}/{filename}
  
  3. Policies
    - INSERT: Users can upload files to their own folders
    - SELECT: Users can view their own files
    - DELETE: Users can delete their own files
*/

-- Create the storage bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'application-documents',
  'application-documents',
  false,
  10485760,
  ARRAY['application/pdf', 'image/jpeg', 'image/jpg', 'image/png']
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = 10485760,
  allowed_mime_types = ARRAY['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];

-- Create policies for the storage bucket
-- Note: Storage policies use a different approach and are created in the dashboard or via API
-- For now, we'll document the required policies that need to be set up

-- The following policies should be created via Supabase Dashboard under Storage > Policies:

-- Policy 1: "Users can upload documents for own applications"
-- Operation: INSERT
-- Policy definition:
-- bucket_id = 'application-documents' AND (storage.foldername(name))[1] = auth.uid()::text

-- Policy 2: "Users can view own documents"
-- Operation: SELECT
-- Policy definition:
-- bucket_id = 'application-documents' AND (storage.foldername(name))[1] = auth.uid()::text

-- Policy 3: "Users can update own documents"
-- Operation: UPDATE
-- Policy definition:
-- bucket_id = 'application-documents' AND (storage.foldername(name))[1] = auth.uid()::text

-- Policy 4: "Users can delete own documents"
-- Operation: DELETE
-- Policy definition:
-- bucket_id = 'application-documents' AND (storage.foldername(name))[1] = auth.uid()::text
