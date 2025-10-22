import { useEffect, useState } from 'react';
import { FileText, Eye, Trash2, Download } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { documents, storage, Document } from '../services/storage';
import { toast } from 'sonner';

const Documente = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [allDocuments, setAllDocuments] = useState<Document[]>([]);

  useEffect(() => {
    if (user) {
      loadDocuments();
    }
  }, [user]);

  const loadDocuments = async () => {
    if (!user?.id) return;

    setLoading(true);
    try {
      const { data, error } = await documents.getAllForUser(user.id);

      if (error) {
        toast.error('Eroare la încărcarea documentelor');
        console.error(error);
        return;
      }

      setAllDocuments(data || []);
    } catch (error) {
      toast.error('Eroare la încărcarea documentelor');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (documentId: string, filePath: string) => {
    const confirmed = window.confirm('Ștergi acest document? Această acțiune este permanentă.');
    if (!confirmed) return;

    const success = await storage.deleteDocument(documentId, filePath);
    if (success) {
      setAllDocuments(prev => prev.filter(doc => doc.id !== documentId));
      toast.success('Document șters');
    } else {
      toast.error('Eroare la ștergere');
    }
  };

  const handleView = async (document: Document) => {
    const url = await storage.getDocumentUrl(document.file_path);
    if (url) {
      window.open(url, '_blank');
    } else {
      toast.error('Nu s-a putut genera link-ul');
    }
  };

  const handleDownload = async (document: Document) => {
    const url = await storage.getDocumentUrl(document.file_path);
    if (url) {
      const link = window.document.createElement('a');
      link.href = url;
      link.download = document.file_name;
      link.click();
      toast.success('Descărcare începută');
    } else {
      toast.error('Nu s-a putut descărca fișierul');
    }
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'N/A';
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ro-RO', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getFileIcon = (fileName: string) => {
    const ext = fileName.split('.').pop()?.toLowerCase();
    if (ext === 'pdf') return 'text-red-500';
    if (['jpg', 'jpeg', 'png'].includes(ext || '')) return 'text-blue-500';
    return 'text-gray-500';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-100">Documente</h1>
          <p className="text-gray-400 mt-1">
            {allDocuments.length} documente încărcate
          </p>
        </div>
      </div>

      {allDocuments.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-4">
          <div className="bg-gray-900 rounded-full p-6 mb-4">
            <FileText className="h-12 w-12 text-gray-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-300 mb-2">
            Niciun document încărcat
          </h3>
          <p className="text-gray-500 text-center max-w-md">
            Documentele tale vor apărea aici după ce le încarci în cadrul procesului de înființare a firmei.
          </p>
        </div>
      ) : (
        <div className="bg-gray-900 border border-gray-800 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-800/50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Document
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Tip
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Dimensiune
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Data încărcării
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">
                    Acțiuni
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {allDocuments.map((doc) => (
                  <tr key={doc.id} className="hover:bg-gray-800/30 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <FileText className={`h-5 w-5 ${getFileIcon(doc.file_name)}`} />
                        <span className="text-sm text-gray-300">{doc.file_name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-400">{doc.document_type}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-400">{formatFileSize(doc.file_size)}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-400">{formatDate(doc.uploaded_at)}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleView(doc)}
                          className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
                          title="Vizualizează"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDownload(doc)}
                          className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
                          title="Descarcă"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(doc.id, doc.file_path)}
                          className="p-2 text-gray-400 hover:text-red-500 hover:bg-gray-800 rounded-lg transition-colors"
                          title="Șterge"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Documente;
