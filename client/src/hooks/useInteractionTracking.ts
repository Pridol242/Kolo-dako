import { useEffect, useCallback } from 'react';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useAuth } from '@/contexts/AuthContext';

export interface InteractionData {
  listingId: string;
  interactionType: 'view' | 'like' | 'share' | 'save' | 'comment' | 'contact';
  duration?: number; // in seconds
  scrollDepth?: number; // percentage (0-100)
}

export function useInteractionTracking() {
  const { user, isGuest } = useAuth();

  const recordInteractionMutation = useMutation({
    mutationFn: async (interaction: InteractionData) => {
      if (isGuest || !user) return null;
      
      return apiRequest('POST', '/api/interactions', interaction);
    },
    onError: (error) => {
      console.warn('Failed to record interaction:', error);
    },
  });

  const recordInteraction = useCallback(
    (interaction: InteractionData) => {
      if (isGuest || !user) return;
      recordInteractionMutation.mutate(interaction);
    },
    [isGuest, user, recordInteractionMutation]
  );

  // Record view interaction with duration and scroll tracking
  const recordViewInteraction = useCallback(
    (listingId: string) => {
      if (isGuest || !user) return;

      let startTime = Date.now();
      let maxScrollDepth = 0;

      const updateScrollDepth = () => {
        const scrolled = window.scrollY;
        const windowHeight = window.innerHeight;
        const documentHeight = document.documentElement.scrollHeight;
        const scrollDepth = Math.min(100, Math.round((scrolled + windowHeight) / documentHeight * 100));
        maxScrollDepth = Math.max(maxScrollDepth, scrollDepth);
      };

      const handleScroll = () => updateScrollDepth();
      window.addEventListener('scroll', handleScroll);
      updateScrollDepth(); // Initial scroll depth

      // Record interaction when component unmounts or user navigates away
      return () => {
        const duration = Math.round((Date.now() - startTime) / 1000);
        window.removeEventListener('scroll', handleScroll);
        
        recordInteraction({
          listingId,
          interactionType: 'view',
          duration: Math.max(1, duration), // At least 1 second
          scrollDepth: maxScrollDepth,
        });
      };
    },
    [isGuest, user, recordInteraction]
  );

  // Quick interaction without duration/scroll tracking
  const recordQuickInteraction = useCallback(
    (listingId: string, type: Exclude<InteractionData['interactionType'], 'view'>) => {
      recordInteraction({
        listingId,
        interactionType: type,
      });
    },
    [recordInteraction]
  );

  return {
    recordInteraction,
    recordViewInteraction,
    recordQuickInteraction,
    isRecording: recordInteractionMutation.isPending,
  };
}