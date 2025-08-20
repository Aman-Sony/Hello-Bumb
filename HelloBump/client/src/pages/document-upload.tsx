import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Upload, FileText, Image, File, Trash2, Lock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface Document {
  id: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  documentType: string;
  uploadedAt: string;
}

const documentTypes = [
  { value: "prescription", label: "Prescription" },
  { value: "lab_report", label: "Lab Report" },
  { value: "ultrasound", label: "Ultrasound" },
  { value: "medical_record", label: "Medical Record" },
  { value: "insurance", label: "Insurance Document" },
  { value: "referral", label: "Referral" },
  { value: "other", label: "Other" },
];

export default function DocumentUpload() {
  const [selectedDocumentType, setSelectedDocumentType] = useState("prescription");
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: documents, isLoading } = useQuery<Document[]>({
    queryKey: ["/api/documents"],
  });

  const uploadMutation = useMutation({
    mutationFn: async ({ file, documentType }: { file: File; documentType: string }) => {
      const formData = new FormData();
      formData.append('document', file);
      formData.append('documentType', documentType);

      const response = await fetch('/api/documents/upload', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Upload failed');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
      toast({
        title: "Document Uploaded",
        description: "Your document has been uploaded successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Upload Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (documentId: string) => {
      const response = await apiRequest("DELETE", `/api/documents/${documentId}`, {});
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
      toast({
        title: "Document Deleted",
        description: "The document has been removed successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Delete Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleFileSelect = (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const file = files[0];
    const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];
    
    if (!allowedTypes.includes(file.type)) {
      toast({
        title: "Invalid File Type",
        description: "Please upload JPG, PNG, or PDF files only.",
        variant: "destructive",
      });
      return;
    }

    if (file.size > 10 * 1024 * 1024) { // 10MB
      toast({
        title: "File Too Large",
        description: "Please upload files smaller than 10MB.",
        variant: "destructive",
      });
      return;
    }

    uploadMutation.mutate({ file, documentType: selectedDocumentType });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (fileType: string) => {
    if (fileType.startsWith('image/')) {
      return <Image className="text-blue-500" size={20} />;
    } else if (fileType === 'application/pdf') {
      return <FileText className="text-red-500" size={20} />;
    }
    return <File className="text-gray-500" size={20} />;
  };

  if (isLoading) {
    return (
      <div className="mobile-container">
        <div className="min-h-screen bg-warm-white flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-pink"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="mobile-container">
      <div className="min-h-screen bg-warm-white">
        
        {/* Header */}
        <div className="bg-primary-pink p-6 pb-8">
          <div className="flex items-center justify-between mb-6">
            <Link to="/">
              <Button 
                variant="ghost" 
                size="icon"
                className="w-10 h-10 rounded-full bg-white/20 text-white hover:bg-white/30"
                data-testid="button-back"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <h1 className="text-white text-xl font-semibold" data-testid="text-page-title">Documents</h1>
            <div className="w-10" /> {/* Spacer */}
          </div>

          {/* Summary Stats */}
          <div className="bg-white/20 backdrop-blur rounded-2xl p-4">
            <div className="text-center">
              <p className="text-white/80 text-sm">Uploaded Documents</p>
              <p className="text-white text-2xl font-bold" data-testid="text-document-count">
                {documents?.length || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 -mt-4">
          
          {/* Document Type Selector */}
          <Card className="soft-shadow mb-6">
            <CardHeader>
              <CardTitle>Document Type</CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={selectedDocumentType} onValueChange={setSelectedDocumentType}>
                <SelectTrigger data-testid="select-document-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {documentTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Upload Areas */}
          <div className="space-y-4 mb-6">
            <div
              className={`border-2 border-dashed rounded-2xl p-8 text-center transition-colors ${
                dragOver 
                  ? "border-primary-pink bg-soft-pink/30" 
                  : "border-gray-300 bg-gray-50 hover:border-primary-pink hover:bg-soft-pink/10"
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="mx-auto text-gray-400 mb-4" size={32} />
              <h3 className="font-semibold mb-2">Upload Medical Documents</h3>
              <p className="text-gray-600 text-sm mb-4">
                JPG, PNG, PDF up to 10MB
              </p>
              <Button 
                className="bg-primary-pink text-white"
                disabled={uploadMutation.isPending}
                data-testid="button-choose-files"
              >
                {uploadMutation.isPending ? "Uploading..." : "Choose Files"}
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.pdf"
                onChange={(e) => handleFileSelect(e.target.files)}
                className="hidden"
                data-testid="input-file"
              />
              <p className="text-xs text-gray-500 mt-3">
                or drag and drop files here
              </p>
            </div>
          </div>

          {/* Upload Progress */}
          {uploadMutation.isPending && (
            <Card className="soft-shadow mb-6">
              <CardContent className="p-4">
                <div className="flex items-center space-x-3">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-pink"></div>
                  <span className="text-sm">Uploading document...</span>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Uploaded Documents */}
          {documents && documents.length > 0 && (
            <Card className="soft-shadow mb-6">
              <CardHeader>
                <CardTitle>Your Documents</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {documents.map((doc: Document) => (
                    <div 
                      key={doc.id} 
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-xl"
                    >
                      <div className="flex items-center space-x-3">
                        {getFileIcon(doc.fileType)}
                        <div>
                          <p className="font-medium text-sm" data-testid={`document-name-${doc.id}`}>
                            {doc.fileName}
                          </p>
                          <p className="text-gray-500 text-xs">
                            {formatFileSize(doc.fileSize)} • {doc.documentType.replace('_', ' ')}
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteMutation.mutate(doc.id)}
                        className="text-gray-400 hover:text-red-500 h-8 w-8"
                        disabled={deleteMutation.isPending}
                        data-testid={`button-delete-${doc.id}`}
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Empty State */}
          {(!documents || documents.length === 0) && !uploadMutation.isPending && (
            <div className="text-center py-8">
              <FileText className="mx-auto h-16 w-16 text-gray-400 mb-4" />
              <h3 className="text-lg font-semibold text-gray-600 mb-2">No Documents Yet</h3>
              <p className="text-gray-500 px-4 mb-6">
                Upload your medical documents to keep them organized and easily accessible.
              </p>
            </div>
          )}

          {/* Security Notice */}
          <Card className="bg-blue-50 border-blue-200 soft-shadow">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2 mb-2">
                <Lock className="text-blue-600" size={16} />
                <h4 className="font-semibold text-blue-900">Your documents are secure</h4>
              </div>
              <p className="text-sm text-blue-800">
                All uploads are encrypted and stored securely. Only you and your authorized healthcare providers can access them.
              </p>
            </CardContent>
          </Card>

          {/* Document Tips */}
          <Card className="soft-shadow mt-6">
            <CardHeader>
              <CardTitle className="text-lg">📋 Document Tips</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm text-gray-600">
                <p>• Take clear photos in good lighting</p>
                <p>• Ensure all text is readable</p>
                <p>• Include full document pages</p>
                <p>• Organize by document type</p>
                <p>• Keep originals in a safe place</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
