import { supabase } from './supabase';

const BUCKET_NAME = 'application-documents';

export interface UploadResult {
  success: boolean;
  path?: string;
  error?: string;
}

export interface Document {
  id: string;
  application_id: string;
  document_type: string;
  file_path: string;
  file_name: string;
  file_size?: number;
  mime_type?: string;
  uploaded_at: string;
}

export const storage = {
  uploadDocument: async (
    file: File,
    userId: string,
    applicationId: string,
    documentType: string
  ): Promise<UploadResult> => {
    try {
      const validation = storage.validateFile(file);
      if (!validation.valid) {
        return { success: false, error: validation.error };
      }

      const timestamp = Date.now();
      const cleanFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
      const filePath = `${userId}/${applicationId}/${documentType}/${timestamp}-${cleanFileName}`;

      const { data, error } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (error) {
        console.error('Upload error:', error);
        return { success: false, error: error.message };
      }

      const { error: dbError } = await supabase
        .from('application_documents')
        .insert({
          application_id: applicationId,
          document_type: documentType,
          file_path: data.path,
          file_name: file.name,
          file_size: file.size,
          mime_type: file.type
        });

      if (dbError) {
        console.error('Database error:', dbError);
        await supabase.storage.from(BUCKET_NAME).remove([data.path]);
        return { success: false, error: 'Eroare la salvarea în baza de date' };
      }

      return { success: true, path: data.path };
    } catch (error) {
      console.error('Upload exception:', error);
      return { success: false, error: 'Eroare neașteptată' };
    }
  },

  getDocumentUrl: async (path: string): Promise<string | null> => {
    try {
      const { data } = await supabase.storage
        .from(BUCKET_NAME)
        .createSignedUrl(path, 3600);

      return data?.signedUrl || null;
    } catch (error) {
      console.error('Get URL error:', error);
      return null;
    }
  },

  deleteDocument: async (documentId: string, filePath: string): Promise<boolean> => {
    try {
      const { error: dbError } = await supabase
        .from('application_documents')
        .delete()
        .eq('id', documentId);

      if (dbError) {
        console.error('Database delete error:', dbError);
        return false;
      }

      const { error: storageError } = await supabase.storage
        .from(BUCKET_NAME)
        .remove([filePath]);

      if (storageError) {
        console.error('Storage delete error:', storageError);
        return false;
      }

      return true;
    } catch (error) {
      console.error('Delete exception:', error);
      return false;
    }
  },

  validateFile: (file: File): { valid: boolean; error?: string } => {
    const maxSize = 10 * 1024 * 1024;
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];

    if (file.size > maxSize) {
      return { valid: false, error: 'Fișierul este prea mare (max 10MB)' };
    }

    if (!allowedTypes.includes(file.type)) {
      return { valid: false, error: 'Tip fișier invalid (doar PDF, JPG, PNG)' };
    }

    return { valid: true };
  }
};

export const documents = {
  getByApplication: async (applicationId: string): Promise<{ data: Document[] | null; error: any }> => {
    const { data, error } = await supabase
      .from('application_documents')
      .select('*')
      .eq('application_id', applicationId)
      .order('uploaded_at', { ascending: false });

    return { data, error };
  },

  getAllForUser: async (userId: string): Promise<{ data: Document[] | null; error: any }> => {
    const { data: applications, error: appError } = await supabase
      .from('business_applications')
      .select('id')
      .eq('user_id', userId);

    if (appError || !applications || applications.length === 0) {
      return { data: [], error: appError };
    }

    const applicationIds = applications.map(app => app.id);

    const { data, error } = await supabase
      .from('application_documents')
      .select('*')
      .in('application_id', applicationIds)
      .order('uploaded_at', { ascending: false });

    return { data, error };
  }
};
