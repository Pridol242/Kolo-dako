import { db } from "./db";
import { users, listings } from "@shared/schema";

export async function seedDatabase() {
  console.log('Seeding database with fresh data...');
  
  try {
    // Clear existing data first
    await db.delete(listings);
    await db.delete(users);
    console.log('Cleared existing data');

    // Create demo users
    const user1 = await db
      .insert(users)
      .values({
        username: 'sarah_dreamer',
        password: 'demo123',
        displayName: 'Sarah Johnson',
        profilePicture: '/avatars/sarah.jpg',
        location: 'Maurice',
        isVerified: true,
        followersCount: 1250,
        followingCount: 320,
      })
      .returning()
      .then(rows => rows[0]);

    const user2 = await db
      .insert(users)
      .values({
        username: 'mike_explorer',
        password: 'demo123',
        displayName: 'Mike Anderson',
        profilePicture: '/avatars/mike.jpg',
        location: 'Maurice',
        isVerified: false,
        followersCount: 890,
        followingCount: 156,
      })
      .returning()
      .then(rows => rows[0]);

    const user3 = await db
      .insert(users)
      .values({
        username: 'emma_lifestyle',
        password: 'demo123',
        displayName: 'Emma Martinez',
        profilePicture: '/avatars/emma.jpg',
        location: 'Maurice',
        isVerified: true,
        followersCount: 2100,
        followingCount: 98,
      })
      .returning()
      .then(rows => rows[0]);

    console.log('Created users:', { user1: user1?.id, user2: user2?.id, user3: user3?.id });

    // Create demo listings
    if (!user1 || !user2 || !user3) {
      console.log('Failed to create users');
      return;
    }

    await db
      .insert(listings)
      .values([
        {
          userId: user1.id,
          title: 'Magnifique villa avec piscine privée',
          description: 'Découvrez cette superbe villa moderne avec piscine privée, jardin tropical et vue mer. Parfaite pour des vacances de rêve en famille ou entre amis.',
          price: 280,
          location: 'Flic-en-Flac, Maurice',
          propertyType: 'Villa',
          bedrooms: 4,
          bathrooms: 3,
          area: 220,
          videos: [
            '/videos/villa-demo.mp4',
            '/videos/villa-tour.mp4'
          ],
          images: [
            '/images/villa-1.jpg',
            '/images/villa-2.jpg',
            '/images/villa-3.jpg',
            '/images/villa-pool.jpg'
          ],
          hashtags: ['#villa', '#piscine', '#maurice', '#vacances', '#luxe'],
          likesCount: 127,
          commentsCount: 23,
          isPublic: true,
        },
        {
          userId: user2.id,
          title: 'Appartement moderne centre-ville',
          description: 'Superbe appartement moderne au cœur de la ville avec terrasse panoramique. Transport et commodités à proximité.',
          price: 95,
          location: 'Port-Louis, Maurice',
          propertyType: 'Appartement',
          bedrooms: 2,
          bathrooms: 1,
          area: 75,
          videos: [
            '/videos/apartment-demo.mp4'
          ],
          images: [
            '/images/apartment-1.jpg',
            '/images/apartment-2.jpg',
            '/images/apartment-terrace.jpg'
          ],
          hashtags: ['#appartement', '#moderne', '#centre-ville', '#terrasse'],
          likesCount: 89,
          commentsCount: 12,
          isPublic: true,
        },
        {
          userId: user3.id,
          title: 'Chalet montagne avec vue spectaculaire',
          description: 'Chalet authentique en montagne avec cheminée, terrasse panoramique et accès direct aux sentiers de randonnée.',
          price: 150,
          location: 'Chamarel, Maurice',
          propertyType: 'Chalet',
          bedrooms: 3,
          bathrooms: 2,
          area: 120,
          videos: [
            '/videos/chalet-demo.mp4'
          ],
          images: [
            '/images/chalet-1.jpg',
            '/images/chalet-2.jpg',
            '/images/chalet-view.jpg',
            '/images/chalet-fireplace.jpg'
          ],
          hashtags: ['#chalet', '#montagne', '#nature', '#randonnée', '#cheminée'],
          likesCount: 203,
          commentsCount: 31,
          isPublic: true,
        },
        {
          userId: user1.id,
          title: 'Studio cosy proche de la plage',
          description: 'Charmant studio rénové à 2 minutes de la plage. Idéal pour un séjour romantique ou solo. Tout équipé.',
          price: 65,
          location: 'Trou aux Biches, Maurice',
          propertyType: 'Studio',
          bedrooms: 1,
          bathrooms: 1,
          area: 35,
          videos: [
            '/videos/studio-demo.mp4'
          ],
          images: [
            '/images/studio-1.jpg',
            '/images/studio-2.jpg',
            '/images/studio-beach.jpg'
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