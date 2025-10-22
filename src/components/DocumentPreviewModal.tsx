import { useEffect, useState } from 'react';
import { X, Download, Eye, Calendar, HardDrive, FileText } from 'lucide-react';
import { storage } from '../services/storage';
import { toast } from 'sonner';
import { format } from 'date-fns';

interface DocumentPreviewModalProps {
  document: {
    id: string;
    file_name: string;
    file_path: string;
    file_size?: number;
    mime_type?: string;
    uploaded_at: string;
    document_type: string;
  } | null;
  onClose: () => void;
}

const DocumentPreviewModal = ({ document, onClose }: DocumentPreviewModalProps) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (document) {
      loadPreview();
    }
  }, [document]);

  const loadPreview = async () => {
    if (!document) return;

    setLoading(true);
    try {
      const url = await storage.getDocumentUrl(document.file_path);
      if (url) {
        setPreviewUrl(url);
      } else {
        toast.error('Nu s-a putut încărca previzualizarea');
      }
    } catch (error) {
      toast.error('Eroare la încărcare');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!document || !previewUrl) return;

    setDownloading(true);
    try {
      const link = window.document.createElement('a');
      link.href = previewUrl;
      link.download = document.file_name;
      window.document.body.appendChild(link);
      link.click();
      window.document.body.removeChild(link);
      toast.success('Document descărcat');
    } catch (error) {
      toast.error('Eroare la descărcare');
    } finally {
      setDownloading(false);
    }
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'N/A';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  if (!document) return null;

  const isImage = document.mime_type?.includes('image');
  const isPDF = document.mime_type?.includes('pdf');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80">
      <div className="bg-gray-900 rounded-lg shadow-xl w-full max-w-5xl max-h-[90vh] flex flex-col border border-gray-800">
        <div className="flex items-center justify-between p-4 border-b border-gray-800">
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-semibold text-gray-200 truncate">
              {document.file_name}
            </h2>
            <div className="flex flex-wrap gap-4 mt-2 text-xs text-gray-400">
              <span className="flex items-center gap-1">
                <FileText className="h-3 w-3" />
                {document.document_type}
              </span>
              <span className="flex items-center gap-1">
                <HardDrive className="h-3 w-3" />
                {formatFileSize(document.file_size)}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {format(new Date(document.uploaded_at), 'dd MMM yyyy, HH:mm')}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 ml-4">
            <button
              onClick={handleDownload}
              disabled={downloading || !previewUrl}
              className="p-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              title="Descarcă"
            >
              <Download className="h-5 w-5" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-gray-200 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-4 bg-gray-950">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
            </div>
          ) : previewUrl ? (
            <div className="flex items-center justify-center h-full">
              {isImage ? (
                <img
                  src={previewUrl}
                  alt={document.file_name}
                  className="max-w-full max-h-full object-contain rounded-lg"
                />
              ) : isPDF ? (
                <iframe
                  src={previewUrl}
                  className="w-full h-full min-h-[600px] rounded-lg"
                  title={document.file_name}
                />
              ) : (
                <div className="text-center">
                  <Eye className="h-16 w-16 text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-400">Previzualizare indisponibilă pentru acest tip de fișier</p>
                  <button
                    onClick={handleDownload}
                    className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                  >
                    Descarcă documentul
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <FileText className="h-16 w-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400">Nu s-a putut încărca previzualizarea</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DocumentPreviewModal;
