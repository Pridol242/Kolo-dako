import { forwardRef } from 'react';
import { Play, Pause } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useVideoPlayer } from '@/hooks/useVideoPlayer';
import { cn } from '@/lib/utils';

interface VideoPlayerProps {
  videoId: string;
  videoUrl: string;
  thumbnailUrl?: string;
  className?: string;
  autoPlay?: boolean;
  autoResume?: boolean;
  muted?: boolean;
  loop?: boolean;
  showControls?: boolean;
  onPlayStateChange?: (isPlaying: boolean) => void;
}

export const VideoPlayer = forwardRef<HTMLDivElement, VideoPlayerProps>(({
  videoId,
  videoUrl,
  thumbnailUrl,
  className,
  autoPlay = true,
  autoResume = true,
  muted = true,
  loop = true,
  showControls = true,
  onPlayStateChange,
}, ref) => {
  const {
    videoRef,
    containerRef,
    isPlaying,
    isLoading,
    hasError,
    progress,
    isIntersecting,
    togglePlay,
    eventHandlers,
  } = useVideoPlayer({
    videoId,
    autoPlay,
    autoResume,
    intersectionThreshold: 0.5,
  });

  // Merge refs
  const mergedRef = (node: HTMLDivElement) => {
    containerRef.current = node;
    if (typeof ref === 'function') {
      ref(node);
    } else if (ref) {
      ref.current = node;
    }
  };

  return (
    <div 
      ref={mergedRef}
      className={cn("relative w-full h-full overflow-hidden", className)}
    >
      {/* Video Element */}
      <video
        ref={videoRef}
        className="absolute inset-0 w-full h-full object-cover"
        src={videoUrl}
        poster={thumbnailUrl}
        muted={muted}
        loop={loop}
        playsInline
        preload="metadata"
        {...eventHandlers}
      />

      {/* Loading State */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
          <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* Error State - Shows a colorful placeholder */}
      {hasError && (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-blue-500 via-purple-600 to-pink-500">
          <div className="text-center text-white p-8">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <div className="text-2xl">🏠</div>
            </div>
            <h3 className="text-lg font-semibold mb-2">Property Video</h3>
            <p className="text-sm opacity-90">Demo placeholder for rental content</p>
          </div>
        </div>
      )}

      {/* Play/Pause Overlay */}
      {showControls && !isLoading && !hasError && (
        <div className="play-pause-overlay absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer">
          <Button
            variant="ghost"
            size="lg"
            className="bg-black/50 hover:bg-black/70 rounded-full p-4 backdrop-blur-sm transition-all duration-200"
            onClick={togglePlay}
          >
            {isPlaying ? (
              <Pause className="w-8 h-8 text-white" />
            ) : (
              <Play className="w-8 h-8 text-white ml-1" />
            )}
          </Button>
        </div>
      )}

      {/* Progress Bar */}
      {showControls && !isLoading && !hasError && (
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20">
          <div 
            className="video-progress h-full bg-white transition-all duration-100"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </div>
  );
});

VideoPlayer.displayName = 'VideoPlayer';
