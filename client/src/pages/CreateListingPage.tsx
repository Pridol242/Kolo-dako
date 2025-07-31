import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Upload, X, Image, Video } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { toast } from '@/hooks/use-toast';

interface CreateListingForm {
  title: string;
  description: string;
  price: string;
  location: string;
  propertyType: string;
  bedrooms: string;
  bathrooms: string;
  area: string;
  hashtags: string;
}

export default function CreateListingPage() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  
  const [form, setForm] = useState<CreateListingForm>({
    title: '',
    description: '',
    price: '',
    location: '',
    propertyType: '',
    bedrooms: '',
    bathrooms: '',
    area: '',
    hashtags: '',
  });

  const [videos, setVideos] = useState<string[]>([]);
  const [images, setImages] = useState<string[]>([]);

  const createListingMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch('/api/listings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': 'user1',
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        throw new Error('Erreur lors de la création de l\'annonce');
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/listings'] });
      toast({
        title: "Annonce créée!",
        description: "Votre annonce a été publiée avec succès.",
      });
      setLocation('/');
    },
    onError: (error) => {
      toast({
        title: "Erreur",
        description: "Impossible de créer l'annonce. Veuillez réessayer.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!form.title.trim()) {
      toast({
        title: "Titre requis",
        description: "Veuillez saisir un titre pour votre annonce.",
        variant: "destructive",
      });
      return;
    }

    const listingData = {
      title: form.title,
      description: form.description || null,
      price: form.price ? parseInt(form.price) : null,
      location: form.location || null,
      propertyType: form.propertyType || null,
      bedrooms: form.bedrooms ? parseInt(form.bedrooms) : null,
      bathrooms: form.bathrooms ? parseInt(form.bathrooms) : null,
      area: form.area ? parseInt(form.area) : null,
      videos,
      images,
      hashtags: form.hashtags ? form.hashtags.split(',').map(tag => tag.trim()) : [],
      isPublic: true,
    };

    createListingMutation.mutate(listingData);
  };

  const handleInputChange = (field: keyof CreateListingForm, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const addSampleVideo = () => {
    if (videos.length < 2) {
      const sampleVideos = [
        'https://www.w3schools.com/html/mov_bbb.mp4',
        'https://www.learningcontainer.com/wp-content/uploads/2020/05/sample-mp4-file.mp4'
      ];
      setVideos(prev => [...prev, sampleVideos[prev.length]]);
    }
  };

  const addSampleImage = () => {
    if (images.length < 10) {
      const sampleImages = [
        'https://images.unsplash.com/photo-1556909114-6e41d755bfa8?w=800&h=600&fit=crop',
        'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&h=600&fit=crop',
        'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&h=600&fit=crop',
        'https://images.unsplash.com/photo-1560448204-61dc36dc98c8?w=800&h=600&fit=crop',
        'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&h=600&fit=crop',
      ];
      const randomImage = sampleImages[Math.floor(Math.random() * sampleImages.length)];
      setImages(prev => [...prev, randomImage]);
    }
  };

  const removeVideo = (index: number) => {
    setVideos(prev => prev.filter((_, i) => i !== index));
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center mb-6">
          <Button variant="ghost" size="sm" onClick={() => setLocation('/')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl font-bold ml-4">Créer une annonce</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle>Informations de base</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="title">Titre *</Label>
                <Input
                  id="title"
                  value={form.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  placeholder="Ex: Magnifique appartement 2BR Manhattan"
                  required
                />
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={form.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Décrivez votre propriété..."
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="price">Prix/mois (€)</Label>
                  <Input
                    id="price"
                    type="number"
                    value={form.price}
                    onChange={(e) => handleInputChange('price', e.target.value)}
                    placeholder="3500"
                  />
                </div>
                <div>
                  <Label htmlFor="location">Localisation</Label>
                  <Input
                    id="location"
                    value={form.location}
                    onChange={(e) => handleInputChange('location', e.target.value)}
                    placeholder="Manhattan, New York"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Property Details */}
          <Card>
            <CardHeader>
              <CardTitle>Détails de la propriété</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="propertyType">Type de propriété</Label>
                <Select value={form.propertyType} onValueChange={(value) => handleInputChange('propertyType', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner le type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="apartment">Appartement</SelectItem>
                    <SelectItem value="house">Maison</SelectItem>
                    <SelectItem value="room">Chambre</SelectItem>
                    <SelectItem value="studio">Studio</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="bedrooms">Chambres</Label>
                  <Input
                    id="bedrooms"
                    type="number"
                    value={form.bedrooms}
                    onChange={(e) => handleInputChange('bedrooms', e.target.value)}
                    placeholder="2"
                  />
                </div>
                <div>
                  <Label htmlFor="bathrooms">Salles de bain</Label>
                  <Input
                    id="bathrooms"
                    type="number"
                    value={form.bathrooms}
                    onChange={(e) => handleInputChange('bathrooms', e.target.value)}
                    placeholder="1"
                  />
                </div>
                <div>
                  <Label htmlFor="area">Surface (m²)</Label>
                  <Input
                    id="area"
                    type="number"
                    value={form.area}
                    onChange={(e) => handleInputChange('area', e.target.value)}
                    placeholder="85"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Media Upload */}
          <Card>
            <CardHeader>
              <CardTitle>Médias</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Videos */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Vidéos (max 2)</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addSampleVideo}
                    disabled={videos.length >= 2}
                  >
                    <Video className="w-4 h-4 mr-2" />
                    Ajouter vidéo démo
                  </Button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {videos.map((video, index) => (
                    <div key={index} className="relative">
                      <video
                        src={video}
                        className="w-full h-24 object-cover rounded border"
                        controls={false}
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        className="absolute top-1 right-1 h-6 w-6 p-0"
                        onClick={() => removeVideo(index)}
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Images */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Images (max 10)</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addSampleImage}
                    disabled={images.length >= 10}
                  >
                    <Image className="w-4 h-4 mr-2" />
                    Ajouter image démo
                  </Button>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {images.map((image, index) => (
                    <div key={index} className="relative">
                      <img
                        src={image}
                        alt={`Image ${index + 1}`}
                        className="w-full h-20 object-cover rounded border"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        className="absolute top-1 right-1 h-6 w-6 p-0"
                        onClick={() => removeImage(index)}
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Hashtags */}
          <Card>
            <CardHeader>
              <CardTitle>Hashtags</CardTitle>
            </CardHeader>
            <CardContent>
              <div>
                <Label htmlFor="hashtags">Hashtags (séparés par des virgules)</Label>
                <Input
                  id="hashtags"
                  value={form.hashtags}
                  onChange={(e) => handleInputChange('hashtags', e.target.value)}
                  placeholder="luxury, manhattan, available, moderne"
                />
                <p className="text-sm text-muted-foreground mt-1">
                  Ex: luxury, manhattan, available
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full"
            disabled={createListingMutation.isPending}
          >
            {createListingMutation.isPending ? 'Publication...' : 'Publier l\'annonce'}
          </Button>
        </form>
      </div>
    </div>
  );
}