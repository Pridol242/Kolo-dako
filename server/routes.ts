import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";
import { 
  insertListingSchema, 
  insertListingCommentSchema,
  insertMessageSchema,
  insertConversationSchema 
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
      
      const message = await storage.addMessage(req.params.id, currentUserId, content, messageType);
      res.status(201).json(message);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: 'Invalid data', details: error.errors });
      }
      console.error('Error adding message:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
