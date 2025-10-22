import { createClient } from '@supabase/supabase-js';
import type { Database } from '../types/supabase';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);

export const auth = {
  signUp: async (email: string, password: string, userData: any) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: userData,
      },
    });
    return { data, error };
  },

  signIn: async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { data, error };
  },

  signOut: async () => {
    const { error } = await supabase.auth.signOut();
    return { error };
  },

  resetPassword: async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    return { error };
  },

  getCurrentUser: async () => {
    const { data, error } = await supabase.auth.getUser();
    return { user: data.user, error };
  },

  getSession: async () => {
    const { data, error } = await supabase.auth.getSession();
    return { session: data.session, error };
  },
};

export const profiles = {
  get: async (userId: string) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();
    return { data, error };
  },

  update: async (userId: string, updates: any) => {
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', userId)
      .select()
      .maybeSingle();
    return { data, error };
  },

  create: async (profileData: any) => {
    const { data, error } = await supabase
      .from('profiles')
      .insert([profileData])
      .select()
      .maybeSingle();
    return { data, error };
  },
};

export const applications = {
  getAll: async (userId: string) => {
    const { data, error } = await supabase
      .from('business_applications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    return { data, error };
  },

  getById: async (id: string) => {
    const { data, error } = await supabase
      .from('business_applications')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    return { data, error };
  },

  create: async (applicationData: any) => {
    const { data, error } = await supabase
      .from('business_applications')
      .insert([applicationData])
      .select()
      .single();
    return { data, error };
  },

  update: async (id: string, updates: any) => {
    const { data, error } = await supabase
      .from('business_applications')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    return { data, error };
  },

  delete: async (id: string) => {
    const { error } = await supabase
      .from('business_applications')
      .delete()
      .eq('id', id);
    return { error };
  },
};

export const businesses = {
  getAll: async (userId: string) => {
    const { data, error } = await supabase
      .from('businesses')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    return { data, error };
  },

  getById: async (id: string) => {
    const { data, error } = await supabase
      .from('businesses')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    return { data, error };
  },

  create: async (businessData: any) => {
    const { data, error } = await supabase
      .from('businesses')
      .insert([businessData])
      .select()
      .single();
    return { data, error };
  },

  update: async (id: string, updates: any) => {
    const { data, error } = await supabase
      .from('businesses')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    return { data, error };
  },
};

export const accountants = {
  getAll: async () => {
    const { data, error } = await supabase
      .from('accountants')
      .select('*')
      .order('full_name', { ascending: true });
    return { data, error };
  },

  getByBusinessId: async (businessId: string) => {
    const { data, error } = await supabase
      .from('business_accountants')
      .select(`
        *,
        accountant:accountant_id (*)
      `)
      .eq('business_id', businessId)
      .maybeSingle();
    return { data, error };
  },

  assignToBusiness: async (businessId: string, accountantId: string, assignedBy: string) => {
    const { data, error } = await supabase
      .from('business_accountants')
      .insert([{
        business_id: businessId,
        accountant_id: accountantId,
        assigned_by: assignedBy
      }])
      .select()
      .single();
    return { data, error };
  },
};
