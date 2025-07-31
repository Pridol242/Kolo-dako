import { useState, useEffect, useRef } from 'react';
import { VideoWithUser } from '@shared/schema';
import { VideoCard } from './VideoCard';
import { DebugPanel } from './DebugPanel';
import { ArrowLeft, Search, Home, Heart, User, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MediaPlaybackProvider } from '@/contexts/MediaPlaybackContext';

// Mock data for demonstration - in real app this would come from API
const mockVideos: VideoWithUser[] = [
  {
    id: '1',
    userId: 'user1',
    title: 'Amazing apartment tour',
    description: 'Dancing to my favorite song! 💃 #dance #vibes #nyc',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=800&fit=crop',
    duration: 30,
    likesCount: 127,
    commentsCount: 43,
    sharesCount: 12,
    viewsCount: 1250,
    hashtags: ['apartment', 'rental', 'brooklyn'],
    isPublic: true,
    createdAt: new Date(),
    user: {
      id: 'user1',
      username: 'sarah_dance',
      password: '',
      displayName: 'Sarah',
      profilePicture: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80&h=80&fit=crop',
      location: 'New York',
      isVerified: false,
      followersCount: 1200,
      followingCount: 456,
      createdAt: new Date(),
    },
    isLiked: false,
    isSaved: false,
  },
  {
    id: '2',
    userId: 'user2',
    title: 'Luxury Manhattan apartment',
    description: 'Stunning 2BR apartment in Midtown! Available now 🏙️✨',
    videoUrl: 'https://www.learningcontainer.com/wp-content/uploads/2020/05/sample-mp4-file.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&h=800&fit=crop',
    duration: 45,
    likesCount: 892,
    commentsCount: 156,
    sharesCount: 89,
    viewsCount: 8500,
    hashtags: ['luxury', 'manhattan', 'available'],
    isPublic: true,
    createdAt: new Date(),
    user: {
      id: 'user2',
      username: 'luxury_living',
      password: '',
      displayName: 'Luxury Living',
      profilePicture: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80&h=80&fit=crop',
      location: 'Manhattan',
      isVerified: true,
      followersCount: 15000,
      followingCount: 234,
      createdAt: new Date(),
    },
    isLiked: true,
    isSaved: true,
  },
  {
    id: '3',
    userId: 'user3',
    title: 'Cozy Brooklyn home',
    description: 'Perfect for couples! Cozy 1BR with all amenities 🏠💕',
    videoUrl: 'https://samplelib.com/lib/preview/mp4/sample-5s.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=800&fit=crop',
    duration: 25,
    likesCount: 234,
    commentsCount: 67,
    sharesCount: 23,
    viewsCount: 2100,
    hashtags: ['cozy', 'couples', 'brooklyn'],
    isPublic: true,
    createdAt: new Date(),
    user: {
      id: 'user3',
      username: 'cozy_homes',
      password: '',
      displayName: 'Cozy Homes',
      profilePicture: 'https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=80&h=80&fit=crop',
      location: 'Brooklyn',
      isVerified: false,
      followersCount: 850,
      followingCount: 123,
      createdAt: new Date(),
    },
    isLiked: false,
    isSaved: false,
  },
];

export function VideoFeed() {
  const [videos] = useState<VideoWithUser[]>(mockVideos);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [scrollSpeed, setScrollSpeed] = useState<'slow' | 'normal' | 'fast'>('normal');
  const feedRef = useRef<HTMLDivElement>(null);
  const scrollTimeoutRef = useRef<NodeJS.Timeout>();

  const currentVideo = videos[currentVideoIndex];

  // Track scroll events to detect current video and scroll speed
  useEffect(() => {
    const feedElement = feedRef.current;
    if (!feedElement) return;

    let lastScrollTop = 0;
    let lastScrollTime = Date.now();

    const handleScroll = () => {
      const scrollTop = feedElement.scrollTop;
      const videoHeight = window.innerHeight;
      const newVideoIndex = Math.round(scrollTop / videoHeight);
      
      // Calculate scroll speed
      const now = Date.now();
      const timeDiff = now - lastScrollTime;
      const scrollDiff = Math.abs(scrollTop - lastScrollTop);
      
      if (timeDiff > 0) {
        const speed = scrollDiff / timeDiff; // pixels per ms
        if (speed > 2) {
          setScrollSpeed('fast');
        } else if (speed < 0.5) {
          setScrollSpeed('slow');
        } else {
          setScrollSpeed('normal');
        }
      }
      
      lastScrollTop = scrollTop;
      lastScrollTime = now;

      if (newVideoIndex !== currentVideoIndex && newVideoIndex >= 0 && newVideoIndex < videos.length) {
        setCurrentVideoIndex(newVideoIndex);
      }

      // Reset scroll speed after no scrolling
      clearTimeout(scrollTimeoutRef.current);
      scrollTimeoutRef.current = setTimeout(() => {
        setScrollSpeed('normal');
      }, 500);
    };

    feedElement.addEventListener('scroll', handleScroll, { passive: true });
    
    return () => {
      feedElement.removeEventListener('scroll', handleScroll);
      clearTimeout(scrollTimeoutRef.current);
    };
  }, [currentVideoIndex, videos.length]);

  const handleLike = (videoId: string) => {
    console.log('Like video:', videoId);
    // TODO: Implement like functionality
  };

  const handleComment = (videoId: string) => {
    console.log('Comment on video:', videoId);
    // TODO: Open comments modal
  };

  const handleShare = (videoId: string) => {
    console.log('Share video:', videoId);
    // TODO: Implement share functionality
  };

  const handleSave = (videoId: string) => {
    console.log('Save video:', videoId);
    // TODO: Implement save functionality
  };

  const handleFollow = (userId: string) => {
    console.log('Follow user:', userId);
    // TODO: Implement follow functionality
  };

  return (
    <MediaPlaybackProvider>
      <div className="bg-dark-custom text-white overflow-hidden h-screen">
        {/* Header */}
        <header className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-b from-black/80 to-transparent p-4 md:p-6">
          <div className="flex items-center justify-between max-w-sm mx-auto md:max-w-md">
            <Button variant="ghost" size="sm" className="text-white/80 hover:text-white">
              <ArrowLeft className="w-6 h-6" />
            </Button>
            <h1 className="text-lg font-semibold text-white">Video Feed</h1>
            <Button variant="ghost" size="sm" className="text-white/80 hover:text-white">
              <Search className="w-6 h-6" />
            </Button>
          </div>
        </header>

        {/* Video Feed Container */}
        <main 
          ref={feedRef}
          className="video-feed h-screen overflow-y-scroll"
        >
          {videos.map((video, index) => (
            <VideoCard
              key={video.id}
              video={video}
              onLike={handleLike}
              onComment={handleComment}
              onShare={handleShare}
              onSave={handleSave}
              onFollow={handleFollow}
            />
          ))}
        </main>

        {/* Bottom Navigation */}
        <nav className="fixed bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-4 z-40">
          <div className="flex items-center justify-center space-x-8 max-w-sm mx-auto">
            <Button variant="ghost" size="sm" className="text-white/60 hover:text-white">
              <Home className="w-6 h-6" />
            </Button>
            <Button variant="ghost" size="sm" className="text-white/60 hover:text-white">
              <Search className="w-6 h-6" />
            </Button>
            <Button variant="ghost" size="sm" className="text-white">
              <Play className="w-6 h-6" />
            </Button>
            <Button variant="ghost" size="sm" className="text-white/60 hover:text-white">
              <Heart className="w-6 h-6" />
            </Button>
            <Button variant="ghost" size="sm" className="text-white/60 hover:text-white">
              <User className="w-6 h-6" />
            </Button>
          </div>
        </nav>

        {/* Debug Panel */}
        <DebugPanel
          currentVideoId={currentVideo?.id}
          scrollSpeed={scrollSpeed}
        />
      </div>
    </MediaPlaybackProvider>
  );
}
