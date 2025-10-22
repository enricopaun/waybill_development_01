import { supabase } from '../services/supabase';
import { storage, documents } from '../services/storage';

export const documentDebug = {
  async checkAuth() {
    const { data: { user }, error } = await supabase.auth.getUser();
    console.group('🔐 Authentication Check');
    console.log('User ID:', user?.id || '❌ NOT AUTHENTICATED');
    console.log('Email:', user?.email || 'N/A');
    console.log('Error:', error || '✅ None');
    console.groupEnd();
    return { user, error };
  },

  async checkBucket() {
    console.group('🗄️ Storage Bucket Check');
    try {
      const { data, error } = await supabase.storage.getBucket('application-documents');
      if (error) {
        console.error('❌ Bucket Error:', error);
      } else {
        console.log('✅ Bucket exists:', data);
        console.log('Public:', data.public);
        console.log('File Size Limit:', data.file_size_limit, 'bytes');
        console.log('Allowed MIME types:', data.allowed_mime_types);
      }
      console.groupEnd();
      return { data, error };
    } catch (err) {
      console.error('❌ Exception:', err);
      console.groupEnd();
      return { data: null, error: err };
    }
  },

  async checkStoragePolicies() {
    console.group('🔒 Storage Policies Check');
    try {
      const { data, error } = await supabase.rpc('check_storage_policies');
      if (error) {
        console.warn('⚠️ Cannot check policies directly (normal)');
        console.log('Check in Supabase Dashboard → Storage → Policies');
      }
      console.groupEnd();
      return { data, error };
    } catch (err) {
      console.warn('⚠️ Check policies manually in Supabase Dashboard');
      console.groupEnd();
    }
  },

  async listMyDocuments(userId: string) {
    console.group('📄 My Documents Check');
    try {
      const { data, error } = await documents.getAllForUser(userId);
      console.log('Total documents found:', data?.length || 0);
      if (data && data.length > 0) {
        console.table(data.map(doc => ({
          id: doc.id.substring(0, 8),
          name: doc.file_name,
          type: doc.document_type,
          size: doc.file_size ? `${(doc.file_size / 1024).toFixed(1)} KB` : 'N/A',
          uploaded: new Date(doc.uploaded_at).toLocaleDateString()
        })));
      } else {
        console.log('❌ No documents found or error:', error);
      }
      console.groupEnd();
      return { data, error };
    } catch (err) {
      console.error('❌ Exception:', err);
      console.groupEnd();
      return { data: null, error: err };
    }
  },

  async listStorageFiles(userId: string) {
    console.group('🗂️ Storage Files Check');
    try {
      const { data, error } = await supabase.storage
        .from('application-documents')
        .list(userId, { limit: 100 });

      console.log('Files in storage for user:', userId.substring(0, 8));
      console.log('Total files:', data?.length || 0);
      if (data && data.length > 0) {
        console.table(data.map(file => ({
          name: file.name,
          size: `${(file.metadata.size / 1024).toFixed(1)} KB`,
          created: new Date(file.created_at).toLocaleDateString()
        })));
      } else {
        console.log('❌ No files found or error:', error);
      }
      console.groupEnd();
      return { data, error };
    } catch (err) {
      console.error('❌ Exception:', err);
      console.groupEnd();
      return { data: null, error: err };
    }
  },

  async testUpload(userId: string, applicationId: string) {
    console.group('⬆️ Test Upload');
    console.log('Creating test file...');

    const blob = new Blob(['Test document content'], { type: 'text/plain' });
    const file = new File([blob], 'test-document.txt', { type: 'text/plain' });

    console.log('File created:', file.name, file.size, 'bytes');
    console.log('User ID:', userId.substring(0, 8));
    console.log('Application ID:', applicationId.substring(0, 8));

    console.warn('⚠️ This will attempt to upload a .txt file (should fail validation)');

    const result = await storage.uploadDocument(file, userId, applicationId, 'test');

    if (result.error) {
      console.error('❌ Upload failed (expected for .txt):', result.error);
    } else {
      console.log('✅ Upload path:', result.path);
      console.warn('⚠️ Remember to delete test file from storage!');
    }

    console.groupEnd();
    return result;
  },

  async testValidation() {
    console.group('✔️ File Validation Check');

    const validPDF = new File([new Blob(['test'])], 'test.pdf', { type: 'application/pdf' });
    const invalidTXT = new File([new Blob(['test'])], 'test.txt', { type: 'text/plain' });
    const tooLarge = new File([new Blob([new Array(11 * 1024 * 1024).join('x')])], 'large.pdf', { type: 'application/pdf' });

    console.log('Testing valid PDF:', storage.validateFile(validPDF));
    console.log('Testing invalid TXT:', storage.validateFile(invalidTXT));
    console.log('Testing large file:', storage.validateFile(tooLarge));

    console.groupEnd();
  },

  async checkApplications(userId: string) {
    console.group('📋 Business Applications Check');
    try {
      const { data, error } = await supabase
        .from('business_applications')
        .select('id, company_type, status, created_at')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      console.log('Total applications:', data?.length || 0);
      if (data && data.length > 0) {
        console.table(data.map(app => ({
          id: app.id.substring(0, 8),
          type: app.company_type,
          status: app.status,
          created: new Date(app.created_at).toLocaleDateString()
        })));
      } else {
        console.log('❌ No applications found or error:', error);
      }
      console.groupEnd();
      return { data, error };
    } catch (err) {
      console.error('❌ Exception:', err);
      console.groupEnd();
      return { data: null, error: err };
    }
  },

  async testSignedUrl(filePath: string) {
    console.group('🔗 Signed URL Test');
    console.log('Testing path:', filePath);

    try {
      const url = await storage.getDocumentUrl(filePath);
      if (url) {
        console.log('✅ Signed URL generated:', url.substring(0, 80) + '...');
        console.log('🔍 Test URL by opening in new tab');
        console.log('URL expires in 1 hour');
      } else {
        console.error('❌ Failed to generate signed URL');
      }
      console.groupEnd();
      return url;
    } catch (err) {
      console.error('❌ Exception:', err);
      console.groupEnd();
      return null;
    }
  },

  async fullDiagnostic() {
    console.log('🚀 Starting Full Document System Diagnostic...\n');

    const auth = await this.checkAuth();
    if (!auth.user) {
      console.error('❌ STOP: Not authenticated. Please login first.');
      return;
    }

    await this.checkBucket();
    await this.checkApplications(auth.user.id);
    await this.listMyDocuments(auth.user.id);
    await this.listStorageFiles(auth.user.id);
    await this.testValidation();

    console.log('\n✅ Diagnostic complete! Check results above.');
    console.log('\n📖 For detailed testing guide, see: DIAGNOSTIC_DOCUMENTE.md');
  }
};

if (typeof window !== 'undefined') {
  (window as any).documentDebug = documentDebug;
  console.log('🔧 Document Debug Tools loaded! Use window.documentDebug in console.');
  console.log('Example: documentDebug.fullDiagnostic()');
}
