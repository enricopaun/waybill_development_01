/*
  # Document Sharing and Management System
  
  1. New Tables
    - `document_shares`
      - `id` (uuid, primary key)
      - `document_id` (uuid, FK to application_documents)
      - `shared_with_user_id` (uuid, FK to auth.users) - staff member who can access
      - `shared_by_user_id` (uuid, FK to auth.users) - owner who shared
      - `permission_level` (text: 'view_only', 'download', 'edit')
      - `created_at` (timestamptz)
      - `expires_at` (timestamptz, nullable)
    
    - `document_views`
      - `id` (uuid, primary key)
      - `document_id` (uuid, FK to application_documents)
      - `viewed_by_user_id` (uuid, FK to auth.users)
      - `viewed_at` (timestamptz)
      - Tracks when staff views client documents
    
    - `document_comments`
      - `id` (uuid, primary key)
      - `document_id` (uuid, FK to application_documents)
      - `user_id` (uuid, FK to auth.users)
      - `comment_text` (text)
      - `is_internal` (boolean) - true for staff-only comments
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
  
  2. Table Modifications
    - Add columns to `application_documents`:
      - `is_shared` (boolean) - whether document is shared with staff
      - `shared_at` (timestamptz) - when it was shared
      - `category` (text) - for general documents not tied to applications
      - `file_size` (bigint) - file size in bytes
      - `mime_type` (text) - MIME type of the file
  
  3. Security
    - Enable RLS on all new tables
    - Users can view their own documents and sharing settings
    - Staff/Admin can view documents shared with them
    - Staff can add views and comments to documents they can access
    - Only document owners can manage sharing settings
  
  4. Indexes
    - Create indexes for performance on foreign keys and commonly queried columns
*/

-- Add new columns to application_documents table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'application_documents' AND column_name = 'is_shared'
  ) THEN
    ALTER TABLE application_documents ADD COLUMN is_shared boolean DEFAULT false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'application_documents' AND column_name = 'shared_at'
  ) THEN
    ALTER TABLE application_documents ADD COLUMN shared_at timestamptz;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'application_documents' AND column_name = 'category'
  ) THEN
    ALTER TABLE application_documents ADD COLUMN category text DEFAULT 'application_related';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'application_documents' AND column_name = 'file_size'
  ) THEN
    ALTER TABLE application_documents ADD COLUMN file_size bigint;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'application_documents' AND column_name = 'mime_type'
  ) THEN
    ALTER TABLE application_documents ADD COLUMN mime_type text;
  END IF;
END $$;

-- Create document_shares table
CREATE TABLE IF NOT EXISTS document_shares (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL REFERENCES application_documents(id) ON DELETE CASCADE,
  shared_with_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  shared_by_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  permission_level text NOT NULL DEFAULT 'view_only' CHECK (permission_level IN ('view_only', 'download', 'edit')),
  created_at timestamptz DEFAULT now(),
  expires_at timestamptz,
  UNIQUE(document_id, shared_with_user_id)
);

ALTER TABLE document_shares ENABLE ROW LEVEL SECURITY;

-- Document owners can manage shares
CREATE POLICY "Document owners can manage shares"
  ON document_shares FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM application_documents ad
      JOIN business_applications ba ON ad.application_id = ba.id
      WHERE ad.id = document_shares.document_id
      AND ba.user_id = auth.uid()
    )
  );

-- Staff can view shares they're part of
CREATE POLICY "Staff can view own shares"
  ON document_shares FOR SELECT
  TO authenticated
  USING (shared_with_user_id = auth.uid());

-- Create document_views table
CREATE TABLE IF NOT EXISTS document_views (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL REFERENCES application_documents(id) ON DELETE CASCADE,
  viewed_by_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  viewed_at timestamptz DEFAULT now()
);

ALTER TABLE document_views ENABLE ROW LEVEL SECURITY;

-- Document owners can view who accessed their documents
CREATE POLICY "Document owners can view access logs"
  ON document_views FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM application_documents ad
      JOIN business_applications ba ON ad.application_id = ba.id
      WHERE ad.id = document_views.document_id
      AND ba.user_id = auth.uid()
    )
  );

-- Staff can log their own views
CREATE POLICY "Staff can insert own views"
  ON document_views FOR INSERT
  TO authenticated
  WITH CHECK (viewed_by_user_id = auth.uid());

-- Staff can view their own viewing history
CREATE POLICY "Users can view own viewing history"
  ON document_views FOR SELECT
  TO authenticated
  USING (viewed_by_user_id = auth.uid());

-- Create document_comments table
CREATE TABLE IF NOT EXISTS document_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL REFERENCES application_documents(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  comment_text text NOT NULL,
  is_internal boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE document_comments ENABLE ROW LEVEL SECURITY;

-- Document owners can view all comments (internal and public)
CREATE POLICY "Document owners can view comments"
  ON document_comments FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM application_documents ad
      JOIN business_applications ba ON ad.application_id = ba.id
      WHERE ad.id = document_comments.document_id
      AND ba.user_id = auth.uid()
    )
  );

-- Staff can view comments on documents they can access
CREATE POLICY "Staff can view accessible document comments"
  ON document_comments FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM document_shares ds
      WHERE ds.document_id = document_comments.document_id
      AND ds.shared_with_user_id = auth.uid()
    )
    OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'staff')
    )
  );

-- Users can insert comments on documents they can access
CREATE POLICY "Users can insert comments on accessible documents"
  ON document_comments FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM application_documents ad
      JOIN business_applications ba ON ad.application_id = ba.id
      WHERE ad.id = document_comments.document_id
      AND ba.user_id = auth.uid()
    )
    OR
    EXISTS (
      SELECT 1 FROM document_shares ds
      WHERE ds.document_id = document_comments.document_id
      AND ds.shared_with_user_id = auth.uid()
    )
  );

-- Users can update their own comments
CREATE POLICY "Users can update own comments"
  ON document_comments FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Users can delete their own comments
CREATE POLICY "Users can delete own comments"
  ON document_comments FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Update existing RLS policy on application_documents to allow staff access to shared documents
DROP POLICY IF EXISTS "Users can manage documents for own applications" ON application_documents;

CREATE POLICY "Users can view own application documents"
  ON application_documents FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM business_applications
      WHERE business_applications.id = application_documents.application_id
      AND business_applications.user_id = auth.uid()
    )
    OR
    EXISTS (
      SELECT 1 FROM document_shares
      WHERE document_shares.document_id = application_documents.id
      AND document_shares.shared_with_user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own application documents"
  ON application_documents FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM business_applications
      WHERE business_applications.id = application_documents.application_id
      AND business_applications.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update own application documents"
  ON application_documents FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM business_applications
      WHERE business_applications.id = application_documents.application_id
      AND business_applications.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM business_applications
      WHERE business_applications.id = application_documents.application_id
      AND business_applications.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own application documents"
  ON application_documents FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM business_applications
      WHERE business_applications.id = application_documents.application_id
      AND business_applications.user_id = auth.uid()
    )
  );

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_document_shares_document_id ON document_shares(document_id);
CREATE INDEX IF NOT EXISTS idx_document_shares_shared_with_user_id ON document_shares(shared_with_user_id);
CREATE INDEX IF NOT EXISTS idx_document_views_document_id ON document_views(document_id);
CREATE INDEX IF NOT EXISTS idx_document_views_viewed_by_user_id ON document_views(viewed_by_user_id);
CREATE INDEX IF NOT EXISTS idx_document_comments_document_id ON document_comments(document_id);
CREATE INDEX IF NOT EXISTS idx_application_documents_is_shared ON application_documents(is_shared);
CREATE INDEX IF NOT EXISTS idx_application_documents_category ON application_documents(category);

-- Create function to auto-share documents when uploaded to active applications
CREATE OR REPLACE FUNCTION auto_share_document_with_staff()
RETURNS TRIGGER AS $$
BEGIN
  -- Auto-share documents from applications that are in_progress or submitted
  IF EXISTS (
    SELECT 1 FROM business_applications
    WHERE business_applications.id = NEW.application_id
    AND business_applications.status IN ('in_progress', 'submitted')
  ) THEN
    NEW.is_shared := true;
    NEW.shared_at := now();
    
    -- Share with all admin users
    INSERT INTO document_shares (document_id, shared_with_user_id, shared_by_user_id, permission_level)
    SELECT NEW.id, profiles.id, NEW.application_id, 'download'
    FROM profiles
    WHERE profiles.role IN ('admin', 'staff')
    ON CONFLICT (document_id, shared_with_user_id) DO NOTHING;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for auto-sharing
DROP TRIGGER IF EXISTS trigger_auto_share_document ON application_documents;
CREATE TRIGGER trigger_auto_share_document
  BEFORE INSERT ON application_documents
  FOR EACH ROW
  EXECUTE FUNCTION auto_share_document_with_staff();
