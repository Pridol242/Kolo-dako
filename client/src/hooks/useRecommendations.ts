import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { queryClient } from '@/lib/queryClient';
import { useAuth } from '@/contexts/AuthContext';
import type { RecommendationWithListing, UserInteractionSummary, UserPreferences } from '@shared/schema';

export function useRecommendations(userId?: string, limit = 10) {
  const { user, isGuest } = useAuth();
  const targetUserId = userId || user?.id;

  return useQuery({
    queryKey: ['/api/users', targetUserId, 'recommendations', { limit }],
    enabled: !isGuest && !!targetUserId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  }) as { 
    data: RecommendationWithListing[] | undefined;
    isLoading: boolean;
    error: any;
    refetch: () => void;
  };
}

export function useGenerateRecommendations() {
  const { user, isGuest } = useAuth();

  return useMutation({
    mutationFn: async () => {
      if (isGuest || !user?.id) throw new Error('User not authenticated');
      
      const response = await apiRequest('POST', `/api/users/${user.id}/recommendations/generate`);
      return response.json();
    },
    onSuccess: () => {
      // Invalidate recommendations to refresh the list
      if (user?.id) {
        queryClient.invalidateQueries({ 
          queryKey: ['/api/users', user.id, 'recommendations'] 
        });
      }
    },
  });
}

export function useMarkRecommendationShown() {
  return useMutation({
    mutationFn: async (recommendationId: string) => {
      const response = await apiRequest('POST', `/api/recommendations/${recommendationId}/mark-shown`);
      return response.json();
    },
    onSuccess: () => {
      // Optionally refresh recommendations
      queryClient.invalidateQueries({ 
        queryKey: ['/api/users'] 
      });
    },
  });
}

export function useUserInteractionSummary(userId?: string) {
  const { user, isGuest } = useAuth();
  const targetUserId = userId || user?.id;

  return useQuery({
    queryKey: ['/api/users', targetUserId, 'interaction-summary'],
    enabled: !isGuest && !!targetUserId,
    staleTime: 10 * 60 * 1000, // 10 minutes
  }) as { 
    data: UserInteractionSummary | undefined;
    isLoading: boolean;
    error: any;
  };
}

export function useUserPreferences(userId?: string) {
  const { user, isGuest } = useAuth();
  const targetUserId = userId || user?.id;

  return useQuery({
    queryKey: ['/api/users', targetUserId, 'preferences'],
    enabled: !isGuest && !!targetUserId,
    staleTime: 30 * 60 * 1000, // 30 minutes
  }) as { 
    data: UserPreferences | undefined;
    isLoading: boolean;
    error: any;
  };
}

export function useUpdateUserPreferences() {
  const { user, isGuest } = useAuth();

  return useMutation({
    mutationFn: async (preferences: Partial<UserPreferences>) => {
      if (isGuest || !user?.id) throw new Error('User not authenticated');
      
      const response = await apiRequest('PUT', `/api/users/${user.id}/preferences`, preferences);
      return response.json();
    },
    onSuccess: () => {
      // Invalidate preferences and recommendations
      if (user?.id) {
        queryClient.invalidateQueries({ 
          queryKey: ['/api/users', user.id, 'preferences'] 
        });
        queryClient.invalidateQueries({ 
          queryKey: ['/api/users', user.id, 'recommendations'] 
        });
      }
    },
  });
}