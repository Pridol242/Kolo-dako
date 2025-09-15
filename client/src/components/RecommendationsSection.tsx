import { useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Heart, MessageCircle, Share2, Bookmark, MapPin, Bed, Bath, Square, RefreshCw, Sparkles } from 'lucide-react';
import { useRecommendations, useGenerateRecommendations, useMarkRecommendationShown } from '@/hooks/useRecommendations';
import { useInteractionTracking } from '@/hooks/useInteractionTracking';
import { Link } from 'wouter';
import { useAuth } from '@/contexts/AuthContext';

export default function RecommendationsSection() {
  const { user, isGuest } = useAuth();
  const { data: recommendations, isLoading, refetch } = useRecommendations();
  const generateRecommendations = useGenerateRecommendations();
  const markRecommendationShown = useMarkRecommendationShown();
  const { recordQuickInteraction } = useInteractionTracking();

  // Generate initial recommendations if none exist and user is authenticated
  useEffect(() => {
    if (!isGuest && user && recommendations && recommendations.length === 0 && !isLoading) {
      generateRecommendations.mutate();
    }
  }, [recommendations, isLoading, isGuest, user, generateRecommendations]);

  // Mark recommendations as shown when they appear on screen
  useEffect(() => {
    if (recommendations && recommendations.length > 0) {
      recommendations.forEach(rec => {
        markRecommendationShown.mutate(rec.id);
      });
    }
  }, [recommendations, markRecommendationShown]);

  const handleInteraction = (listingId: string, type: 'like' | 'share' | 'save') => {
    recordQuickInteraction(listingId, type);
  };

  if (isGuest) {
    return (
      <Card className="mb-8" data-testid="recommendations-guest-card">
        <CardContent className="p-6 text-center">
          <Sparkles className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h2 className="text-xl font-semibold mb-2">Découvrez des recommandations personnalisées</h2>
          <p className="text-muted-foreground mb-4">
            Connectez-vous pour recevoir des suggestions de logements basées sur vos préférences et votre historique de navigation.
          </p>
          <Link href="/login">
            <Button data-testid="button-login-recommendations">Se connecter</Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <Card className="mb-8" data-testid="recommendations-loading-card">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Sparkles className="h-5 w-5" />
              Recommandations pour vous
            </h2>
            <RefreshCw className="h-4 w-4 animate-spin" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-200 dark:bg-gray-700 rounded-lg aspect-video mb-3" />
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2" />
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!recommendations || recommendations.length === 0) {
    return (
      <Card className="mb-8" data-testid="recommendations-empty-card">
        <CardContent className="p-6 text-center">
          <Sparkles className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h2 className="text-xl font-semibold mb-2">Générer vos recommandations</h2>
          <p className="text-muted-foreground mb-4">
            Explorez quelques annonces pour que nous puissions vous proposer des recommandations personnalisées !
          </p>
          <Button 
            onClick={() => generateRecommendations.mutate()}
            disabled={generateRecommendations.isPending}
            data-testid="button-generate-recommendations"
          >
            {generateRecommendations.isPending ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Génération...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                Générer des recommandations
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mb-8" data-testid="recommendations-section">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-yellow-500" />
            Recommandations pour vous
          </h2>
          <Button
            variant="outline"
            size="sm"
            onClick={() => generateRecommendations.mutate()}
            disabled={generateRecommendations.isPending}
            data-testid="button-refresh-recommendations"
          >
            {generateRecommendations.isPending ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recommendations.map((rec) => {
            const { listing } = rec;
            
            return (
              <Card key={rec.id} className="group hover:shadow-md transition-shadow" data-testid={`recommendation-card-${rec.id}`}>
                <CardContent className="p-0">
                  <Link href={`/listing/${listing.id}`}>
                    <div className="relative aspect-video overflow-hidden rounded-t-lg">
                      {listing.images && listing.images.length > 0 ? (
                        <img
                          src={listing.images[0]}
                          alt={listing.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                          data-testid={`img-listing-${listing.id}`}
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                          <span className="text-gray-400">Pas d'image</span>
                        </div>
                      )}
                      
                      {listing.recommendationReason && (
                        <div className="absolute top-3 left-3">
                          <Badge variant="secondary" className="bg-white/90 text-gray-800 text-xs">
                            {listing.recommendationReason}
                          </Badge>
                        </div>
                      )}
                      
                      {listing.recommendationScore && (
                        <div className="absolute top-3 right-3">
                          <Badge className="bg-yellow-500 text-yellow-900 text-xs">
                            {listing.recommendationScore}% match
                          </Badge>
                        </div>
                      )}
                    </div>
                  </Link>
                  
                  <div className="p-4">
                    <Link href={`/listing/${listing.id}`}>
                      <h3 className="font-semibold text-lg mb-2 hover:text-blue-600 transition-colors" data-testid={`text-title-${listing.id}`}>
                        {listing.title}
                      </h3>
                    </Link>
                    
                    <div className="flex items-center text-muted-foreground mb-3">
                      <MapPin className="h-4 w-4 mr-1" />
                      <span className="text-sm" data-testid={`text-location-${listing.id}`}>
                        {listing.location || 'Localisation non spécifiée'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        {listing.bedrooms && (
                          <div className="flex items-center gap-1">
                            <Bed className="h-4 w-4" />
                            <span>{listing.bedrooms}</span>
                          </div>
                        )}
                        {listing.bathrooms && (
                          <div className="flex items-center gap-1">
                            <Bath className="h-4 w-4" />
                            <span>{listing.bathrooms}</span>
                          </div>
                        )}
                        {listing.area && (
                          <div className="flex items-center gap-1">
                            <Square className="h-4 w-4" />
                            <span>{listing.area}m²</span>
                          </div>
                        )}
                      </div>
                      
                      {listing.price && (
                        <div className="text-lg font-bold text-primary">
                          {listing.price.toLocaleString()}€
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.preventDefault();
                            handleInteraction(listing.id, 'like');
                          }}
                          data-testid={`button-like-${listing.id}`}
                        >
                          <Heart className={`h-4 w-4 ${listing.isLiked ? 'fill-red-500 text-red-500' : ''}`} />
                          <span className="text-xs">{listing.likesCount || 0}</span>
                        </Button>
                        
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.preventDefault();
                            handleInteraction(listing.id, 'share');
                          }}
                          data-testid={`button-share-${listing.id}`}
                        >
                          <Share2 className="h-4 w-4" />
                        </Button>
                        
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.preventDefault();
                            handleInteraction(listing.id, 'save');
                          }}
                          data-testid={`button-save-${listing.id}`}
                        >
                          <Bookmark className={`h-4 w-4 ${listing.isSaved ? 'fill-current' : ''}`} />
                        </Button>
                      </div>

                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <MessageCircle className="h-3 w-3" />
                        <span>{listing.commentsCount || 0}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}