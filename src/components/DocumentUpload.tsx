"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectItem } from "@/components/ui/select";
import { createSupabaseClient } from "@/lib/supabase";
import { Upload, File, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import type { DocumentType } from "@/types/database";

interface DocumentUploadProps {
  employeeId: string;
  onUploadComplete?: () => void;
}

interface FileWithPreview extends File {
  preview?: string;
}

interface UploadStatus {
  file: FileWithPreview;
  status: 'uploading' | 'success' | 'error';
  progress: number;
  error?: string;
}

const documentTypes = [
  { value: 'rg', label: 'RG' },
  { value: 'cpf', label: 'CPF' },
  { value: 'comprovante_endereco', label: 'Comprovante de Endereço' },
  { value: 'certidao', label: 'Certidão' },
  { value: 'outros', label: 'Outros' },
];

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_TYPES = {
  'application/pdf': ['.pdf'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
};

export default function DocumentUpload({ employeeId, onUploadComplete }: DocumentUploadProps) {
  const [selectedType, setSelectedType] = useState<string>('');
  const [files, setFiles] = useState<FileWithPreview[]>([]);
  const [uploadStatuses, setUploadStatuses] = useState<UploadStatus[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const supabase = createSupabaseClient();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const validFiles = acceptedFiles.filter(file => {
      if (file.size > MAX_FILE_SIZE) {
        alert(`Arquivo ${file.name} é muito grande. Máximo: 5MB`);
        return false;
      }
      return true;
    });

    setFiles(prev => [...prev, ...validFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED_TYPES,
    maxSize: MAX_FILE_SIZE,
    multiple: true,
  });

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const uploadFile = async (file: FileWithPreview, index: number) => {
    if (!selectedType) {
      alert('Selecione o tipo de documento primeiro');
      return;
    }

    setUploadStatuses(prev => prev.map((status, i) =>
      i === index ? { ...status, status: 'uploading', progress: 0 } : status
    ));

    try {
      const timestamp = Date.now();
      const fileName = `${timestamp}_${file.name}`;
      const filePath = `${employeeId}/${selectedType}/${fileName}`;

      // Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('documents')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) {
        throw uploadError;
      }

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('documents')
        .getPublicUrl(filePath);

      // Save to documents table
      const { error: dbError } = await supabase
        .from('documents')
        .insert({
          employee_id: employeeId,
          type: selectedType as DocumentType,
          file_url: urlData.publicUrl,
          verified: false,
        } as any);

      if (dbError) {
        throw dbError;
      }

      setUploadStatuses(prev => prev.map((status, i) =>
        i === index ? { ...status, status: 'success', progress: 100 } : status
      ));

    } catch (error) {
      console.error('Upload error:', error);
      setUploadStatuses(prev => prev.map((status, i) =>
        i === index ? {
          ...status,
          status: 'error',
          progress: 0,
          error: error instanceof Error ? error.message : 'Erro desconhecido'
        } : status
      ));
    }
  };

  const uploadAllFiles = async () => {
    if (!selectedType) {
      alert('Selecione o tipo de documento primeiro');
      return;
    }

    if (files.length === 0) {
      alert('Selecione pelo menos um arquivo');
      return;
    }

    setIsUploading(true);
    setUploadStatuses(files.map(file => ({
      file,
      status: 'uploading' as const,
      progress: 0,
    })));

    // Upload files sequentially to avoid overwhelming the server
    for (let i = 0; i < files.length; i++) {
      await uploadFile(files[i], i);
    }

    setIsUploading(false);
    onUploadComplete?.();

    // Clear files after successful upload
    const hasErrors = uploadStatuses.some(status => status.status === 'error');
    if (!hasErrors) {
      setFiles([]);
      setUploadStatuses([]);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getStatusIcon = (status: UploadStatus['status']) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'error':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'uploading':
        return <AlertCircle className="h-4 w-4 text-blue-500 animate-spin" />;
      default:
        return <File className="h-4 w-4 text-gray-400" />;
    }
  };

  return (
    <Card className="p-6">
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Upload de Documentos</h3>
          <p className="text-sm text-slate-600 mt-1">
            Faça upload dos documentos do colaborador. Máximo 5MB por arquivo.
          </p>
        </div>

        {/* Document Type Selection */}
        <div className="space-y-2">
          <Label htmlFor="document-type">Tipo de Documento</Label>
          <Select value={selectedType} onValueChange={setSelectedType}>
            {documentTypes.map((type) => (
              <SelectItem key={type.value} value={type.value}>
                {type.label}
              </SelectItem>
            ))}
          </Select>
        </div>

        {/* Dropzone */}
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
            isDragActive
              ? 'border-blue-400 bg-blue-50'
              : 'border-slate-300 hover:border-slate-400'
          }`}
        >
          <input {...getInputProps()} />
          <Upload className="mx-auto h-12 w-12 text-slate-400 mb-4" />
          {isDragActive ? (
            <p className="text-lg text-slate-600">Solte os arquivos aqui...</p>
          ) : (
            <div>
              <p className="text-lg text-slate-600 mb-2">
                Arraste e solte arquivos aqui, ou clique para selecionar
              </p>
              <p className="text-sm text-slate-500">
                PDF, JPG, PNG (máx. 5MB cada)
              </p>
            </div>
          )}
        </div>

        {/* File List */}
        {files.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-medium text-slate-900">Arquivos selecionados:</h4>
            {files.map((file, index) => {
              const status = uploadStatuses[index];
              return (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    {status ? getStatusIcon(status.status) : <File className="h-4 w-4 text-gray-400" />}
                    <div>
                      <p className="text-sm font-medium text-slate-900">{file.name}</p>
                      <p className="text-xs text-slate-500">{formatFileSize(file.size)}</p>
                      {status?.error && (
                        <p className="text-xs text-red-600">{status.error}</p>
                      )}
                    </div>
                  </div>
                  {!isUploading && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeFile(index)}
                      className="text-red-600 hover:text-red-700"
                    >
                      Remover
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Upload Button */}
        {files.length > 0 && (
          <div className="flex justify-end">
            <Button
              onClick={uploadAllFiles}
              disabled={isUploading || !selectedType}
              className="min-w-[120px]"
            >
              {isUploading ? 'Enviando...' : 'Enviar Arquivos'}
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}