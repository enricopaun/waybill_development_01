import { useEffect, useState } from 'react';
import { FileText, Search, Users, Building2, Eye, MessageSquare, Calendar } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { documents } from '../services/storage';
import { supabase } from '../services/supabase';
import { toast } from 'sonner';
import DocumentCard from '../components/DocumentCard';
import DocumentPreviewModal from '../components/DocumentPreviewModal';
import { format } from 'date-fns';

interface Client {
  id: string;
  email: string;
  full_name: string;
  documentCount: number;
  lastUpload?: string;
}

interface Document {
  id: string;
  file_name: string;
  file_path: string;
  file_size?: number;
  mime_type?: string;
  uploaded_at: string;
  document_type: string;
  is_shared?: boolean;
  business_applications?: {
    id: string;
    company_type: string;
    status: string;
    user_id: string;
  };
}

interface Comment {
  id: string;
  comment_text: string;
  created_at: string;
  is_internal: boolean;
  profiles: {
    full_name: string;
    role: string;
  };
}

const DocumenteClienti = () => {
  const { user, userRole } = useAuth();
  const [loading, setLoading] = useState(true);
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [clientDocuments, setClientDocuments] = useState<Document[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [previewDocument, setPreviewDocument] = useState<Document | null>(null);
  const [showCommentsFor, setShowCommentsFor] = useState<string | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isInternal, setIsInternal] = useState(true);

  useEffect(() => {
    if (user && (userRole === 'admin' || userRole === 'staff')) {
      loadClients();
    }
  }, [user, userRole]);

  useEffect(() => {
    if (selectedClient) {
      loadClientDocuments(selectedClient.id);
    }
  }, [selectedClient]);

  const loadClients = async () => {
    setLoading(true);
    try {
      const { data: applicationsData, error } = await supabase
        .from('business_applications')
        .select(`
          user_id,
          profiles!inner (
            id,
            email,
            full_name
          ),
          application_documents (
            id,
            uploaded_at
          )
        `)
        .order('created_at', { ascending: false });

      if (error) {
        toast.error('Eroare la încărcarea clienților');
        console.error(error);
        return;
      }

      const clientMap = new Map<string, Client>();

      applicationsData?.forEach((app: any) => {
        const userId = app.user_id;
        const profile = app.profiles;

        if (!clientMap.has(userId)) {
          clientMap.set(userId, {
            id: userId,
            email: profile.email,
            full_name: profile.full_name || profile.email,
            documentCount: 0,
            lastUpload: undefined
          });
        }

        const client = clientMap.get(userId)!;
        client.documentCount += app.application_documents?.length || 0;

        const uploads = app.application_documents?.map((d: any) => new Date(d.uploaded_at).getTime()) || [];
        if (uploads.length > 0) {
          const latestUpload = new Date(Math.max(...uploads)).toISOString();
          if (!client.lastUpload || latestUpload > client.lastUpload) {
            client.lastUpload = latestUpload;
          }
        }
      });

      setClients(Array.from(clientMap.values()));
    } catch (error) {
      toast.error('Eroare la încărcarea clienților');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const loadClientDocuments = async (clientId: string) => {
    try {
      const { data, error } = await documents.getAllForUser(clientId);

      if (error) {
        toast.error('Eroare la încărcarea documentelor');
        console.error(error);
        return;
      }

      setClientDocuments(data || []);
    } catch (error) {
      toast.error('Eroare la încărcarea documentelor');
      console.error(error);
    }
  };

  const handlePreview = async (document: Document) => {
    setPreviewDocument(document);
  };

  const loadComments = async (documentId: string) => {
    setComments([]);
    setShowCommentsFor(documentId);
  };

  const handleAddComment = async (documentId: string) => {
    if (!newComment.trim() || !user?.id) return;

    toast.info('Funcția de comentarii va fi disponibilă în curând');
    setNewComment('');
  };

  const filteredClients = clients.filter(client =>
    client.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    client.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const groupDocumentsByApplication = () => {
    const grouped: { [key: string]: Document[] } = {};

    clientDocuments.forEach(doc => {
      const appId = doc.business_applications?.id || 'general';
      if (!grouped[appId]) {
        grouped[appId] = [];
      }
      grouped[appId].push(doc);
    });

    return grouped;
  };

  const groupedDocuments = groupDocumentsByApplication();

  if (userRole !== 'admin' && userRole !== 'staff') {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-400">Nu ai permisiunea de a accesa această pagină</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-100">Documente Clienți</h1>
        <p className="text-gray-400 mt-1">Vizualizează și gestionează documentele clienților</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
              <input
                type="text"
                placeholder="Caută clienți..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="space-y-2 max-h-[calc(100vh-300px)] overflow-y-auto">
              {filteredClients.map(client => (
                <button
                  key={client.id}
                  onClick={() => setSelectedClient(client)}
                  className={`w-full text-left p-3 rounded-lg border transition-colors ${
                    selectedClient?.id === client.id
                      ? 'bg-white/20 border-white'
                      : 'bg-gray-800 border-gray-700 hover:border-gray-600'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-200 truncate">
                        {client.full_name}
                      </p>
                      <p className="text-sm text-gray-500 truncate">
                        {client.email}
                      </p>
                      <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                        <span className="flex items-center gap-1">
                          <FileText className="h-3 w-3" />
                          {client.documentCount}
                        </span>
                        {client.lastUpload && (
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {format(new Date(client.lastUpload), 'dd MMM')}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              ))}

              {filteredClients.length === 0 && (
                <div className="text-center py-8">
                  <Users className="h-12 w-12 text-gray-600 mx-auto mb-2" />
                  <p className="text-gray-400">Niciun client găsit</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          {selectedClient ? (
            <div className="space-y-6">
              <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-200">
                      {selectedClient.full_name}
                    </h2>
                    <p className="text-gray-400 mt-1">{selectedClient.email}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-blue-500">
                      {clientDocuments.length}
                    </p>
                    <p className="text-sm text-gray-500">documente</p>
                  </div>
                </div>
              </div>

              {clientDocuments.length === 0 ? (
                <div className="bg-gray-900 border border-gray-800 rounded-lg p-12 text-center">
                  <FileText className="h-16 w-16 text-gray-600 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-300 mb-2">
                    Niciun document
                  </h3>
                  <p className="text-gray-500">
                    Acest client nu a încărcat încă documente
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {Object.entries(groupedDocuments).map(([appId, docs]) => (
                    <div key={appId} className="bg-gray-900 border border-gray-800 rounded-lg p-6">
                      {docs[0]?.business_applications && (
                        <div className="mb-4">
                          <h3 className="text-lg font-semibold text-gray-200 flex items-center gap-2">
                            <Building2 className="h-5 w-5 text-blue-500" />
                            Cerere {docs[0].business_applications.company_type}
                            <span className={`text-sm px-2 py-1 rounded-full ${
                              docs[0].business_applications.status === 'completed'
                                ? 'bg-green-500/20 text-green-400'
                                : docs[0].business_applications.status === 'in_progress'
                                ? 'bg-blue-500/20 text-blue-400'
                                : docs[0].business_applications.status === 'submitted'
                                ? 'bg-yellow-500/20 text-yellow-400'
                                : 'bg-gray-500/20 text-gray-400'
                            }`}>
                              {docs[0].business_applications.status}
                            </span>
                          </h3>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {docs.map(doc => (
                          <div key={doc.id}>
                            <DocumentCard
                              document={doc}
                              onPreview={handlePreview}
                              showActions={true}
                            />
                            <button
                              onClick={() => loadComments(doc.id)}
                              className="w-full mt-2 px-3 py-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg text-sm text-gray-300 flex items-center justify-center gap-2 transition-colors"
                            >
                              <MessageSquare className="h-4 w-4" />
                              Comentarii
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-12 text-center">
              <Users className="h-16 w-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-300 mb-2">
                Selectează un client
              </h3>
              <p className="text-gray-500">
                Alege un client din listă pentru a vedea documentele sale
              </p>
            </div>
          )}
        </div>
      </div>

      {previewDocument && (
        <DocumentPreviewModal
          document={previewDocument}
          onClose={() => setPreviewDocument(null)}
        />
      )}

      {showCommentsFor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80">
          <div className="bg-gray-900 rounded-lg shadow-xl w-full max-w-2xl border border-gray-800">
            <div className="flex items-center justify-between p-4 border-b border-gray-800">
              <h3 className="text-lg font-semibold text-gray-200">Comentarii</h3>
              <button
                onClick={() => setShowCommentsFor(null)}
                className="text-gray-400 hover:text-gray-200"
              >
                ×
              </button>
            </div>

            <div className="p-4 max-h-96 overflow-y-auto space-y-4">
              {comments.length === 0 ? (
                <p className="text-center text-gray-500 py-8">Niciun comentariu</p>
              ) : (
                comments.map(comment => (
                  <div
                    key={comment.id}
                    className={`p-3 rounded-lg ${
                      comment.is_internal ? 'bg-amber-500/10 border border-amber-500/30' : 'bg-gray-800'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="font-medium text-gray-200">
                          {comment.profiles.full_name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {format(new Date(comment.created_at), 'dd MMM yyyy, HH:mm')}
                        </p>
                      </div>
                      {comment.is_internal && (
                        <span className="text-xs bg-amber-500/20 text-amber-400 px-2 py-1 rounded">
                          Intern
                        </span>
                      )}
                    </div>
                    <p className="text-gray-300 text-sm">{comment.comment_text}</p>
                  </div>
                ))
              )}
            </div>

            <div className="p-4 border-t border-gray-800">
              <div className="mb-2">
                <label className="flex items-center gap-2 text-sm text-gray-400">
                  <input
                    type="checkbox"
                    checked={isInternal}
                    onChange={(e) => setIsInternal(e.target.checked)}
                    className="rounded"
                  />
                  Comentariu intern (vizibil doar pentru staff)
                </label>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Adaugă un comentariu..."
                  className="flex-1 px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && showCommentsFor) {
                      handleAddComment(showCommentsFor);
                    }
                  }}
                />
                <button
                  onClick={() => showCommentsFor && handleAddComment(showCommentsFor)}
                  disabled={!newComment.trim()}
                  className="px-4 py-2 bg-white hover:bg-blue-700 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Trimite
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumenteClienti;
