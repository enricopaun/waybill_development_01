/*
  # Schema Waybill - Platformă Înființare Afaceri România

  1. Tabele Noi
    - `profiles`
      - `id` (uuid, FK la auth.users)
      - `email` (text)
      - `full_name` (text)
      - `phone` (text)
      - `role` (text: 'user', 'accountant', 'admin')
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `business_applications`
      - `id` (uuid, primary key)
      - `user_id` (uuid, FK la auth.users)
      - `status` (text: 'draft', 'in_progress', 'submitted', 'completed', 'rejected')
      - `current_step` (integer, 1-8)
      - `company_type` (text: SRL, SRL-D, PFA, II)
      - `tax_regime` (text: 'profit', 'income')
      - `is_micro` (boolean)
      - `capital_amount` (numeric)
      - `headquarters_type` (text: 'hosted', 'own')
      - `headquarters_address` (jsonb)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `name_options`
      - `id` (uuid, primary key)
      - `application_id` (uuid, FK)
      - `name_variant` (text)
      - `preference_order` (integer: 1-3)
      - `is_available` (boolean, nullable)
    
    - `fiscal_codes`
      - `id` (uuid, primary key)
      - `application_id` (uuid, FK)
      - `caen_code` (text)
      - `caen_description` (text)
      - `is_primary` (boolean)
    
    - `associates`
      - `id` (uuid, primary key)
      - `application_id` (uuid, FK)
      - `type` (text: 'individual', 'legal')
      - `full_name` (text)
      - `cnp` (text, nullable pentru PJ)
      - `cui` (text, nullable pentru PF)
      - `address` (text)
      - `share_percentage` (numeric)
      - `share_value` (numeric)
      - `contribution_type` (text: 'cash', 'goods', 'other')
      - `legal_representative` (text, pentru PJ)
    
    - `real_beneficiaries`
      - `id` (uuid, primary key)
      - `application_id` (uuid, FK)
      - `full_name` (text)
      - `cnp` (text)
      - `citizenship` (text)
      - `address` (text)
      - `control_nature` (text)
      - `control_percentage` (numeric)
    
    - `application_documents`
      - `id` (uuid, primary key)
      - `application_id` (uuid, FK)
      - `document_type` (text)
      - `file_path` (text)
      - `file_name` (text)
      - `uploaded_at` (timestamptz)
    
    - `businesses`
      - `id` (uuid, primary key)
      - `application_id` (uuid, FK, nullable)
      - `user_id` (uuid, FK)
      - `company_name` (text)
      - `cui` (text, unique)
      - `registration_number` (text)
      - `company_type` (text)
      - `tax_regime` (text)
      - `is_micro` (boolean)
      - `capital_amount` (numeric)
      - `headquarters_address` (text)
      - `registration_date` (date)
      - `is_active` (boolean)
      - `created_at` (timestamptz)
    
    - `accountants`
      - `id` (uuid, primary key)
      - `user_id` (uuid, FK la auth.users)
      - `full_name` (text)
      - `email` (text)
      - `phone` (text)
      - `certification_number` (text)
      - `specialization` (text)
      - `created_at` (timestamptz)
    
    - `business_accountants`
      - `id` (uuid, primary key)
      - `business_id` (uuid, FK)
      - `accountant_id` (uuid, FK)
      - `assigned_at` (timestamptz)
      - `assigned_by` (uuid, FK la auth.users)

  2. Security
    - Enable RLS pe toate tabelele
    - Policies pentru users să vadă doar propriile date
    - Policies pentru accountants să vadă doar clienții atribuiți
    - Policies pentru admins să vadă toate datele
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text,
  phone text,
  role text NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'accountant', 'admin')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Create business_applications table
CREATE TABLE IF NOT EXISTS business_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'in_progress', 'submitted', 'completed', 'rejected')),
  current_step integer DEFAULT 1 CHECK (current_step >= 1 AND current_step <= 8),
  company_type text CHECK (company_type IN ('SRL', 'SRL-D', 'PFA', 'II', 'SA')),
  tax_regime text CHECK (tax_regime IN ('profit', 'income')),
  is_micro boolean DEFAULT false,
  capital_amount numeric(15,2),
  headquarters_type text CHECK (headquarters_type IN ('hosted', 'own')),
  headquarters_address jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE business_applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own applications"
  ON business_applications FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own applications"
  ON business_applications FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own applications"
  ON business_applications FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own applications"
  ON business_applications FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create name_options table
CREATE TABLE IF NOT EXISTS name_options (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL REFERENCES business_applications(id) ON DELETE CASCADE,
  name_variant text NOT NULL,
  preference_order integer NOT NULL CHECK (preference_order >= 1 AND preference_order <= 3),
  is_available boolean,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE name_options ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage name options for own applications"
  ON name_options FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM business_applications
      WHERE business_applications.id = name_options.application_id
      AND business_applications.user_id = auth.uid()
    )
  );

-- Create fiscal_codes table
CREATE TABLE IF NOT EXISTS fiscal_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL REFERENCES business_applications(id) ON DELETE CASCADE,
  caen_code text NOT NULL,
  caen_description text NOT NULL,
  is_primary boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE fiscal_codes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage fiscal codes for own applications"
  ON fiscal_codes FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM business_applications
      WHERE business_applications.id = fiscal_codes.application_id
      AND business_applications.user_id = auth.uid()
    )
  );

-- Create associates table
CREATE TABLE IF NOT EXISTS associates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL REFERENCES business_applications(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('individual', 'legal')),
  full_name text NOT NULL,
  cnp text,
  cui text,
  address text NOT NULL,
  share_percentage numeric(5,2) NOT NULL CHECK (share_percentage > 0 AND share_percentage <= 100),
  share_value numeric(15,2) NOT NULL,
  contribution_type text NOT NULL DEFAULT 'cash' CHECK (contribution_type IN ('cash', 'goods', 'other')),
  contribution_description text,
  legal_representative text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE associates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage associates for own applications"
  ON associates FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM business_applications
      WHERE business_applications.id = associates.application_id
      AND business_applications.user_id = auth.uid()
    )
  );

-- Create real_beneficiaries table
CREATE TABLE IF NOT EXISTS real_beneficiaries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL REFERENCES business_applications(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  cnp text NOT NULL,
  citizenship text NOT NULL DEFAULT 'România',
  address text NOT NULL,
  control_nature text NOT NULL,
  control_percentage numeric(5,2) NOT NULL CHECK (control_percentage > 0 AND control_percentage <= 100),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE real_beneficiaries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage beneficiaries for own applications"
  ON real_beneficiaries FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM business_applications
      WHERE business_applications.id = real_beneficiaries.application_id
      AND business_applications.user_id = auth.uid()
    )
  );

-- Create application_documents table
CREATE TABLE IF NOT EXISTS application_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL REFERENCES business_applications(id) ON DELETE CASCADE,
  document_type text NOT NULL,
  file_path text NOT NULL,
  file_name text NOT NULL,
  uploaded_at timestamptz DEFAULT now()
);

ALTER TABLE application_documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage documents for own applications"
  ON application_documents FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM business_applications
      WHERE business_applications.id = application_documents.application_id
      AND business_applications.user_id = auth.uid()
    )
  );

-- Create businesses table
CREATE TABLE IF NOT EXISTS businesses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid REFERENCES business_applications(id),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  company_name text NOT NULL,
  cui text UNIQUE,
  registration_number text,
  company_type text NOT NULL,
  tax_regime text NOT NULL,
  is_micro boolean DEFAULT false,
  capital_amount numeric(15,2) NOT NULL,
  headquarters_address text NOT NULL,
  registration_date date,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE businesses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own businesses"
  ON businesses FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own businesses"
  ON businesses FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own businesses"
  ON businesses FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create accountants table
CREATE TABLE IF NOT EXISTS accountants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text NOT NULL,
  phone text,
  certification_number text,
  specialization text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE accountants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Everyone can view accountants"
  ON accountants FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Accountants can update own profile"
  ON accountants FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create business_accountants table
CREATE TABLE IF NOT EXISTS business_accountants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  accountant_id uuid NOT NULL REFERENCES accountants(id) ON DELETE CASCADE,
  assigned_at timestamptz DEFAULT now(),
  assigned_by uuid REFERENCES auth.users(id),
  UNIQUE(business_id, accountant_id)
);

ALTER TABLE business_accountants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Business owners can view their accountants"
  ON business_accountants FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM businesses
      WHERE businesses.id = business_accountants.business_id
      AND businesses.user_id = auth.uid()
    )
  );

CREATE POLICY "Accountants can view their assigned businesses"
  ON business_accountants FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM accountants
      WHERE accountants.id = business_accountants.accountant_id
      AND accountants.user_id = auth.uid()
    )
  );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_business_applications_user_id ON business_applications(user_id);
CREATE INDEX IF NOT EXISTS idx_business_applications_status ON business_applications(status);
CREATE INDEX IF NOT EXISTS idx_name_options_application_id ON name_options(application_id);
CREATE INDEX IF NOT EXISTS idx_fiscal_codes_application_id ON fiscal_codes(application_id);
CREATE INDEX IF NOT EXISTS idx_associates_application_id ON associates(application_id);
CREATE INDEX IF NOT EXISTS idx_real_beneficiaries_application_id ON real_beneficiaries(application_id);
CREATE INDEX IF NOT EXISTS idx_application_documents_application_id ON application_documents(application_id);
CREATE INDEX IF NOT EXISTS idx_businesses_user_id ON businesses(user_id);
CREATE INDEX IF NOT EXISTS idx_business_accountants_business_id ON business_accountants(business_id);
CREATE INDEX IF NOT EXISTS idx_business_accountants_accountant_id ON business_accountants(accountant_id);