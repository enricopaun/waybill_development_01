/*
  # Add storage buckets and policies for document management

  1. Changes
    - Create storage buckets for documents and contracts
    - Add RLS policies for document access
    - Update bucket permissions
    
  2. Security
    - Enable RLS on storage.objects
    - Add policies for document access control
    - Ensure proper bucket permissions
*/

-- Create storage buckets if they don't exist
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM storage.buckets WHERE id = 'contract-templates'
  ) THEN
    INSERT INTO storage.buckets (id, name, public)
    VALUES ('contract-templates', 'contract-templates', false);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM storage.buckets WHERE id = 'contracts'
  ) THEN
    INSERT INTO storage.buckets (id, name, public)
    VALUES ('contracts', 'contracts', true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM storage.buckets WHERE id = 'incubator-documents'
  ) THEN
    INSERT INTO storage.buckets (id, name, public)
    VALUES ('incubator-documents', 'incubator-documents', true);
  END IF;
END $$;

-- Enable RLS on storage.objects
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Drop existing policies
DROP POLICY IF EXISTS "Incubator admins can manage their templates" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can read templates" ON storage.objects;
DROP POLICY IF EXISTS "Users can read their contracts" ON storage.objects;
DROP POLICY IF EXISTS "Users can manage their documents" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can read documents with signed URLs" ON storage.objects;

-- Create policies for contract-templates bucket
CREATE POLICY "Incubator admins can manage their templates"
  ON storage.objects FOR ALL TO authenticated
  USING (
    bucket_id = 'contract-templates' AND
    EXISTS (
      SELECT 1 FROM public.incubators
      WHERE incubators.id = (storage.foldername(name))[1]::uuid
      AND incubators.admin_id = auth.uid()
    )
  );

CREATE POLICY "Anyone can read templates"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'contract-templates');

-- Create policy for contracts bucket
CREATE POLICY "Users can read their contracts"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'contracts' AND
    EXISTS (
      SELECT 1 FROM public.bookings
      WHERE bookings.id = (regexp_match(name, '^([^/]+)\.pdf$'))[1]::uuid
      AND (
        bookings.user_id = auth.uid() OR
        EXISTS (
          SELECT 1 FROM public.workspaces w
          JOIN public.incubators i ON w.incubator_id = i.id
          WHERE w.id = bookings.workspace_id
          AND i.admin_id = auth.uid()
        )
      )
    )
  );

-- Create policies for incubator-documents bucket
CREATE POLICY "Users can manage their documents"
  ON storage.objects FOR ALL TO authenticated
  USING (
    bucket_id = 'incubator-documents' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Anyone can read documents with signed URLs"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'incubator-documents');