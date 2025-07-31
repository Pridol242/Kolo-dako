import { useState } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Play, Home, Heart, MessageCircle, User, MapPin, Star, ChevronRight } from 'lucide-react';

export function LandingPage() {
  const [activeFeature, setActiveFeature] = useState(0);

  const features = [
    {
      icon: <Play className="w-8 h-8" />,
      title: "Vidéos immersives",
      description: "Découvrez les propriétés avec des visites virtuelles en format vertical TikTok"
    },
    {
      icon: <Heart className="w-8 h-8" />,
      title: "Interactions sociales",
      description: "Likez, commentez et sauvegardez vos propriétés favorites en temps réel"
    },
    {
      icon: <MessageCircle className="w-8 h-8" />,
      title: "Messagerie intégrée",
      description: "Contactez directement les propriétaires et organisez vos visites"
    },
    {
      icon: <MapPin className="w-8 h-8" />,
      title: "Géolocalisation précise",
      description: "Trouvez des logements près de chez vous avec notre carte interactive"
    }
  ];

  const testimonials = [
    {
      name: "Sarah M.",
      location: "Port-Louis",
      rating: 5,
      comment: "J'ai trouvé mon appartement en 2 jours grâce aux vidéos ! Super pratique.",
      avatar: "/avatars/sarah.jpg"
    },
    {
      name: "Mike R.",
      location: "Flic-en-Flac", 
      rating: 5,
      comment: "Les propriétaires répondent super vite. Interface très intuitive.",
      avatar: "/avatars/mike.jpg"
    },
    {
      name: "Emma L.",
      location: "Chamarel",
      rating: 5,
      comment: "Révolutionnaire ! Comme TikTok mais pour l'immobilier. Je recommande.",
      avatar: "/avatars/emma.jpg"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="fixed top-0 w-full bg-white/80 backdrop-blur-md border-b border-gray-200 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
                <Home className="w-6 h-6 text-white" />
              </div>
              <span className="font-bold text-xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                DreamFlow Rentals
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/login">
                <Button variant="ghost" className="text-gray-600 hover:text-gray-900">
                  Se connecter
                </Button>
              </Link>
              <Link href="/register">
                <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                  S'inscrire
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-24 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
                  Trouvez votre 
                  <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    {" "}logement idéal
                  </span>
                </h1>
                <p className="text-xl text-gray-600 leading-relaxed">
                  La première plateforme de location avec des vidéos immersives format TikTok. 
                  Découvrez, interagissez et louez en quelques clics.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/register">
                  <Button size="lg" className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-4 text-lg font-medium rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
                    Commencer gratuitement
                    <ChevronRight className="w-5 h-5 ml-2" />
                  </Button>
                </Link>
                <Link href="/demo">
                  <Button variant="outline" size="lg" className="border-2 border-gray-300 hover:border-gray-400 px-8 py-4 text-lg font-medium rounded-xl">
                    <Play className="w-5 h-5 mr-2" />
                    Voir la démo
                  </Button>
                </Link>
              </div>

              <div className="flex items-center space-x-8 text-sm text-gray-600">
                <div className="flex items-center space-x-2">
                  <div className="flex -space-x-2">
                    {[1,2,3,4].map(i => (
                      <div key={i} className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-400 border-2 border-white"></div>
                    ))}
                  </div>
                  <span>+1,200 utilisateurs actifs</span>
                </div>
                <div className="flex items-center space-x-1">
                  {[1,2,3,4,5].map(i => (
                    <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  ))}
                  <span className="ml-1">4.9/5 (324 avis)</span>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="relative w-full max-w-md mx-auto">
                {/* Phone mockup */}
                <div className="bg-black rounded-[2.5rem] p-2 shadow-2xl">
                  <div className="bg-white rounded-[2rem] overflow-hidden h-[600px] relative">
                    <img 
                      src="/images/villa-1.jpg" 
                      alt="App preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                    <div className="absolute bottom-4 left-4 right-4 text-white">
                      <h3 className="font-bold text-lg">Villa avec piscine</h3>
                      <p className="text-sm opacity-90">Flic-en-Flac • €280/nuit</p>
                    </div>
                    <div className="absolute right-4 bottom-20 flex flex-col space-y-4">
                      <Button size="sm" className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm">
                        <Heart className="w-5 h-5 text-white" />
                      </Button>
                      <Button size="sm" className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm">
                        <MessageCircle className="w-5 h-5 text-white" />
                      </Button>
                    </div>
                  </div>
                </div>
                
                {/* Floating elements */}
                <div className="absolute -top-4 -right-4 bg-white rounded-xl shadow-lg p-3 animate-bounce">
                  <div className="flex items-center space-x-2 text-sm">
                    <Heart className="w-4 h-4 text-red-500 fill-red-500" />
                    <span className="font-medium">+127 likes</span>
                  </div>
                </div>
                
                <div className="absolute -bottom-4 -left-4 bg-white rounded-xl shadow-lg p-3 animate-pulse">
                  <div className="flex items-center space-x-2 text-sm">
                    <MessageCircle className="w-4 h-4 text-blue-500" />
                    <span className="font-medium">Nouveau message</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-4xl font-bold text-gray-900">
              Pourquoi choisir DreamFlow ?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Une expérience de location révolutionnaire qui combine le meilleur des réseaux sociaux 
              et de l'immobilier pour vous faire gagner du temps.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index}
                className={`p-6 rounded-2xl border-2 transition-all duration-300 cursor-pointer ${
                  activeFeature === index 
                    ? 'border-blue-500 bg-blue-50 shadow-lg' 
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onMouseEnter={() => setActiveFeature(index)}
              >
                <div className={`w-16 h-16 rounded-xl flex items-center justify-center mb-4 ${
                  activeFeature === index ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600'
                }`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-4xl font-bold text-gray-900">
              Ce que disent nos utilisateurs
            </h2>
            <p className="text-xl text-gray-600">
              Rejoignez des milliers d'utilisateurs satisfaits
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="bg-white rounded-2xl p-6 shadow-lg">
                <div className="flex items-center space-x-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-700 mb-6 italic">"{testimonial.comment}"</p>
                <div className="flex items-center space-x-3">
                  <img 
                    src={testimonial.avatar} 
                    alt={testimonial.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <div className="font-medium text-gray-900">{testimonial.name}</div>
                    <div className="text-sm text-gray-500">{testimonial.location}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <div className="space-y-6 text-white">
            <h2 className="text-4xl font-bold">
              Prêt à transformer votre recherche de logement ?
            </h2>
            <p className="text-xl opacity-90">
              Rejoignez DreamFlow Rentals dès aujourd'hui et découvrez une nouvelle façon 
              de trouver votre location idéale.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link href="/register">
                <Button size="lg" className="bg-white text-blue-600 hover:bg-gray-100 px-8 py-4 text-lg font-medium rounded-xl shadow-lg">
                  Créer mon compte gratuit
                  <ChevronRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <p className="text-sm opacity-75">Aucune carte bancaire requise</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                  <Home className="w-5 h-5 text-white" />
                </div>
                <span className="font-bold text-lg">DreamFlow Rentals</span>
              </div>
              <p className="text-gray-400 text-sm">
                La plateforme de location nouvelle génération qui révolutionne votre recherche de logement.
              </p>
            </div>
            
            <div>
              <h3 className="font-medium text-lg mb-4">Plateforme</h3>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">Comment ça marche</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Tarifs</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Aide</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-medium text-lg mb-4">Entreprise</h3>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">À propos</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Carrières</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-medium text-lg mb-4">Légal</h3>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">Conditions d'utilisation</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Politique de confidentialité</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Cookies</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-12 pt-8 text-center">
            <p className="text-gray-400 text-sm">
              © 2024 DreamFlow Rentals. Tous droits réservés.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}