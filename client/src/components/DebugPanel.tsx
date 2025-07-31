import { useMediaPlayback } from '@/contexts/MediaPlaybackContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface DebugPanelProps {
  currentVideoId?: string;
  isIntersecting?: boolean;
  intersectionRatio?: number;
  scrollSpeed?: 'slow' | 'normal' | 'fast';
}

export function DebugPanel({
  currentVideoId,
  isIntersecting = false,
  intersectionRatio = 0,
  scrollSpeed = 'normal',
}: DebugPanelProps) {
  const { currentPlayingId, isPlaying } = useMediaPlayback();

  return (
    <Card className="fixed top-4 left-4 bg-black/80 backdrop-blur-sm border-white/10 text-white z-50 max-w-xs">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold text-video-success">
          Debug: Auto-Pause System
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-xs font-mono">
        <div className="flex justify-between items-center">
          <span className="text-white/70">Current Video:</span>
          <Badge variant="secondary" className="bg-white/10 text-white">
            {currentVideoId ? `Video ${currentVideoId.slice(-4)}` : 'None'}
          </Badge>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-white/70">Playing:</span>
          <Badge 
            variant={isPlaying ? "default" : "secondary"} 
            className={isPlaying ? "bg-video-success text-black" : "bg-red-500 text-white"}
          >
            {isPlaying ? 'Yes' : 'No'}
          </Badge>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-white/70">Intersection:</span>
          <Badge 
            variant={isIntersecting ? "default" : "secondary"} 
            className={isIntersecting ? "bg-video-success text-black" : "bg-red-500 text-white"}
          >
            {isIntersecting ? 'Visible' : 'Hidden'}
          </Badge>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-white/70">Ratio:</span>
          <span className="text-white">
            {(intersectionRatio * 100).toFixed(0)}%
          </span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-white/70">Auto-Resume:</span>
          <Badge variant="default" className="bg-video-accent text-white">
            Enabled
          </Badge>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-white/70">Scroll Speed:</span>
          <Badge 
            variant="secondary" 
            className={`text-white ${
              scrollSpeed === 'fast' ? 'bg-red-500' : 
              scrollSpeed === 'slow' ? 'bg-green-500' : 
              'bg-yellow-500'
            }`}
          >
            {scrollSpeed.charAt(0).toUpperCase() + scrollSpeed.slice(1)}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}
