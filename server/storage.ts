import { 
  type User, 
  type InsertUser,
  type Listing,
  type InsertListing,
  type ListingWithUser,
  type ListingLike,
  type ListingComment,
  type UserFavorite,
  type Conversation,
  type Message,
  type ConversationWithMessages,
  users,
  listings,
  listingLikes,
  listingComments,
  userFavorites,
  conversations,
  messages
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, inArray } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Listings
  getListings(): Promise<ListingWithUser[]>;
  getListing(id: string): Promise<ListingWithUser | undefined>;
  getUserListings(userId: string): Promise<ListingWithUser[]>;
  createListing(listing: InsertListing, userId: string): Promise<Listing>;
  
  // Likes
  toggleListingLike(listingId: string, userId: string): Promise<{ isLiked: boolean; newCount: number }>;
  getUserLikedListings(userId: string): Promise<string[]>;
  
  // Comments
  getListingComments(listingId: string): Promise<(ListingComment & { user: User })[]>;
  addListingComment(listingId: string, userId: string, content: string): Promise<ListingComment & { user: User }>;
  
  // Favorites
  toggleUserFavorite(listingId: string, userId: string): Promise<{ isFavorited: boolean }>;
  getUserFavorites(userId: string): Promise<string[]>;
  
  // Conversations
  getConversations(userId: string): Promise<ConversationWithMessages[]>;
  getConversation(conversationId: string): Promise<ConversationWithMessages | undefined>;
  createConversation(participants: string[]): Promise<Conversation>;
  addMessage(conversationId: string, senderId: string, content: string, messageType?: string): Promise<Message & { sender: User }>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  // Listings
  async getListings(): Promise<ListingWithUser[]> {
    const listingsData = await db
      .select()
      .from(listings)
      .leftJoin(users, eq(listings.userId, users.id))
      .orderBy(desc(listings.createdAt));

    return listingsData.map((row) => ({
      ...row.listings,
      user: row.users!,
      isLiked: false, // Will be set based on current user
      isSaved: false, // Will be set based on current user
    }));
  }

  async getListing(id: string): Promise<ListingWithUser | undefined> {
    const [result] = await db
      .select()
      .from(listings)
      .leftJoin(users, eq(listings.userId, users.id))
      .where(eq(listings.id, id));

    if (!result) return undefined;

    return {
      ...result.listings,
      user: result.users!,
      isLiked: false,
      isSaved: false,
    };
  }

  async getUserListings(userId: string): Promise<ListingWithUser[]> {
    const listingsData = await db
      .select()
      .from(listings)
      .leftJoin(users, eq(listings.userId, users.id))
      .where(eq(listings.userId, userId))
      .orderBy(desc(listings.createdAt));

    return listingsData.map((row) => ({
      ...row.listings,
      user: row.users!,
      isLiked: false,
      isSaved: false,
    }));
  }

  async createListing(insertListing: InsertListing, userId: string): Promise<Listing> {
    const listingData = {
      userId,
      title: insertListing.title,
      description: insertListing.description || null,
      price: insertListing.price || null,
      location: insertListing.location || null,
      propertyType: insertListing.propertyType || null,
      bedrooms: insertListing.bedrooms || null,
      bathrooms: insertListing.bathrooms || null,
      area: insertListing.area || null,
      videos: insertListing.videos || [],
      images: insertListing.images || [],
      hashtags: insertListing.hashtags || [],
      isPublic: insertListing.isPublic ?? true,
    };

    const [listing] = await db
      .insert(listings)
      .values(listingData)
      .returning();
    
    return listing;
  }

  // Likes
  async toggleListingLike(listingId: string, userId: string): Promise<{ isLiked: boolean; newCount: number }> {
    const [existingLike] = await db
      .select()
      .from(listingLikes)
      .where(and(eq(listingLikes.listingId, listingId), eq(listingLikes.userId, userId)));

    if (existingLike) {
      // Remove like
      await db
        .delete(listingLikes)
        .where(and(eq(listingLikes.listingId, listingId), eq(listingLikes.userId, userId)));
      
      // Update count - count remaining likes
      const likeCount = await db
        .select({ count: listingLikes.id })
        .from(listingLikes)
        .where(eq(listingLikes.listingId, listingId));
      
      await db
        .update(listings)
        .set({ likesCount: likeCount.length })
        .where(eq(listings.id, listingId));

      return { isLiked: false, newCount: likeCount.length };
    } else {
      // Add like
      await db
        .insert(listingLikes)
        .values({ userId, listingId });
      
      // Update count
      const likeCount = await db
        .select({ count: listingLikes.id })
        .from(listingLikes)
        .where(eq(listingLikes.listingId, listingId));
      
      await db
        .update(listings)
        .set({ likesCount: likeCount.length })
        .where(eq(listings.id, listingId));

      return { isLiked: true, newCount: likeCount.length };
    }
  }

  async getUserLikedListings(userId: string): Promise<string[]> {
    const likes = await db
      .select({ listingId: listingLikes.listingId })
      .from(listingLikes)
      .where(eq(listingLikes.userId, userId));
    
    return likes.map(like => like.listingId);
  }

  // Comments
  async getListingComments(listingId: string): Promise<(ListingComment & { user: User })[]> {
    const commentsData = await db
      .select()
      .from(listingComments)
      .leftJoin(users, eq(listingComments.userId, users.id))
      .where(eq(listingComments.listingId, listingId))
      .orderBy(listingComments.createdAt);

    return commentsData.map((row) => ({
      ...row.listing_comments,
      user: row.users!,
    }));
  }

  async addListingComment(listingId: string, userId: string, content: string): Promise<ListingComment & { user: User }> {
    const [comment] = await db
      .insert(listingComments)
      .values({ userId, listingId, content })
      .returning();

    // Update comment count
    const commentCount = await db
      .select({ count: listingComments.id })
      .from(listingComments)
      .where(eq(listingComments.listingId, listingId));
    
    await db
      .update(listings)
      .set({ commentsCount: commentCount.length })
      .where(eq(listings.id, listingId));

    const user = await this.getUser(userId);
    return { ...comment, user: user! };
  }

  // Favorites
  async toggleUserFavorite(listingId: string, userId: string): Promise<{ isFavorited: boolean }> {
    const [existingFavorite] = await db
      .select()
      .from(userFavorites)
      .where(and(eq(userFavorites.listingId, listingId), eq(userFavorites.userId, userId)));

    if (existingFavorite) {
      await db
        .delete(userFavorites)
        .where(and(eq(userFavorites.listingId, listingId), eq(userFavorites.userId, userId)));
      return { isFavorited: false };
    } else {
      await db
        .insert(userFavorites)
        .values({ userId, listingId });
      return { isFavorited: true };
    }
  }

  async getUserFavorites(userId: string): Promise<string[]> {
    const favorites = await db
      .select({ listingId: userFavorites.listingId })
      .from(userFavorites)
      .where(eq(userFavorites.userId, userId));
    
    return favorites.map(fav => fav.listingId);
  }

  // Conversations
  async getConversations(userId: string): Promise<ConversationWithMessages[]> {
    // Get conversations where user is a participant
    const userConversations = await db
      .select()
      .from(conversations)
      .where(eq(conversations.participants, [userId])) // This is simplified, in real app you'd use proper array contains
      .orderBy(desc(conversations.lastMessageAt));

    const result: ConversationWithMessages[] = [];
    
    for (const conversation of userConversations) {
      // Get messages for this conversation
      const messagesData = await db
        .select()
        .from(messages)
        .leftJoin(users, eq(messages.senderId, users.id))
        .where(eq(messages.conversationId, conversation.id))
        .orderBy(messages.createdAt);

      const conversationMessages = messagesData.map((row) => ({
        ...row.messages,
        sender: row.users!,
      }));

      // Get other participants
      const otherParticipantIds = conversation.participants.filter(id => id !== userId);
      const otherParticipants = await Promise.all(
        otherParticipantIds.map(id => this.getUser(id))
      );

      result.push({
        ...conversation,
        messages: conversationMessages,
        otherParticipants: otherParticipants.filter(Boolean) as User[],
      });
    }

    return result;
  }

  async getConversation(conversationId: string): Promise<ConversationWithMessages | undefined> {
    const [conversation] = await db
      .select()
      .from(conversations)
      .where(eq(conversations.id, conversationId));

    if (!conversation) return undefined;

    const messagesData = await db
      .select()
      .from(messages)
      .leftJoin(users, eq(messages.senderId, users.id))
      .where(eq(messages.conversationId, conversationId))
      .orderBy(messages.createdAt);

    const conversationMessages = messagesData.map((row) => ({
      ...row.messages,
      sender: row.users!,
    }));

    const otherParticipants = await Promise.all(
      conversation.participants.map(id => this.getUser(id))
    );

    return {
      ...conversation,
      messages: conversationMessages,
      otherParticipants: otherParticipants.filter(Boolean) as User[],
    };
  }

  async createConversation(participants: string[]): Promise<Conversation> {
    const [conversation] = await db
      .insert(conversations)
      .values({ participants })
      .returning();
    
    return conversation;
  }

  async addMessage(conversationId: string, senderId: string, content: string, messageType = 'text'): Promise<Message & { sender: User }> {
    const [message] = await db
      .insert(messages)
      .values({ conversationId, senderId, content, messageType })
      .returning();

    // Update conversation last message time
    await db
      .update(conversations)
      .set({ lastMessageAt: new Date() })
      .where(eq(conversations.id, conversationId));

    const sender = await this.getUser(senderId);
    return { ...message, sender: sender! };
  }
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private listings: Map<string, Listing>;
  private listingLikes: Map<string, ListingLike>;
  private listingComments: Map<string, ListingComment>;
  private userFavorites: Map<string, UserFavorite>;
  private conversations: Map<string, Conversation>;
  private messages: Map<string, Message>;

  constructor() {
    this.users = new Map();
    this.listings = new Map();
    this.listingLikes = new Map();
    this.listingComments = new Map();
    this.userFavorites = new Map();
    this.conversations = new Map();
    this.messages = new Map();
    this.seedData();
  }

  private seedData() {
    // Create sample users
    const users = [
      {
        id: 'user1',
        username: 'sarah_homes',
        password: 'hashed_password_1',
        displayName: 'Sarah Martinez',
        location: 'New York',
        profilePicture: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80&h=80&fit=crop',
        isVerified: true,
        followersCount: 1200,
        followingCount: 456,
        createdAt: new Date(),
      },
      {
        id: 'user2',
        username: 'luxury_living',
        password: 'hashed_password_2',
        displayName: 'Luxury Living NYC',
        location: 'Manhattan',
        profilePicture: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80&h=80&fit=crop',
        isVerified: true,
        followersCount: 15000,
        followingCount: 234,
        createdAt: new Date(),
      },
      {
        id: 'user3',
        username: 'cozy_rentals',
        password: 'hashed_password_3',
        displayName: 'Cozy Rentals',
        location: 'Brooklyn',
        profilePicture: 'https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=80&h=80&fit=crop',
        isVerified: false,
        followersCount: 850,
        followingCount: 123,
        createdAt: new Date(),
      }
    ];

    users.forEach(user => this.users.set(user.id, user));

    // Create sample listings
    const listings = [
      {
        id: 'listing1',
        userId: 'user1',
        title: 'Magnifique appartement Manhattan',
        description: 'Superbe 2BR avec vue sur Central Park! Disponible maintenant 🏙️✨',
        price: 3500,
        location: 'Manhattan, New York',
        propertyType: 'apartment',
        bedrooms: 2,
        bathrooms: 1,
        area: 85,
        videos: ['https://www.w3schools.com/html/mov_bbb.mp4'],
        images: [
          'https://images.unsplash.com/photo-1556909114-6e41d755bfa8?w=800&h=600&fit=crop',
          'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&h=600&fit=crop',
        ],
        likesCount: 127,
        commentsCount: 43,
        sharesCount: 12,
        viewsCount: 1250,
        hashtags: ['manhattan', 'centralpark', 'luxury'],
        isAvailable: true,
        isPublic: true,
        createdAt: new Date(),
      },
      {
        id: 'listing2',
        userId: 'user2',
        title: 'Appartement de luxe Midtown',
        description: 'Incroyable 3BR avec terrasse privée! Vue imprenable 🌆',
        price: 4200,
        location: 'Midtown, New York',
        propertyType: 'apartment',
        bedrooms: 3,
        bathrooms: 2,
        area: 120,
        videos: ['https://www.learningcontainer.com/wp-content/uploads/2020/05/sample-mp4-file.mp4'],
        images: [
          'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&h=600&fit=crop',
          'https://images.unsplash.com/photo-1560448204-61dc36dc98c8?w=800&h=600&fit=crop',
        ],
        likesCount: 892,
        commentsCount: 156,
        sharesCount: 89,
        viewsCount: 8500,
        hashtags: ['luxury', 'midtown', 'terrace'],
        isAvailable: true,
        isPublic: true,
        createdAt: new Date(),
      }
    ];

    listings.forEach(listing => this.listings.set(listing.id, listing));
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      id,
      username: insertUser.username,
      password: insertUser.password,
      displayName: insertUser.displayName || null,
      profilePicture: insertUser.profilePicture || null,
      location: insertUser.location || null,
      isVerified: false,
      followersCount: 0,
      followingCount: 0,
      createdAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }

  // Listings
  async getListings(): Promise<ListingWithUser[]> {
    const listings = Array.from(this.listings.values());
    return Promise.all(listings.map(async listing => {
      const user = await this.getUser(listing.userId);
      return {
        ...listing,
        user: user!,
        isLiked: false, // Will be set based on current user
        isSaved: false, // Will be set based on current user
      };
    }));
  }

  async getListing(id: string): Promise<ListingWithUser | undefined> {
    const listing = this.listings.get(id);
    if (!listing) return undefined;
    
    const user = await this.getUser(listing.userId);
    return {
      ...listing,
      user: user!,
      isLiked: false,
      isSaved: false,
    };
  }

  async getUserListings(userId: string): Promise<ListingWithUser[]> {
    const userListings = Array.from(this.listings.values()).filter(l => l.userId === userId);
    const user = await this.getUser(userId);
    return userListings.map(listing => ({
      ...listing,
      user: user!,
      isLiked: false,
      isSaved: false,
    }));
  }

  async createListing(insertListing: InsertListing, userId: string): Promise<Listing> {
    const id = randomUUID();
    const listing: Listing = {
      id,
      userId,
      title: insertListing.title,
      description: insertListing.description || null,
      price: insertListing.price || null,
      location: insertListing.location || null,
      propertyType: insertListing.propertyType || null,
      bedrooms: insertListing.bedrooms || null,
      bathrooms: insertListing.bathrooms || null,
      area: insertListing.area || null,
      videos: insertListing.videos || [],
      images: insertListing.images || [],
      hashtags: insertListing.hashtags || [],
      isPublic: insertListing.isPublic ?? true,
      likesCount: 0,
      commentsCount: 0,
      sharesCount: 0,
      viewsCount: 0,
      isAvailable: true,
      createdAt: new Date(),
    };
    this.listings.set(id, listing);
    return listing;
  }

  // Likes
  async toggleListingLike(listingId: string, userId: string): Promise<{ isLiked: boolean; newCount: number }> {
    const likeId = `${userId}-${listingId}`;
    const existingLike = this.listingLikes.get(likeId);
    
    if (existingLike) {
      this.listingLikes.delete(likeId);
      const listing = this.listings.get(listingId);
      if (listing) {
        listing.likesCount = Math.max(0, (listing.likesCount || 0) - 1);
        this.listings.set(listingId, listing);
      }
      return { isLiked: false, newCount: listing?.likesCount || 0 };
    } else {
      const like: ListingLike = {
        id: randomUUID(),
        userId,
        listingId,
        createdAt: new Date(),
      };
      this.listingLikes.set(likeId, like);
      const listing = this.listings.get(listingId);
      if (listing) {
        listing.likesCount = (listing.likesCount || 0) + 1;
        this.listings.set(listingId, listing);
      }
      return { isLiked: true, newCount: listing?.likesCount || 1 };
    }
  }

  async getUserLikedListings(userId: string): Promise<string[]> {
    return Array.from(this.listingLikes.values())
      .filter(like => like.userId === userId)
      .map(like => like.listingId);
  }

  // Comments
  async getListingComments(listingId: string): Promise<(ListingComment & { user: User })[]> {
    const comments = Array.from(this.listingComments.values())
      .filter(comment => comment.listingId === listingId)
      .sort((a, b) => (a.createdAt?.getTime() || 0) - (b.createdAt?.getTime() || 0));
    
    return Promise.all(comments.map(async comment => {
      const user = await this.getUser(comment.userId);
      return { ...comment, user: user! };
    }));
  }

  async addListingComment(listingId: string, userId: string, content: string): Promise<ListingComment & { user: User }> {
    const id = randomUUID();
    const comment: ListingComment = {
      id,
      userId,
      listingId,
      content,
      createdAt: new Date(),
    };
    this.listingComments.set(id, comment);
    
    const listing = this.listings.get(listingId);
    if (listing) {
      listing.commentsCount = (listing.commentsCount || 0) + 1;
      this.listings.set(listingId, listing);
    }
    
    const user = await this.getUser(userId);
    return { ...comment, user: user! };
  }

  // Favorites
  async toggleUserFavorite(listingId: string, userId: string): Promise<{ isFavorited: boolean }> {
    const favoriteId = `${userId}-${listingId}`;
    const existingFavorite = this.userFavorites.get(favoriteId);
    
    if (existingFavorite) {
      this.userFavorites.delete(favoriteId);
      return { isFavorited: false };
    } else {
      const favorite: UserFavorite = {
        id: randomUUID(),
        userId,
        listingId,
        createdAt: new Date(),
      };
      this.userFavorites.set(favoriteId, favorite);
      return { isFavorited: true };
    }
  }

  async getUserFavorites(userId: string): Promise<string[]> {
    return Array.from(this.userFavorites.values())
      .filter(fav => fav.userId === userId)
      .map(fav => fav.listingId);
  }

  // Conversations
  async getConversations(userId: string): Promise<ConversationWithMessages[]> {
    const userConversations = Array.from(this.conversations.values())
      .filter(conv => conv.participants.includes(userId))
      .sort((a, b) => (b.lastMessageAt?.getTime() || 0) - (a.lastMessageAt?.getTime() || 0));
    
    return Promise.all(userConversations.map(async conv => {
      const messages = Array.from(this.messages.values())
        .filter(msg => msg.conversationId === conv.id)
        .sort((a, b) => (a.createdAt?.getTime() || 0) - (b.createdAt?.getTime() || 0));
      
      const messagesWithSender = await Promise.all(messages.map(async msg => {
        const sender = await this.getUser(msg.senderId);
        return { ...msg, sender: sender! };
      }));
      
      const otherParticipantIds = conv.participants.filter(id => id !== userId);
      const otherParticipants = await Promise.all(otherParticipantIds.map(id => this.getUser(id)));
      
      return {
        ...conv,
        messages: messagesWithSender,
        otherParticipants: otherParticipants.filter(Boolean) as User[],
      };
    }));
  }

  async getConversation(conversationId: string): Promise<ConversationWithMessages | undefined> {
    const conversation = this.conversations.get(conversationId);
    if (!conversation) return undefined;
    
    const messages = Array.from(this.messages.values())
      .filter(msg => msg.conversationId === conversationId)
      .sort((a, b) => (a.createdAt?.getTime() || 0) - (b.createdAt?.getTime() || 0));
    
    const messagesWithSender = await Promise.all(messages.map(async msg => {
      const sender = await this.getUser(msg.senderId);
      return { ...msg, sender: sender! };
    }));
    
    const otherParticipants = await Promise.all(conversation.participants.map(id => this.getUser(id)));
    
    return {
      ...conversation,
      messages: messagesWithSender,
      otherParticipants: otherParticipants.filter(Boolean) as User[],
    };
  }

  async createConversation(participants: string[]): Promise<Conversation> {
    const id = randomUUID();
    const conversation: Conversation = {
      id,
      participants,
      lastMessageAt: new Date(),
      createdAt: new Date(),
    };
    this.conversations.set(id, conversation);
    return conversation;
  }

  async addMessage(conversationId: string, senderId: string, content: string, messageType = 'text'): Promise<Message & { sender: User }> {
    const id = randomUUID();
    const message: Message = {
      id,
      conversationId,
      senderId,
      content,
      messageType,
      createdAt: new Date(),
    };
    this.messages.set(id, message);
    
    const conversation = this.conversations.get(conversationId);
    if (conversation) {
      conversation.lastMessageAt = new Date();
      this.conversations.set(conversationId, conversation);
    }
    
    const sender = await this.getUser(senderId);
    return { ...message, sender: sender! };
  }
}

export const storage = new DatabaseStorage();
