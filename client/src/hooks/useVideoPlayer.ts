import { useEffect, useRef, useState, useCallback } from 'react';
import { useMediaPlayback } from '@/contexts/MediaPlaybackContext';
import { useIntersectionObserver } from './useIntersectionObserver';

interface UseVideoPlayerOptions {
  videoId: string;
  autoPlay?: boolean;
  autoResume?: boolean;
  intersectionThreshold?: number;
}

export function useVideoPlayer({
  videoId,
  autoPlay = true,
  autoResume = true,
  intersectionThreshold = 0.5,
}: UseVideoPlayerOptions) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [hasError, setHasError] = useState(false);

  const { playVideo, pauseVideo, isVideoPlaying, volume, isMuted } = useMediaPlayback();
  
  const { ref: containerRef, isIntersecting, intersectionRatio } = useIntersectionObserver({
    threshold: intersectionThreshold,
    rootMargin: '-10% 0px -10% 0px', // Only trigger when video is well within viewport
  });

  const isPlaying = isVideoPlaying(videoId);

  // Handle intersection changes for auto-pause/resume
  useEffect(() => {
    if (!autoPlay) return;

    if (isIntersecting && intersectionRatio >= intersectionThreshold) {
      // Video is sufficiently visible, play it
      if (!isPlaying) {
        playVideo(videoId);
      }
    } else if (isPlaying) {
      // Video is not sufficiently visible and is currently playing, pause it
      pauseVideo(videoId);
    }
  }, [isIntersecting, intersectionRatio, intersectionThreshold, isPlaying, videoId, playVideo, pauseVideo, autoPlay]);

  // Control actual video element playback
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isPlaying) {
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch((error) => {
          console.warn('Video playback issue, showing placeholder:', error);
          setHasError(true);
        });
      }
    } else {
      video.pause();
    }
  }, [isPlaying]);

  // Handle volume and mute
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.volume = volume;
    video.muted = isMuted;
  }, [volume, isMuted]);

  // Video event handlers
  const handleLoadStart = useCallback(() => {
    setIsLoading(true);
    setHasError(false);
  }, []);

  const handleCanPlayThrough = useCallback(() => {
    setIsLoading(false);
  }, []);

  const handleLoadedMetadata = useCallback(() => {
    const video = videoRef.current;
    if (video) {
      setDuration(video.duration);
    }
  }, []);

  const handleTimeUpdate = useCallback(() => {
    const video = videoRef.current;
    if (video && video.duration) {
      const current = video.currentTime;
      const progressPercent = (current / video.duration) * 100;
      setCurrentTime(current);
      setProgress(progressPercent);
    }
  }, []);

  const handleError = useCallback(() => {
    setHasError(true);
    setIsLoading(false);
  }, []);

  const handleEnded = useCallback(() => {
    pauseVideo(videoId);
    setProgress(0);
    setCurrentTime(0);
  }, [pauseVideo, videoId]);

  // Manual controls
  const togglePlay = useCallback(() => {
    if (isPlaying) {
      pauseVideo(videoId);
    } else {
      playVideo(videoId);
    }
  }, [isPlaying, pauseVideo, playVideo, videoId]);

  const seekTo = useCallback((time: number) => {
    const video = videoRef.current;
    if (video) {
      video.currentTime = Math.max(0, Math.min(time, video.duration || 0));
    }
  }, []);

  const seekToPercent = useCallback((percent: number) => {
    const video = videoRef.current;
    if (video && video.duration) {
      const time = (percent / 100) * video.duration;
      seekTo(time);
    }
  }, [seekTo]);

  return {
    videoRef,
    containerRef,
    isPlaying,
    isLoading,
    hasError,
    progress,
    duration,
    currentTime,
    isIntersecting,
    intersectionRatio,
    togglePlay,
    seekTo,
    seekToPercent,
    eventHandlers: {
      onLoadStart: handleLoadStart,
      onCanPlayThrough: handleCanPlayThrough,
      onLoadedMetadata: handleLoadedMetadata,
      onTimeUpdate: handleTimeUpdate,
      onError: handleError,
      onEnded: handleEnded,
    },
  };
}
