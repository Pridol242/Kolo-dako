import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, MapPin, Calendar, Edit2, Heart, Grid, MessageCircle } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { ListingWithUser } from '@shared/schema';
import RecommendationsSection from '@/components/RecommendationsSection';

const apiRequest = async (url: string, options?: RequestInit) => {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'x-user-id': 'user1',
      ...options?.headers,
    },
  });
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  return response.json();
};

export default function ProfilePage() {
  const [, setLocation] = useLocation();
  const [userId] = useState('user1'); // Current user for demo

  // Fetch user profile
  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ['/api/users', userId],
    queryFn: () => apiRequest(`/api/users/${userId}`),
  });

  // Fetch user listings
  const { data: userListings = [], isLoading: listingsLoading } = useQuery({
    queryKey: ['/api/users', userId, 'listings'],
    queryFn: () => apiRequest(`/api/users/${userId}/listings`),
  });

  // Fetch all listings to get favorites (for demo)
  const { data: allListings = [] } = useQuery({
    queryKey: ['/api/listings'],
    queryFn: () => apiRequest('/api/listings'),
  });

  const favoriteListings = allListings.filter((listing: ListingWithUser) => listing.isSaved);

  if (userLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto p-4">
        {/* Header */}
        <div className="flex items-center mb-6">
          <Button variant="ghost" size="sm" onClick={() => setLocation('/')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl font-bold ml-4">Profil</h1>
        </div>

        {/* Profile Info */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-start space-x-6">
              <Avatar className="w-24 h-24">
                <AvatarImage src={user?.profilePicture || undefined} />
                <AvatarFallback className="text-xl">
                  {user?.displayName?.charAt(0) || user?.username?.charAt(0) || 'U'}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h2 className="text-2xl font-bold">
                    {user?.displayName || user?.username}
                  </h2>
                  {user?.isVerified && (
                    <Badge variant="default" className="bg-blue-500">
                      Vérifié
                    </Badge>
                  )}
                </div>
                
                <p className="text-muted-foreground mb-2">@{user?.username}</p>
                
                {user?.location && (
                  <div className="flex items-center text-muted-foreground mb-3">
                    <MapPin className="w-4 h-4 mr-1" />
                    <span>{user.location}</span>
                  </div>
                )}
                
                <div className="flex items-center text-muted-foreground mb-4">
                  <Calendar className="w-4 h-4 mr-1" />
                  <span>Membre depuis {new Date(user?.createdAt).toLocaleDateString('fr-FR', { 
                    month: 'long', 
                    year: 'numeric' 
                  })}</span>
                </div>
                
                <div className="flex items-center space-x-6 mb-4">
                  <div className="text-center">
                    <div className="font-bold text-lg">{user?.followersCount || 0}</div>
                    <div className="text-sm text-muted-foreground">Abonnés</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-lg">{user?.followingCount || 0}</div>
                    <div className="text-sm text-muted-foreground">Abonnements</div>
                  </div>
                  <div className="text-center">
                    <div className="font-bold text-lg">{userListings.length}</div>
                    <div className="text-sm text-muted-foreground">Annonces</div>
                  </div>
                </div>
                
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm">
                    <Edit2 className="w-4 h-4 mr-2" />
                    Modifier le profil
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setLocation('/messages')}>
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Messages
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Content Tabs */}
        <Tabs defaultValue="listings" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="listings" className="flex items-center">
              <Grid className="w-4 h-4 mr-2" />
              Mes annonces ({userListings.length})
            </TabsTrigger>
            <TabsTrigger value="favorites" className="flex items-center">
              <Heart className="w-4 h-4 mr-2" />
              Favoris ({favoriteListings.length})
            </TabsTrigger>
            <TabsTrigger value="recommendations" className="flex items-center">
              <MessageCircle className="w-4 h-4 mr-2" />
              Recommandations
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="listings" className="mt-6">
            {listingsLoading ? (
              <div className="flex justify-center p-8">
                <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : userListings.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Grid className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <h3 className="text-lg font-semibold mb-2">Aucune annonce</h3>
                  <p className="text-muted-foreground mb-4">
                    Vous n'avez pas encore publié d'annonce
                  </p>
                  <Button onClick={() => setLocation('/create')}>
                    Créer une annonce
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {userListings.map((listing: ListingWithUser) => (
                  <Card key={listing.id} className="overflow-hidden">
                    <div className="aspect-video bg-muted relative">
                      {listing.images && listing.images.length > 0 ? (
                        <img
                          src={listing.images[0]}
                          alt={listing.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <div className="text-muted-foreground">Pas d'image</div>
                        </div>
                      )}
                      {listing.videos && listing.videos.length > 0 && (
                        <Badge className="absolute top-2 left-2 bg-black/70 text-white">
                          Vidéo
                        </Badge>
                      )}
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-semibold mb-2 line-clamp-1">{listing.title}</h3>
                      {listing.price && (
                        <p className="text-lg font-bold text-green-600 mb-2">
                          {listing.price}€/mois
                        </p>
                      )}
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <div className="flex items-center space-x-4">
                          {listing.bedrooms && <span>{listing.bedrooms} ch</span>}
                          {listing.bathrooms && <span>{listing.bathrooms} sdb</span>}
                          {listing.area && <span>{listing.area}m²</span>}
                        </div>
                        <div className="flex items-center space-x-2">
                          <Heart className="w-4 h-4" />
                          <span>{listing.likesCount}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="favorites" className="mt-6">
            {favoriteListings.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Heart className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <h3 className="text-lg font-semibold mb-2">Aucun favori</h3>
                  <p className="text-muted-foreground">
                    Ajoutez des annonces à vos favoris pour les retrouver ici
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {favoriteListings.map((listing: ListingWithUser) => (
                  <Card key={listing.id} className="overflow-hidden">
                    <div className="aspect-video bg-muted relative">
                      {listing.images && listing.images.length > 0 ? (
                        <img
                          src={listing.images[0]}
                          alt={listing.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <div className="text-muted-foreground">Pas d'image</div>
                        </div>
                      )}
                      {listing.videos && listing.videos.length > 0 && (
                        <Badge className="absolute top-2 left-2 bg-black/70 text-white">
                          Vidéo
                        </Badge>
                      )}
                      <Badge className="absolute top-2 right-2 bg-red-500 text-white">
                        <Heart className="w-3 h-3 fill-current" />
                      </Badge>
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-semibold mb-2 line-clamp-1">{listing.title}</h3>
                      {listing.price && (
                        <p className="text-lg font-bold text-green-600 mb-2">
                          {listing.price}€/mois
                        </p>
                      )}
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <div className="flex items-center space-x-4">
                          {listing.bedrooms && <span>{listing.bedrooms} ch</span>}
                          {listing.bathrooms && <span>{listing.bathrooms} sdb</span>}
                          {listing.area && <span>{listing.area}m²</span>}
                        </div>
                        <p className="text-xs">Par @{listing.user.username}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="recommendations" className="mt-6">
            <RecommendationsSection />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}