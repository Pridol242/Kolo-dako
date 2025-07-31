import { VideoWithUser } from '@shared/schema';
import { VideoPlayer } from './VideoPlayer';
import { EngagementButtons } from './EngagementButtons';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface VideoCardProps {
  video: VideoWithUser;
  onLike?: (videoId: string) => void;
  onComment?: (videoId: string) => void;
  onShare?: (videoId: string) => void;
  onSave?: (videoId: string) => void;
  onFollow?: (userId: string) => void;
}

export function VideoCard({
  video,
  onLike,
  onComment,
  onShare,
  onSave,
  onFollow,
}: VideoCardProps) {
  const handleHashtagClick = (hashtag: string) => {
    // Navigate to hashtag feed or search
    console.log('Navigate to hashtag:', hashtag);
  };

  return (
    <article className="video-container relative h-screen w-full bg-secondary flex-shrink-0">
      {/* Video Background */}
      <VideoPlayer
        videoId={video.id}
        videoUrl={video.videoUrl}
        thumbnailUrl={video.thumbnailUrl || undefined}
        className="absolute inset-0"
        autoPlay={true}
        autoResume={true}
        muted={true}
        loop={true}
      />
      
      {/* Video Controls Overlay */}
      <div className="video-controls absolute bottom-0 left-0 right-0 p-6">
        <div className="flex items-end justify-between">
          
          {/* Left: User Info & Caption */}
          <div className="flex-1 pr-4 max-w-[70%]">
            {/* User Profile */}
            <div className="flex items-center mb-3">
              <Avatar className="w-10 h-10 border-2 border-white mr-3">
                <AvatarImage 
                  src={video.user.profilePicture || undefined} 
                  alt={video.user.displayName || video.user.username}
                />
                <AvatarFallback className="bg-gray-600 text-white">
                  {(video.user.displayName || video.user.username).charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-white truncate">
                  @{video.user.username}
                </h3>
                {video.user.location && (
                  <p className="text-white/80 text-sm truncate">{video.user.location}</p>
                )}
              </div>
              <Button
                variant="outline"
                size="sm"
                className="ml-3 bg-video-accent hover:bg-video-accent/80 text-white border-none px-4 py-1 rounded-full text-sm font-medium"
                onClick={() => onFollow?.(video.user.id)}
              >
                Follow
              </Button>
            </div>
            
            {/* Caption */}
            {(video.description || video.title) && (
              <p className="text-white text-sm mb-2 line-clamp-2">
                {video.description || video.title}
              </p>
            )}
            
            {/* Hashtags */}
            {video.hashtags && video.hashtags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {video.hashtags.slice(0, 3).map((hashtag, index) => (
                  <button
                    key={index}
                    className="text-video-accent text-sm hover:underline"
                    onClick={() => handleHashtagClick(hashtag)}
                  >
                    #{hashtag}
                  </button>
                ))}
                {video.hashtags.length > 3 && (
                  <span className="text-white/60 text-sm">
                    +{video.hashtags.length - 3} more
                  </span>
                )}
              </div>
            )}
          </div>
          
          {/* Right: Engagement Buttons */}
          <EngagementButtons
            videoId={video.id}
            likesCount={video.likesCount || 0}
            commentsCount={video.commentsCount || 0}
            sharesCount={video.sharesCount || undefined}
            isLiked={video.isLiked}
            isSaved={video.isSaved}
            onLike={onLike}
            onComment={onComment}
            onShare={onShare}
            onSave={onSave}
          />
        </div>
      </div>
    </article>
  );
}
