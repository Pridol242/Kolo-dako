import { ListingWithUser } from '@shared/schema';
import { VideoPlayer } from './VideoPlayer';
import { EngagementButtons } from './EngagementButtons';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface ListingCardProps {
  listing: ListingWithUser;
  onLike?: (listingId: string) => void;
  onComment?: (listingId: string) => void;
  onShare?: (listingId: string) => void;
  onSave?: (listingId: string) => void;
  onFollow?: (userId: string) => void;
}

export function ListingCard({
  listing,
  onLike,
  onComment,
  onShare,
  onSave,
  onFollow,
}: ListingCardProps) {
  const handleHashtagClick = (hashtag: string) => {
    // Navigate to hashtag feed or search
    console.log('Navigate to hashtag:', hashtag);
  };

  return (
    <article className="video-container relative h-screen w-full bg-secondary flex-shrink-0">
      {/* Video/Image Background */}
      {listing.videos && listing.videos.length > 0 ? (
        <VideoPlayer
          videoId={listing.id}
          videoUrl={listing.videos[0]}
          thumbnailUrl={listing.images && listing.images.length > 0 ? listing.images[0] : undefined}
          className="absolute inset-0"
          autoPlay={true}
          autoResume={true}
          muted={true}
          loop={true}
        />
      ) : listing.images && listing.images.length > 0 ? (
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${listing.images[0]})` }}
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500 via-purple-600 to-pink-500 flex items-center justify-center">
          <div className="text-center text-white p-8">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <div className="text-2xl">🏠</div>
            </div>
            <h3 className="text-lg font-semibold mb-2">Property Listing</h3>
            <p className="text-sm opacity-90">No media available</p>
          </div>
        </div>
      )}
      
      {/* Video Controls Overlay */}
      <div className="video-controls absolute bottom-0 left-0 right-0 p-6">
        <div className="flex items-end justify-between">
          
          {/* Left: User Info & Caption */}
          <div className="flex-1 pr-4 max-w-[70%]">
            {/* User Profile */}
            <div className="flex items-center mb-3">
              <Avatar className="w-10 h-10 border-2 border-white mr-3">
                <AvatarImage 
                  src={listing.user.profilePicture || undefined} 
                  alt={listing.user.displayName || listing.user.username}
                />
                <AvatarFallback className="bg-gray-600 text-white">
                  {(listing.user.displayName || listing.user.username).charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-white truncate">
                  @{listing.user.username}
                </h3>
                {listing.user.location && (
                  <p className="text-white/80 text-sm truncate">{listing.user.location}</p>
                )}
              </div>
              <Button
                variant="outline"
                size="sm"
                className="ml-3 bg-video-accent hover:bg-video-accent/80 text-white border-none px-4 py-1 rounded-full text-sm font-medium"
                onClick={() => onFollow?.(listing.user.id)}
              >
                Follow
              </Button>
            </div>
            
            {/* Title & Description */}
            <div className="mb-2">
              <h2 className="text-white font-semibold text-lg mb-1 line-clamp-1">
                {listing.title}
              </h2>
              {listing.description && (
                <p className="text-white/90 text-sm mb-2 line-clamp-2">
                  {listing.description}
                </p>
              )}
            </div>

            {/* Property Details */}
            <div className="flex items-center gap-4 text-white/80 text-sm mb-2">
              {listing.price && (
                <span className="font-semibold text-video-success">
                  ${listing.price}/mois
                </span>
              )}
              {listing.bedrooms && (
                <span>{listing.bedrooms} ch</span>
              )}
              {listing.bathrooms && (
                <span>{listing.bathrooms} sdb</span>
              )}
              {listing.area && (
                <span>{listing.area}m²</span>
              )}
            </div>
            
            {/* Hashtags */}
            {listing.hashtags && listing.hashtags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {listing.hashtags.slice(0, 3).map((hashtag, index) => (
                  <button
                    key={index}
                    className="text-video-accent text-sm hover:underline"
                    onClick={() => handleHashtagClick(hashtag)}
                  >
                    #{hashtag}
                  </button>
                ))}
                {listing.hashtags.length > 3 && (
                  <span className="text-white/60 text-sm">
                    +{listing.hashtags.length - 3} more
                  </span>
                )}
              </div>
            )}
          </div>
          
          {/* Right: Engagement Buttons */}
          <EngagementButtons
            videoId={listing.id}
            likesCount={listing.likesCount || 0}
            commentsCount={listing.commentsCount || 0}
            sharesCount={listing.sharesCount || undefined}
            isLiked={listing.isLiked}
            isSaved={listing.isSaved}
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
