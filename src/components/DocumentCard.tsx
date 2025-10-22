import { useState } from 'react';
import { FileText, Image as ImageIcon, Download, Trash2, Eye, Share2, MoreVertical, Calendar, HardDrive } from 'lucide-react';
import { storage } from '../services/storage';
import { toast } from 'sonner';
import { format } from 'date-fns';

interface DocumentCardProps {
  document: {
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
    };
  };
  onDelete?: (documentId: string, filePath: string) => void;
  onPreview?: (document: any) => void;
  onShare?: (document: any) => void;
  showActions?: boolean;
}

const DocumentCard = ({
  document,
  onDelete,
  onPreview,
  onShare,
  showActions = true
}: DocumentCardProps) => {
  const [showMenu, setShowMenu] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const getFileIcon = () => {
    if (document.mime_type?.includes('pdf')) {
      return <FileText className="h-8 w-8 text-red-500" />;
    }
    if (document.mime_type?.includes('image')) {
      return <ImageIcon className="h-8 w-8 text-white" />;
    }
    return <FileText className="h-8 w-8 text-gray-500" />;
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'N/A';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const url = await storage.getDocumentUrl(document.file_path);
      if (url) {
        const link = window.document.createElement('a');
        link.href = url;
        link.download = document.file_name;
        window.document.body.appendChild(link);
        link.click();
        window.document.body.removeChild(link);
        toast.success('Document descărcat');
      } else {
        toast.error('Nu s-a putut descărca documentul');
      }
    } catch (error) {
      toast.error('Eroare la descărcare');
    } finally {
      setDownloading(false);
      setShowMenu(false);
    }
  };

  const handleDelete = () => {
    if (onDelete) {
      onDelete(document.id, document.file_path);
    }
    setShowMenu(false);
  };

  const handlePreview = () => {
    if (onPreview) {
      onPreview(document);
    }
    setShowMenu(false);
  };

  const handleShare = () => {
    if (onShare) {
      onShare(document);
    }
    setShowMenu(false);
  };

  return (
    <div className="relative bg-gray-900 border border-gray-800 rounded-lg p-4 hover:border-gray-700 transition-all group">
      {document.is_shared && (
        <div className="absolute top-2 right-2 bg-green-500/20 text-green-400 text-xs px-2 py-1 rounded-full flex items-center gap-1">
          <Share2 className="h-3 w-3" />
          Partajat
        </div>
      )}

      <div className="flex items-start gap-3 mb-3">
        <div className="flex-shrink-0 bg-gray-800 rounded-lg p-3">
          {getFileIcon()}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-medium text-gray-200 truncate mb-1">
            {document.file_name}
          </h3>
          <div className="flex flex-wrap gap-2 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <HardDrive className="h-3 w-3" />
              {formatFileSize(document.file_size)}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {format(new Date(document.uploaded_at), 'dd MMM yyyy')}
            </span>
          </div>
        </div>

        {showActions && (
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-1 rounded hover:bg-gray-800 text-gray-400 hover:text-gray-200"
            >
              <MoreVertical className="h-4 w-4" />
            </button>

            {showMenu && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowMenu(false)}
                />
                <div className="absolute right-0 top-8 z-20 bg-gray-800 border border-gray-700 rounded-lg shadow-lg py-1 min-w-[160px]">
                  <button
                    onClick={handlePreview}
                    className="w-full px-4 py-2 text-left text-sm text-gray-300 hover:bg-gray-700 flex items-center gap-2"
                  >
                    <Eye className="h-4 w-4" />
                    Previzualizare
                  </button>
                  <button
                    onClick={handleDownload}
                    disabled={downloading}
                    className="w-full px-4 py-2 text-left text-sm text-gray-300 hover:bg-gray-700 flex items-center gap-2 disabled:opacity-50"
                  >
                    <Download className="h-4 w-4" />
                    {downloading ? 'Se descarcă...' : 'Descarcă'}
                  </button>
                  {onShare && (
                    <button
                      onClick={handleShare}
                      className="w-full px-4 py-2 text-left text-sm text-gray-300 hover:bg-gray-700 flex items-center gap-2"
                    >
                      <Share2 className="h-4 w-4" />
                      Partajare
                    </button>
                  )}
                  {onDelete && (
                    <>
                      <div className="border-t border-gray-700 my-1" />
                      <button
                        onClick={handleDelete}
                        className="w-full px-4 py-2 text-left text-sm text-red-400 hover:bg-gray-700 flex items-center gap-2"
                      >
                        <Trash2 className="h-4 w-4" />
                        Șterge
                      </button>
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {document.business_applications && (
        <div className="pt-3 border-t border-gray-800">
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-500">
              {document.document_type}
            </span>
            <span className={`px-2 py-1 rounded-full ${
              document.business_applications.status === 'completed'
                ? 'bg-green-500/20 text-green-400'
                : document.business_applications.status === 'in_progress'
                ? 'bg-white/20 text-white'
                : document.business_applications.status === 'submitted'
                ? 'bg-yellow-500/20 text-yellow-400'
                : 'bg-gray-500/20 text-gray-400'
            }`}>
              {document.business_applications.company_type}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentCard;
