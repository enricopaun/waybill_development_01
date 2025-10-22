export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          created_at: string;
          email: string;
          full_name: string;
          role: 'admin' | 'staff' | 'incubator' | 'user';
          phone?: string;
          city?: string;
          company_name?: string;
          position?: string;
          avatar_url?: string;
        };
        Insert: {
          id: string;
          created_at?: string;
          email: string;
          full_name: string;
          role: 'admin' | 'staff' | 'incubator' | 'user';
          phone?: string;
          city?: string;
          company_name?: string;
          position?: string;
          avatar_url?: string;
        };
        Update: {
          id?: string;
          created_at?: string;
          email?: string;
          full_name?: string;
          role?: 'admin' | 'incubator' | 'user';
          phone?: string;
          city?: string;
          company_name?: string;
          position?: string;
          avatar_url?: string;
        };
      };
      business_applications: {
        Row: {
          id: string;
          user_id: string;
          status: 'draft' | 'in_progress' | 'submitted' | 'completed' | 'rejected';
          current_step: number;
          company_type: 'SRL' | 'SRL-D' | 'PFA' | 'II' | 'SA' | null;
          tax_regime: 'profit' | 'income' | null;
          is_micro: boolean;
          capital_amount: number | null;
          headquarters_type: 'hosted' | 'own' | null;
          headquarters_address: any;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          status?: 'draft' | 'in_progress' | 'submitted' | 'completed' | 'rejected';
          current_step?: number;
          company_type?: 'SRL' | 'SRL-D' | 'PFA' | 'II' | 'SA' | null;
          tax_regime?: 'profit' | 'income' | null;
          is_micro?: boolean;
          capital_amount?: number | null;
          headquarters_type?: 'hosted' | 'own' | null;
          headquarters_address?: any;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          status?: 'draft' | 'in_progress' | 'submitted' | 'completed' | 'rejected';
          current_step?: number;
          company_type?: 'SRL' | 'SRL-D' | 'PFA' | 'II' | 'SA' | null;
          tax_regime?: 'profit' | 'income' | null;
          is_micro?: boolean;
          capital_amount?: number | null;
          headquarters_type?: 'hosted' | 'own' | null;
          headquarters_address?: any;
          created_at?: string;
          updated_at?: string;
        };
      };
      name_options: {
        Row: {
          id: string;
          application_id: string;
          name_variant: string;
          preference_order: number;
          is_available: boolean | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          application_id: string;
          name_variant: string;
          preference_order: number;
          is_available?: boolean | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          application_id?: string;
          name_variant?: string;
          preference_order?: number;
          is_available?: boolean | null;
          created_at?: string;
        };
      };
      fiscal_codes: {
        Row: {
          id: string;
          application_id: string;
          caen_code: string;
          caen_description: string;
          is_primary: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          application_id: string;
          caen_code: string;
          caen_description: string;
          is_primary?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          application_id?: string;
          caen_code?: string;
          caen_description?: string;
          is_primary?: boolean;
          created_at?: string;
        };
      };
      associates: {
        Row: {
          id: string;
          application_id: string;
          type: 'individual' | 'legal';
          full_name: string;
          cnp: string | null;
          cui: string | null;
          address: string;
          share_percentage: number;
          share_value: number;
          contribution_type: 'cash' | 'goods' | 'other';
          contribution_description: string | null;
          legal_representative: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          application_id: string;
          type: 'individual' | 'legal';
          full_name: string;
          cnp?: string | null;
          cui?: string | null;
          address: string;
          share_percentage: number;
          share_value: number;
          contribution_type?: 'cash' | 'goods' | 'other';
          contribution_description?: string | null;
          legal_representative?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          application_id?: string;
          type?: 'individual' | 'legal';
          full_name?: string;
          cnp?: string | null;
          cui?: string | null;
          address?: string;
          share_percentage?: number;
          share_value?: number;
          contribution_type?: 'cash' | 'goods' | 'other';
          contribution_description?: string | null;
          legal_representative?: string | null;
          created_at?: string;
        };
      };
      real_beneficiaries: {
        Row: {
          id: string;
          application_id: string;
          full_name: string;
          cnp: string;
          citizenship: string;
          address: string;
          control_nature: string;
          control_percentage: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          application_id: string;
          full_name: string;
          cnp: string;
          citizenship?: string;
          address: string;
          control_nature: string;
          control_percentage: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          application_id?: string;
          full_name?: string;
          cnp?: string;
          citizenship?: string;
          address?: string;
          control_nature?: string;
          control_percentage?: number;
          created_at?: string;
        };
      };
      application_documents: {
        Row: {
          id: string;
          application_id: string;
          document_type: string;
          file_path: string;
          file_name: string;
          file_size: number | null;
          mime_type: string | null;
          category: string;
          is_shared: boolean;
          shared_at: string | null;
          uploaded_at: string;
        };
        Insert: {
          id?: string;
          application_id: string;
          document_type: string;
          file_path: string;
          file_name: string;
          file_size?: number | null;
          mime_type?: string | null;
          category?: string;
          is_shared?: boolean;
          shared_at?: string | null;
          uploaded_at?: string;
        };
        Update: {
          id?: string;
          application_id?: string;
          document_type?: string;
          file_path?: string;
          file_name?: string;
          file_size?: number | null;
          mime_type?: string | null;
          category?: string;
          is_shared?: boolean;
          shared_at?: string | null;
          uploaded_at?: string;
        };
      };
      incubators: {
        Row: {
          id: string;
          created_at: string;
          name: string;
          city: string;
          address: string;
          description: string;
          image_url?: string;
          features: string[];
          website?: string;
          admin_id: string;
        };
        Insert: {
          id?: string;
          created_at?: string;
          name: string;
          city: string;
          address: string;
          description: string;
          image_url?: string;
          features?: string[];
          website?: string;
          admin_id: string;
        };
        Update: {
          id?: string;
          created_at?: string;
          name?: string;
          city?: string;
          address?: string;
          description?: string;
          image_url?: string;
          features?: string[];
          website?: string;
          admin_id?: string;
        };
      };
      incubator_codes: {
        Row: {
          id: string;
          created_at: string;
          incubator_id: string;
          code: string;
          active: boolean;
          expires_at?: string;
        };
        Insert: {
          id?: string;
          created_at?: string;
          incubator_id: string;
          code: string;
          active?: boolean;
          expires_at?: string;
        };
        Update: {
          id?: string;
          created_at?: string;
          incubator_id?: string;
          code?: string;
          active?: boolean;
          expires_at?: string;
        };
      };
      workspaces: {
        Row: {
          id: string;
          created_at: string;
          incubator_id: string;
          name: string;
          type: 'desk' | 'room' | 'office';
          description: string;
          price_hour: number;
          price_day: number;
          price_incubation?: number;
          available: boolean;
          image_url?: string;
          features?: string[];
          coordinates?: { x: number; y: number };
        };
        Insert: {
          id?: string;
          created_at?: string;
          incubator_id: string;
          name: string;
          type: 'desk' | 'room' | 'office';
          description: string;
          price_hour: number;
          price_day: number;
          price_incubation?: number;
          available?: boolean;
          image_url?: string;
          features?: string[];
          coordinates?: { x: number; y: number };
        };
        Update: {
          id?: string;
          created_at?: string;
          incubator_id?: string;
          name?: string;
          type?: 'desk' | 'room' | 'office';
          description?: string;
          price_hour?: number;
          price_day?: number;
          price_incubation?: number;
          available?: boolean;
          image_url?: string;
          features?: string[];
          coordinates?: { x: number; y: number };
        };
      };
      bookings: {
        Row: {
          id: string;
          created_at: string;
          user_id: string;
          workspace_id: string;
          date: string;
          start_time?: string;
          end_time?: string;
          status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
          type: 'hour' | 'day' | 'incubation';
          payment_id?: string;
          notes?: string;
          contract_file?: string;
        };
        Insert: {
          id?: string;
          created_at?: string;
          user_id: string;
          workspace_id: string;
          date: string;
          start_time?: string;
          end_time?: string;
          status?: 'pending' | 'confirmed' | 'cancelled' | 'completed';
          type: 'hour' | 'day' | 'incubation';
          payment_id?: string;
          notes?: string;
          contract_file?: string;
        };
        Update: {
          id?: string;
          created_at?: string;
          user_id?: string;
          workspace_id?: string;
          date?: string;
          start_time?: string;
          end_time?: string;
          status?: 'pending' | 'confirmed' | 'cancelled' | 'completed';
          type?: 'hour' | 'day' | 'incubation';
          payment_id?: string;
          notes?: string;
          contract_file?: string;
        };
      };
      payments: {
        Row: {
          id: string;
          created_at: string;
          booking_id: string;
          user_id: string;
          amount: number;
          currency: string;
          status: 'pending' | 'completed' | 'failed' | 'refunded';
          payment_method: string;
          transaction_id?: string;
        };
        Insert: {
          id?: string;
          created_at?: string;
          booking_id: string;
          user_id: string;
          amount: number;
          currency: string;
          status?: 'pending' | 'completed' | 'failed' | 'refunded';
          payment_method: string;
          transaction_id?: string;
        };
        Update: {
          id?: string;
          created_at?: string;
          booking_id?: string;
          user_id?: string;
          amount?: number;
          currency?: string;
          status?: 'pending' | 'completed' | 'failed' | 'refunded';
          payment_method?: string;
          transaction_id?: string;
        };
      };
    };
  };
}