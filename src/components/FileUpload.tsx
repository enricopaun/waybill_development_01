import { useState, useRef } from 'react';
import { Upload, X, FileText, Image as ImageIcon, Loader2 } from 'lucide-react';
import { storage } from '../services/storage';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';

interface FileUploadProps {
  applicationId: string;
  documentType: string;
  onUploadComplete?: () => void;
  label?: string;
  description?: string;
  required?: boolean;
}

const FileUpload = ({
  applicationId,
  documentType,
  onUploadComplete,
  label,
  description,
  required = false
}: FileUploadProps) => {
  const { user } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFiles(Array.from(e.target.files));
    }
  };

  const handleFiles = async (fileList: File[]) => {
    if (!user?.id) {
      toast.error('Trebuie să fii autentificat');
      return;
    }

    setUploading(true);

    for (const file of fileList) {
      const result = await storage.uploadDocument(
        file,
        user.id,
        applicationId,
        documentType
      );

      if (result.success) {
        toast.success(`${file.name} încărcat cu succes`);
      } else {
        toast.error(result.error || `Eroare la încărcarea ${file.name}`);
      }
    }

    setUploading(false);
    if (onUploadComplete) onUploadComplete();

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-3">
      {label && (
        <label className="block text-sm font-medium text-gray-300">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      {description && (
        <p className="text-sm text-gray-400">{description}</p>
      )}

      <div
        className={`
          relative border-2 border-dashed rounded-lg p-8 transition-colors
          ${dragActive ? 'border-white bg-white/10' : 'border-gray-700 hover:border-gray-600'}
          ${uploading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        `}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => !uploading && fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={handleChange}
          className="hidden"
          disabled={uploading}
        />

        <div className="flex flex-col items-center gap-3 text-center">
          {uploading ? (
            <>
              <Loader2 className="h-12 w-12 text-white animate-spin" />
              <p className="text-sm text-gray-400">Se încarcă...</p>
            </>
          ) : (
            <>
              <Upload className="h-12 w-12 text-gray-400" />
              <div>
                <p className="text-sm text-gray-300">
                  <span className="font-medium text-white">Click pentru a selecta</span>
                  {' '}sau trage fișierele aici
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  PDF, JPG, PNG (max 10MB)
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default FileUpload;
