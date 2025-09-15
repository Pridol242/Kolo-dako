import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  displayName: text("display_name"),
  profilePicture: text("profile_picture"),
  location: text("location"),
  isVerified: boolean("is_verified").default(false),
  followersCount: integer("followers_count").default(0),
  followingCount: integer("following_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const listings = pgTable("listings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  title: text("title").notNull(),
  description: text("description"),
  price: integer("price"), // price per month
  location: text("location"),
  propertyType: text("property_type"), // apartment, house, room, etc.
  bedrooms: integer("bedrooms"),
  bathrooms: integer("bathrooms"),
  area: integer("area"), // in square meters
  videos: text("videos").array().default([]), // max 2 videos
  images: text("images").array().default([]), // max 10 images
  likesCount: integer("likes_count").default(0),
  commentsCount: integer("comments_count").default(0),
  sharesCount: integer("shares_count").default(0),
  viewsCount: integer("views_count").default(0),
  hashtags: text("hashtags").array().default([]),
  isAvailable: boolean("is_available").default(true),
  isPublic: boolean("is_public").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const listingLikes = pgTable("listing_likes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  listingId: varchar("listing_id").references(() => listings.id).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const listingComments = pgTable("listing_comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  listingId: varchar("listing_id").references(() => listings.id).notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userFavorites = pgTable("user_favorites", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  listingId: varchar("listing_id").references(() => listings.id).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const conversations = pgTable("conversations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  participants: text("participants").array().notNull(), // array of user IDs
  lastMessageAt: timestamp("last_message_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  conversationId: varchar("conversation_id").references(() => conversations.id).notNull(),
  senderId: varchar("sender_id").references(() => users.id).notNull(),
  content: text("content").notNull(),
  messageType: text("message_type").default('text'), // text, image, listing_share
  createdAt: timestamp("created_at").defaultNow(),
});

// User browsing history and interactions for recommendations
export const userInteractions = pgTable("user_interactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  listingId: varchar("listing_id").references(() => listings.id).notNull(),
  interactionType: text("interaction_type").notNull(), // view, like, share, save, comment, contact
  duration: integer("duration"), // time spent viewing (in seconds)
  scrollDepth: integer("scroll_depth"), // percentage scrolled (0-100)
  createdAt: timestamp("created_at").defaultNow(),
});

// User preferences derived from interactions
export const userPreferences = pgTable("user_preferences", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  propertyType: text("property_type"), // preferred property type
  priceRangeMin: integer("price_range_min"),
  priceRangeMax: integer("price_range_max"),
  preferredBedrooms: integer("preferred_bedrooms"),
  preferredBathrooms: integer("preferred_bathrooms"),
  preferredLocation: text("preferred_location"),
  preferredAreaMin: integer("preferred_area_min"),
  preferredAreaMax: integer("preferred_area_max"),
  hashtags: text("hashtags").array().default([]), // preferred hashtags
  updatedAt: timestamp("updated_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Recommendation cache for performance
export const recommendations = pgTable("recommendations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  listingId: varchar("listing_id").references(() => listings.id).notNull(),
  score: integer("score").notNull(), // recommendation score (0-100)
  reason: text("reason"), // why this was recommended
  recommendationType: text("recommendation_type"), // similar_users, similar_properties, popular, trending
  isShown: boolean("is_shown").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  displayName: true,
  profilePicture: true,
  location: true,
});

export const insertListingSchema = createInsertSchema(listings).pick({
  title: true,
  description: true,
  price: true,
  location: true,
  propertyType: true,
  bedrooms: true,
  bathrooms: true,
  area: true,
  videos: true,
  images: true,
  hashtags: true,
  isPublic: true,
});

export const insertListingLikeSchema = createInsertSchema(listingLikes).pick({
  listingId: true,
});

export const insertListingCommentSchema = createInsertSchema(listingComments).pick({
  listingId: true,
  content: true,
});

export const insertUserFavoriteSchema = createInsertSchema(userFavorites).pick({
  listingId: true,
});

export const insertConversationSchema = createInsertSchema(conversations).pick({
  participants: true,
});

export const insertMessageSchema = createInsertSchema(messages).pick({
  conversationId: true,
  content: true,
  messageType: true,
});

export const insertUserInteractionSchema = createInsertSchema(userInteractions).pick({
  listingId: true,
  interactionType: true,
  duration: true,
  scrollDepth: true,
});

export const insertUserPreferencesSchema = createInsertSchema(userPreferences).pick({
  propertyType: true,
  priceRangeMin: true,
  priceRangeMax: true,
  preferredBedrooms: true,
  preferredBathrooms: true,
  preferredLocation: true,
  preferredAreaMin: true,
  preferredAreaMax: true,
  hashtags: true,
});

export const insertRecommendationSchema = createInsertSchema(recommendations).pick({
  listingId: true,
  score: true,
  reason: true,
  recommendationType: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertListing = z.infer<typeof insertListingSchema>;
export type Listing = typeof listings.$inferSelect;
export type ListingLike = typeof listingLikes.$inferSelect;
export type ListingComment = typeof listingComments.$inferSelect;
export type UserFavorite = typeof userFavorites.$inferSelect;
export type Conversation = typeof conversations.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type InsertUserInteraction = z.infer<typeof insertUserInteractionSchema>;
export type UserInteraction = typeof userInteractions.$inferSelect;
export type InsertUserPreferences = z.infer<typeof insertUserPreferencesSchema>;
export type UserPreferences = typeof userPreferences.$inferSelect;
export type InsertRecommendation = z.infer<typeof insertRecommendationSchema>;
export type Recommendation = typeof recommendations.$inferSelect;

// Extended types for frontend usage
export type ListingWithUser = Listing & {
  user: User;
  isLiked?: boolean;
  isSaved?: boolean;
  comments?: (ListingComment & { user: User })[];
  recommendationScore?: number;
  recommendationReason?: string;
};

export type ConversationWithMessages = Conversation & {
  messages: (Message & { sender: User })[];
  otherParticipants: User[];
};

export type RecommendationWithListing = Recommendation & {
  listing: ListingWithUser;
};

export type UserInteractionSummary = {
  totalViews: number;
  totalLikes: number;
  totalSaves: number;
  totalComments: number;
  totalShares: number;
  averageViewDuration: number;
  averageScrollDepth: number;
  favoritePropertyTypes: string[];
  averagePriceRange: { min: number; max: number };
  favoriteLocations: string[];
  favoriteHashtags: string[];
};
