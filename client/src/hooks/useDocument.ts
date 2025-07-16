import { useCallback } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import type { Document, DocumentTemplate } from '@shared/schema';

export interface GenerateDocumentRequest {
  templateId: string;
  sessionId: string;
  userId: string;
  userResponses: Record<string, string>;
}

export interface ExportDocumentRequest {
  documentId: string;
  format: 'pdf' | 'notion' | 'html';
  title?: string;
  author?: string;
}

export const useDocuments = (userId: string) => {
  const queryClient = useQueryClient();

  const { data: documents = [], isLoading } = useQuery({
    queryKey: [`/api/documents/${userId}`],
    enabled: !!userId,
  });

  const generateDocumentMutation = useMutation({
    mutationFn: async (request: GenerateDocumentRequest) => {
      return await apiRequest('/api/documents/generate', {
        method: 'POST',
        body: JSON.stringify(request),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/documents/${userId}`] });
    },
  });

  const generateDocument = useCallback(
    (request: GenerateDocumentRequest) => {
      return generateDocumentMutation.mutate(request);
    },
    [generateDocumentMutation]
  );

  return {
    documents,
    isLoading,
    generateDocument,
    isGenerating: generateDocumentMutation.isPending,
    generationError: generateDocumentMutation.error,
  };
};

export const useDocumentDetail = (documentId: string) => {
  const { data: document, isLoading } = useQuery({
    queryKey: [`/api/documents/${documentId}/detail`],
    enabled: !!documentId,
  });

  return {
    document,
    isLoading,
  };
};

export const useDocumentExport = () => {
  const exportMutation = useMutation({
    mutationFn: async (request: ExportDocumentRequest) => {
      const response = await fetch(`/api/documents/${request.documentId}/export`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        throw new Error(`Export failed: ${response.statusText}`);
      }

      if (request.format === 'pdf') {
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${request.title || 'document'}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        return { success: true };
      } else if (request.format === 'html') {
        const html = await response.text();
        const blob = new Blob([html], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${request.title || 'document'}.html`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        return { success: true };
      } else {
        return await response.json();
      }
    },
  });

  const exportDocument = useCallback(
    (request: ExportDocumentRequest) => {
      return exportMutation.mutate(request);
    },
    [exportMutation]
  );

  return {
    exportDocument,
    isExporting: exportMutation.isPending,
    exportError: exportMutation.error,
  };
};

export const useDocumentTemplates = () => {
  const { data: templates = [], isLoading } = useQuery({
    queryKey: ['/api/templates'],
  });

  return {
    templates,
    isLoading,
  };
};

export const useDocumentTemplate = (templateId: string) => {
  const { data: template, isLoading } = useQuery({
    queryKey: [`/api/templates/${templateId}`],
    enabled: !!templateId,
  });

  return {
    template,
    isLoading,
  };
};