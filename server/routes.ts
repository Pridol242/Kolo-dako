import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import { 
  insertListingSchema, 
  insertListingCommentSchema,
  insertMessageSchema,
  insertConversationSchema,
  insertUserInteractionSchema,
  insertUserPreferencesSchema 
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Listings
  app.get("/api/listings", async (req, res) => {
    try {
      const listings = await storage.getListings();
      const currentUserId = req.headers['x-user-id']?.toString() || 'user1';
      
      const userLikedListings = await storage.getUserLikedListings(currentUserId);
      const userFavorites = await storage.getUserFavorites(currentUserId);
      
      const listingsWithUserState = listings.map(listing => ({
        ...listing,
        isLiked: userLikedListings.includes(listing.id),
        isSaved: userFavorites.includes(listing.id),
      }));
      
      res.json(listingsWithUserState);
    } catch (error) {
      console.error('Error fetching listings:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.post("/api/listings", async (req, res) => {
    try {
      const currentUserId = req.headers['x-user-id']?.toString() || 'user1';
      const validatedData = insertListingSchema.parse(req.body);
      
      const listing = await storage.createListing(validatedData, currentUserId);
      res.status(201).json(listing);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: 'Invalid data', details: error.errors });
      }
      console.error('Error creating listing:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Likes
  app.post("/api/listings/:id/like", async (req, res) => {
    try {
      const currentUserId = req.headers['x-user-id']?.toString() || 'user1';
      const result = await storage.toggleListingLike(req.params.id, currentUserId);
      res.json(result);
    } catch (error) {
      console.error('Error toggling like:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Comments
  app.get("/api/listings/:id/comments", async (req, res) => {
    try {
      const comments = await storage.getListingComments(req.params.id);
      res.json(comments);
    } catch (error) {
      console.error('Error fetching comments:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.post("/api/listings/:id/comments", async (req, res) => {
    try {
      const currentUserId = req.headers['x-user-id']?.toString() || 'user1';
      const { content } = insertListingCommentSchema.parse(req.body);
      
      const comment = await storage.addListingComment(req.params.id, currentUserId, content);
      res.status(201).json(comment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: 'Invalid data', details: error.errors });
      }
      console.error('Error adding comment:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Favorites
  app.post("/api/listings/:id/favorite", async (req, res) => {
    try {
      const currentUserId = req.headers['x-user-id']?.toString() || 'user1';
      const result = await storage.toggleUserFavorite(req.params.id, currentUserId);
      res.json(result);
    } catch (error) {
      console.error('Error toggling favorite:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Users
  app.get("/api/users/:id", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      res.json(user);
    } catch (error) {
      console.error('Error fetching user:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.get("/api/users/:id/listings", async (req, res) => {
    try {
      const listings = await storage.getUserListings(req.params.id);
      res.json(listings);
    } catch (error) {
      console.error('Error fetching user listings:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Conversations
  app.get("/api/conversations", async (req, res) => {
    try {
      const currentUserId = req.headers['x-user-id']?.toString() || 'user1';
      const conversations = await storage.getConversations(currentUserId);
      res.json(conversations);
    } catch (error) {
      console.error('Error fetching conversations:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.post("/api/conversations/:id/messages", async (req, res) => {
    try {
      const currentUserId = req.headers['x-user-id']?.toString() || 'user1';
      const { content, messageType } = insertMessageSchema.parse(req.body);
      
      const message = await storage.addMessage(req.params.id, currentUserId, content, messageType ?? undefined);
      res.status(201).json(message);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: 'Invalid data', details: error.errors });
      }
      console.error('Error adding message:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // User Interactions and Tracking
  app.post("/api/interactions", async (req, res) => {
    try {
      const currentUserId = req.headers['x-user-id']?.toString() || 'user1';
      const validatedData = insertUserInteractionSchema.parse(req.body);
      
      const interaction = await storage.recordUserInteraction(currentUserId, validatedData);
      res.status(201).json(interaction);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: 'Invalid data', details: error.errors });
      }
      console.error('Error recording interaction:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.get("/api/users/:id/interaction-summary", async (req, res) => {
    try {
      const interactionSummary = await storage.getUserInteractionSummary(req.params.id);
      res.json(interactionSummary);
    } catch (error) {
      console.error('Error fetching interaction summary:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // User Preferences
  app.get("/api/users/:id/preferences", async (req, res) => {
    try {
      const preferences = await storage.getUserPreferences(req.params.id);
      if (!preferences) {
        return res.status(404).json({ error: 'User preferences not found' });
      }
      res.json(preferences);
    } catch (error) {
      console.error('Error fetching user preferences:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.put("/api/users/:id/preferences", async (req, res) => {
    try {
      const validatedData = insertUserPreferencesSchema.parse(req.body);
      
      const preferences = await storage.updateUserPreferences(req.params.id, validatedData);
      res.json(preferences);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: 'Invalid data', details: error.errors });
      }
      console.error('Error updating user preferences:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Recommendations
  app.get("/api/users/:id/recommendations", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit.toString()) : 10;
      const recommendations = await storage.getRecommendations(req.params.id, limit);
      res.json(recommendations);
    } catch (error) {
      console.error('Error fetching recommendations:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.post("/api/users/:id/recommendations/generate", async (req, res) => {
    try {
      const newRecommendations = await storage.generateRecommendations(req.params.id);
      res.json({ 
        count: newRecommendations.length,
        recommendations: newRecommendations 
      });
    } catch (error) {
      console.error('Error generating recommendations:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  app.post("/api/recommendations/:id/mark-shown", async (req, res) => {
    try {
      await storage.markRecommendationAsShown(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error('Error marking recommendation as shown:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
