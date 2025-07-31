import { useState } from 'react';
import { Heart, MessageCircle, Share, Bookmark } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface EngagementButtonsProps {
  videoId: string;
  likesCount: number;
  commentsCount: number;
  sharesCount?: number;
  isLiked?: boolean;
  isSaved?: boolean;
  onLike?: (videoId: string) => void;
  onComment?: (videoId: string) => void;
  onShare?: (videoId: string) => void;
  onSave?: (videoId: string) => void;
}

export function EngagementButtons({
  videoId,
  likesCount,
  commentsCount,
  sharesCount,
  isLiked = false,
  isSaved = false,
  onLike,
  onComment,
  onShare,
  onSave,
}: EngagementButtonsProps) {
  const [localIsLiked, setLocalIsLiked] = useState(isLiked);
  const [localIsSaved, setLocalIsSaved] = useState(isSaved);
  const [likeAnimation, setLikeAnimation] = useState(false);

  const handleLike = () => {
    setLocalIsLiked(!localIsLiked);
    setLikeAnimation(true);
    setTimeout(() => setLikeAnimation(false), 300);
    onLike?.(videoId);
  };

  const handleSave = () => {
    setLocalIsSaved(!localIsSaved);
    onSave?.(videoId);
  };

  return (
    <div className="flex flex-col items-center space-y-6">
      {/* Like Button */}
      <Button
        variant="ghost"
        size="sm"
        className="engagement-button rounded-full p-3 text-center flex flex-col items-center hover:bg-white/20 transition-all duration-200"
        onClick={handleLike}
      >
        <Heart 
          className={cn(
            "w-6 h-6 mb-1 transition-all duration-200",
            localIsLiked ? "fill-video-accent text-video-accent" : "text-white",
            likeAnimation && "like-animation"
          )} 
        />
        <span className="text-white text-xs font-medium">
          {likesCount + (localIsLiked && !isLiked ? 1 : 0) - (!localIsLiked && isLiked ? 1 : 0)}
        </span>
      </Button>
      
      {/* Comment Button */}
      <Button
        variant="ghost"
        size="sm"
        className="engagement-button rounded-full p-3 text-center flex flex-col items-center hover:bg-white/20 transition-all duration-200"
        onClick={() => onComment?.(videoId)}
      >
        <MessageCircle className="w-6 h-6 mb-1 text-white" />
        <span className="text-white text-xs font-medium">{commentsCount}</span>
      </Button>
      
      {/* Share Button */}
      <Button
        variant="ghost"
        size="sm"
        className="engagement-button rounded-full p-3 text-center flex flex-col items-center hover:bg-white/20 transition-all duration-200"
        onClick={() => onShare?.(videoId)}
      >
        <Share className="w-6 h-6 mb-1 text-white" />
        <span className="text-white text-xs font-medium">Share</span>
      </Button>
      
      {/* Save Button */}
      <Button
        variant="ghost"
        size="sm"
        className="engagement-button rounded-full p-3 text-center flex flex-col items-center hover:bg-white/20 transition-all duration-200"
        onClick={handleSave}
      >
        <Bookmark 
          className={cn(
            "w-6 h-6 mb-1 transition-colors duration-200",
            localIsSaved ? "fill-video-success text-video-success" : "text-white"
          )} 
        />
      </Button>
    </div>
  );
}
