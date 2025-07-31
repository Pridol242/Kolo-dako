import { db } from "./db";
import { users, listings } from "@shared/schema";

export async function seedDatabase() {
  try {
    // Create demo users
    const [user1] = await db
      .insert(users)
      .values({
        username: 'sarah_dreamer',
        password: 'demo123',
        displayName: 'Sarah Johnson',
        profilePicture: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
        location: 'Maurice',
        isVerified: true,
        followersCount: 1250,
        followingCount: 320,
      })
      .onConflictDoNothing()
      .returning();

    const [user2] = await db
      .insert(users)
      .values({
        username: 'mike_explorer',
        password: 'demo123',
        displayName: 'Mike Anderson',
        profilePicture: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
        location: 'Maurice',
        isVerified: false,
        followersCount: 890,
        followingCount: 156,
      })
      .onConflictDoNothing()
      .returning();

    const [user3] = await db
      .insert(users)
      .values({
        username: 'emma_lifestyle',
        password: 'demo123',
        displayName: 'Emma Martinez',
        profilePicture: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
        location: 'Maurice',
        isVerified: true,
        followersCount: 2100,
        followingCount: 98,
      })
      .onConflictDoNothing()
      .returning();

    // Create demo listings
    await db
      .insert(listings)
      .values([
        {
          userId: user1?.id || 'user1',
          title: 'Magnifique villa avec piscine privée',
          description: 'Découvrez cette superbe villa moderne avec piscine privée, jardin tropical et vue mer. Parfaite pour des vacances de rêve en famille ou entre amis.',
          price: 280,
          location: 'Flic-en-Flac, Maurice',
          propertyType: 'Villa',
          bedrooms: 4,
          bathrooms: 3,
          area: 220,
          videos: [
            'https://player.vimeo.com/external/434045526.sd.mp4?s=c27eecc69a27dbc4ff2b87d38afc35f1a9e7c02d&profile_id=139&oauth2_token_id=57447761',
            'https://player.vimeo.com/external/434045531.sd.mp4?s=b22eecc69a27dbc4ff2b87d38afc35f1a9e7c02e&profile_id=139&oauth2_token_id=57447762'
          ],
          images: [
            'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&h=600&fit=crop'
          ],
          hashtags: ['#villa', '#piscine', '#maurice', '#vacances', '#luxe'],
          likesCount: 127,
          commentsCount: 23,
          isPublic: true,
        },
        {
          userId: user2?.id || 'user2',
          title: 'Appartement moderne centre-ville',
          description: 'Superbe appartement moderne au cœur de la ville avec terrasse panoramique. Transport et commodités à proximité.',
          price: 95,
          location: 'Port-Louis, Maurice',
          propertyType: 'Appartement',
          bedrooms: 2,
          bathrooms: 1,
          area: 75,
          videos: [
            'https://player.vimeo.com/external/434045540.sd.mp4?s=d27eecc69a27dbc4ff2b87d38afc35f1a9e7c02f&profile_id=139&oauth2_token_id=57447763'
          ],
          images: [
            'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=800&h=600&fit=crop'
          ],
          hashtags: ['#appartement', '#moderne', '#centre-ville', '#terrasse'],
          likesCount: 89,
          commentsCount: 12,
          isPublic: true,
        },
        {
          userId: user3?.id || 'user3',
          title: 'Chalet montagne avec vue spectaculaire',
          description: 'Chalet authentique en montagne avec cheminée, terrasse panoramique et accès direct aux sentiers de randonnée.',
          price: 150,
          location: 'Chamarel, Maurice',
          propertyType: 'Chalet',
          bedrooms: 3,
          bathrooms: 2,
          area: 120,
          videos: [
            'https://player.vimeo.com/external/434045545.sd.mp4?s=e27eecc69a27dbc4ff2b87d38afc35f1a9e7c02g&profile_id=139&oauth2_token_id=57447764'
          ],
          images: [
            'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop'
          ],
          hashtags: ['#chalet', '#montagne', '#nature', '#randonnée', '#cheminée'],
          likesCount: 203,
          commentsCount: 31,
          isPublic: true,
        },
        {
          userId: user1?.id || 'user1',
          title: 'Studio cosy proche de la plage',
          description: 'Charmant studio rénové à 2 minutes de la plage. Idéal pour un séjour romantique ou solo. Tout équipé.',
          price: 65,
          location: 'Trou aux Biches, Maurice',
          propertyType: 'Studio',
          bedrooms: 1,
          bathrooms: 1,
          area: 35,
          videos: [
            'https://player.vimeo.com/external/434045550.sd.mp4?s=f27eecc69a27dbc4ff2b87d38afc35f1a9e7c02h&profile_id=139&oauth2_token_id=57447765'
          ],
          images: [
            'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&h=600&fit=crop'
          ],
          hashtags: ['#studio', '#plage', '#cosy', '#romantique'],
          likesCount: 56,
          commentsCount: 8,
          isPublic: true,
        }
      ])
      .onConflictDoNothing();

    console.log('Database seeded successfully!');
  } catch (error) {
    console.error('Error seeding database:', error);
  }
}