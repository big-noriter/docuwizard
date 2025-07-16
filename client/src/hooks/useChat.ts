import { useState, useCallback } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import type { ChatMessage, ChatSession } from '@shared/schema';

export interface ChatResponse {
  message: ChatMessage;
  templateSuggestion?: string;
  nextQuestions?: string[];
  needsSearch?: boolean;
  needsDiagram?: boolean;
}

export interface SendMessageRequest {
  sessionId: string;
  message: string;
}

export const useChat = (sessionId: string) => {
  const queryClient = useQueryClient();
  const [isTyping, setIsTyping] = useState(false);

  // 채팅 메시지 조회
  const { data: messages = [], isLoading } = useQuery({
    queryKey: [`/api/chat/sessions/${sessionId}/messages`],
    enabled: !!sessionId,
  });

  // 메시지 전송
  const sendMessageMutation = useMutation({
    mutationFn: async ({ sessionId, message }: SendMessageRequest): Promise<ChatResponse> => {
      setIsTyping(true);
      const response = await apiRequest('/api/chat/message', {
        method: 'POST',
        body: JSON.stringify({ sessionId, message }),
      });
      setIsTyping(false);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/chat/sessions/${sessionId}/messages`] });
    },
    onError: () => {
      setIsTyping(false);
    },
  });

  const sendMessage = useCallback(
    (message: string) => {
      if (!sessionId || !message.trim()) return;
      return sendMessageMutation.mutate({ sessionId, message });
    },
    [sessionId, sendMessageMutation]
  );

  return {
    messages,
    isLoading,
    isTyping,
    sendMessage,
    isError: sendMessageMutation.isError,
    error: sendMessageMutation.error,
  };
};

// 채팅 세션 관리
export const useChatSessions = (userId: string) => {
  const queryClient = useQueryClient();

  const { data: sessions = [], isLoading } = useQuery({
    queryKey: [`/api/chat/sessions/${userId}`],
    enabled: !!userId,
  });

  const createSessionMutation = useMutation({
    mutationFn: async (sessionData: { userId: string; title: string }) => {
      return await apiRequest('/api/chat/sessions', {
        method: 'POST',
        body: JSON.stringify(sessionData),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/chat/sessions/${userId}`] });
    },
  });

  const createSession = useCallback(
    (title: string) => {
      if (!userId) return;
      return createSessionMutation.mutate({ userId, title });
    },
    [userId, createSessionMutation]
  );

  return {
    sessions,
    isLoading,
    createSession,
    isCreating: createSessionMutation.isPending,
  };
};