import { useState, useEffect, useRef } from 'react';
import { ListingWithUser } from '@shared/schema';
import { ListingCard } from './VideoCard';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DebugPanel } from './DebugPanel';
import { ArrowLeft, Search, Home, Heart, User, Play, MessageCircle, LogOut } from 'lucide-react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { MediaPlaybackProvider } from '@/contexts/MediaPlaybackContext';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

// API request helper
const apiRequest = async (url: string, options?: RequestInit) => {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'x-user-id': 'user1', // Simulate current user
      ...options?.headers,
    },
  });
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  return response.json();
};

export function VideoFeed() {
  const [, setLocation] = useLocation();
  const [currentListingIndex, setCurrentListingIndex] = useState(0);
  const [scrollSpeed, setScrollSpeed] = useState<'slow' | 'normal' | 'fast'>('normal');
  const feedRef = useRef<HTMLDivElement>(null);
  const scrollTimeoutRef = useRef<NodeJS.Timeout>();
  const queryClient = useQueryClient();
  const { isAuthenticated, isGuest, user, logout } = useAuth();
  const { toast } = useToast();

  // Fetch listings
  const { data: listings = [], isLoading } = useQuery({
    queryKey: ['/api/listings'],
    queryFn: () => apiRequest('/api/listings'),
  });

  const currentListing = listings[currentListingIndex];

  // Check authentication for interactions
  const requireAuth = (action: string) => {
    if (isGuest) {
      toast({
        title: "Connexion requise",
        description: "Connectez-vous pour interagir avec les annonces",
        variant: "destructive",
      });
      return false;
    }
    return true;
  };

  // Mutations for interactions
  const likeMutation = useMutation({
    mutationFn: (listingId: string) => {
      if (!requireAuth('like')) return Promise.reject('Authentication required');
      return apiRequest(`/api/listings/${listingId}/like`, { method: 'POST' });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/listings'] });
    },
  });

  const favoriteMutation = useMutation({
    mutationFn: (listingId: string) => {
      if (!requireAuth('favorite')) return Promise.reject('Authentication required');
      return apiRequest(`/api/listings/${listingId}/favorite`, { method: 'POST' });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/listings'] });
    },
  });

  const commentMutation = useMutation({
    mutationFn: ({ listingId, content }: { listingId: string; content: string }) => {
      if (!requireAuth('comment')) return Promise.reject('Authentication required');
      return apiRequest(`/api/listings/${listingId}/comments`, { 
        method: 'POST', 
        body: JSON.stringify({ content }) 
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/listings'] });
    },
  });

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

      if (newVideoIndex !== currentListingIndex && newVideoIndex >= 0 && newVideoIndex < listings.length) {
        setCurrentListingIndex(newVideoIndex);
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
  }, [currentListingIndex, listings.length]);

  const handleLike = (listingId: string) => {
    likeMutation.mutate(listingId);
  };

  const handleComment = (listingId: string) => {
    const content = prompt('Ajouter un commentaire:');
    if (content) {
      commentMutation.mutate({ listingId, content });
    }
  };

  const handleShare = (listingId: string) => {
    if (navigator.share) {
      navigator.share({
        title: 'Découvrez cette annonce',
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Lien copié dans le presse-papiers!');
    }
  };

  const handleSave = (listingId: string) => {
    favoriteMutation.mutate(listingId);
  };

  const handleFollow = (userId: string) => {
    console.log('Follow user:', userId);
    // TODO: Implement follow functionality with API
  };

  return (
    <MediaPlaybackProvider>
      <div className="bg-dark-custom text-white overflow-hidden h-screen">
        {/* Header with user status */}
        <header className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-b from-black/80 to-transparent p-4 md:p-6">
          <div className="flex items-center justify-between max-w-sm mx-auto md:max-w-md">
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-white/80 hover:text-white"
              onClick={() => setLocation('/')}
            >
              <ArrowLeft className="w-6 h-6" />
            </Button>
            
            <div className="flex items-center space-x-2">
              <h1 className="text-lg font-semibold text-white">DreamFlow</h1>
              
              {isGuest && (
                <div className="flex items-center space-x-1 bg-orange-500/20 px-2 py-1 rounded-full">
                  <User className="w-3 h-3 text-orange-200" />
                  <span className="text-orange-200 text-xs">Invité</span>
                </div>
              )}
              
              {isAuthenticated && user && (
                <div className="flex items-center space-x-1">
                  <img 
                    src={user.profilePicture} 
                    alt={user.displayName}
                    className="w-6 h-6 rounded-full object-cover"
                  />
                  <span className="text-white text-xs">{user.displayName}</span>
                </div>
              )}
            </div>
            
            <div className="flex items-center space-x-2">
              {isGuest && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setLocation('/login')}
                  className="text-orange-200 hover:bg-orange-500/20 text-xs px-2 py-1 h-auto"
                >
                  Connexion
                </Button>
              )}
              
              {isAuthenticated && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={logout}
                  className="text-white/80 hover:text-white"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              )}
              
              <Button variant="ghost" size="sm" className="text-white/80 hover:text-white">
                <Search className="w-6 h-6" />
              </Button>
            </div>
          </div>
        </header>

        {/* Listings Feed Container */}
        <main 
          ref={feedRef}
          className="video-feed h-screen overflow-y-scroll"
        >
          {isLoading ? (
            <div className="h-screen flex items-center justify-center">
              <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            listings.map((listing: ListingWithUser, index: number) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                onLike={handleLike}
                onComment={handleComment}
                onShare={handleShare}
                onSave={handleSave}
                onFollow={handleFollow}
              />
            ))
          )}
        </main>

        {/* Bottom Navigation */}
        <nav className="fixed bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-4 z-40">
          <div className="flex items-center justify-center space-x-8 max-w-sm mx-auto">
            <Button variant="ghost" size="sm" className="text-white" onClick={() => setLocation('/')}>
              <Home className="w-6 h-6" />
            </Button>
            <Button variant="ghost" size="sm" className="text-white/60 hover:text-white">
              <Search className="w-6 h-6" />
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className={`text-white/60 hover:text-white ${isGuest ? 'opacity-50' : ''}`}
              onClick={() => {
                if (requireAuth('create')) {
                  setLocation('/create');
                }
              }}
            >
              <Play className="w-6 h-6" />
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className={`text-white/60 hover:text-white ${isGuest ? 'opacity-50' : ''}`}
              onClick={() => {
                if (requireAuth('messages')) {
                  setLocation('/messages');
                }
              }}
            >
              <MessageCircle className="w-6 h-6" />
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className={`text-white/60 hover:text-white ${isGuest ? 'opacity-50' : ''}`}
              onClick={() => {
                if (requireAuth('profile')) {
                  setLocation('/profile');
                }
              }}
            >
              <User className="w-6 h-6" />
            </Button>
          </div>
        </nav>

        {/* Debug Panel */}
        <DebugPanel
          currentVideoId={currentListing?.id}
          scrollSpeed={scrollSpeed}
        />
      </div>
    </MediaPlaybackProvider>
  );
}
