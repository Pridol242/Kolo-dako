import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';

interface MediaPlaybackState {
  currentPlayingId: string | null;
  isPlaying: boolean;
  volume: number;
  isMuted: boolean;
}

interface MediaPlaybackContextType extends MediaPlaybackState {
  playVideo: (videoId: string) => void;
  pauseVideo: (videoId?: string) => void;
  stopAllVideos: () => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  isVideoPlaying: (videoId: string) => boolean;
}

const MediaPlaybackContext = createContext<MediaPlaybackContextType | undefined>(undefined);

interface MediaPlaybackProviderProps {
  children: ReactNode;
}

export function MediaPlaybackProvider({ children }: MediaPlaybackProviderProps) {
  const [state, setState] = useState<MediaPlaybackState>({
    currentPlayingId: null,
    isPlaying: false,
    volume: 1,
    isMuted: false,
  });

  const playVideo = useCallback((videoId: string) => {
    setState(prev => ({
      ...prev,
      currentPlayingId: videoId,
      isPlaying: true,
    }));
  }, []);

  const pauseVideo = useCallback((videoId?: string) => {
    setState(prev => {
      // If no videoId specified, pause current playing video
      // If videoId specified, only pause if it's the currently playing video
      if (!videoId || prev.currentPlayingId === videoId) {
        return {
          ...prev,
          isPlaying: false,
        };
      }
      return prev;
    });
  }, []);

  const stopAllVideos = useCallback(() => {
    setState(prev => ({
      ...prev,
      currentPlayingId: null,
      isPlaying: false,
    }));
  }, []);

  const setVolume = useCallback((volume: number) => {
    setState(prev => ({
      ...prev,
      volume: Math.max(0, Math.min(1, volume)),
    }));
  }, []);

  const toggleMute = useCallback(() => {
    setState(prev => ({
      ...prev,
      isMuted: !prev.isMuted,
    }));
  }, []);

  const isVideoPlaying = useCallback((videoId: string) => {
    return state.currentPlayingId === videoId && state.isPlaying;
  }, [state.currentPlayingId, state.isPlaying]);

  const contextValue: MediaPlaybackContextType = {
    ...state,
    playVideo,
    pauseVideo,
    stopAllVideos,
    setVolume,
    toggleMute,
    isVideoPlaying,
  };

  return (
    <MediaPlaybackContext.Provider value={contextValue}>
      {children}
    </MediaPlaybackContext.Provider>
  );
}

export function useMediaPlayback() {
  const context = useContext(MediaPlaybackContext);
  if (context === undefined) {
    throw new Error('useMediaPlayback must be used within a MediaPlaybackProvider');
  }
  return context;
}
