/*
  # Add Contracts Schema and Modify Bookings

  1. New Tables
    - `contracts` table for storing rental contracts
    - Contract status enum type
    
  2. Changes
    - Add contract_id to bookings table
    - Add workspace_ids array to contracts table
    
  3. Security
    - Enable RLS on contracts table
    - Add policies for contract access
*/

-- Create contract status enum
CREATE TYPE contract_status AS ENUM ('pending', 'signed', 'rejected');

-- Create contracts table
CREATE TABLE IF NOT EXISTS contracts (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at timestamptz DEFAULT now(),
  beneficiary_id uuid REFERENCES profiles(id) NOT NULL,
  incubator_id uuid REFERENCES incubators(id) NOT NULL,
  workspace_ids uuid[] NOT NULL,
  start_date date NOT NULL,
  end_date date NOT NULL,
  file_url text,
  status contract_status NOT NULL DEFAULT 'pending',
  signed_at timestamptz,
  stripe_subscription_id text,
  stripe_customer_id text
);

-- Modify bookings table
ALTER TABLE bookings 
  ADD COLUMN IF NOT EXISTS contract_id uuid REFERENCES contracts(id);

-- Enable RLS on contracts
ALTER TABLE contracts ENABLE ROW LEVEL SECURITY;

-- Create policies for contracts
CREATE POLICY "Users can view their own contracts"
  ON contracts FOR SELECT
  TO authenticated
  USING (beneficiary_id = auth.uid());

CREATE POLICY "Incubator admins can view their contracts"
  ON contracts FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM incubators
      WHERE incubators.id = contracts.incubator_id
      AND incubators.admin_id = auth.uid()
    )
  );

CREATE POLICY "Incubator admins can update contract status"
  ON contracts FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM incubators
      WHERE incubators.id = contracts.incubator_id
      AND incubators.admin_id = auth.uid()
    )
  )
  WITH CHECK (
    status IN ('signed', 'rejected') AND
    EXISTS (
      SELECT 1 FROM incubators
      WHERE incubators.id = contracts.incubator_id
      AND incubators.admin_id = auth.uid()
    )
  );

-- Add indexes for better performance
CREATE INDEX idx_contracts_beneficiary ON contracts(beneficiary_id);
CREATE INDEX idx_contracts_incubator ON contracts(incubator_id);
CREATE INDEX idx_contracts_status ON contracts(status);
CREATE INDEX idx_bookings_contract ON bookings(contract_id);