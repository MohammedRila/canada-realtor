import { z } from "zod";

// User schema
export const insertUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  phone: z.string().optional(),
  role: z.enum(["user", "admin"]).default("user"),
});

export const userSchema = insertUserSchema.extend({
  id: z.string(),
  createdAt: z.date(),
});

// Property schema
export const insertPropertySchema = z.object({
  title: z.string().min(1),
  description: z.string().min(10),
  address: z.string().min(1),
  postalCode: z.string().min(6).max(7),
  price: z.number().positive(),
  propertyType: z.enum(["house", "condo", "townhouse", "apartment"]),
  listingType: z.enum(["sale", "rent"]),
  bedrooms: z.number().min(0),
  bathrooms: z.number().min(0),
  squareFootage: z.number().positive(),
  images: z.array(z.string()).default([]),
  features: z.array(z.string()).default([]),
  ownerName: z.string().min(1),
  ownerEmail: z.string().email(),
  ownerPhone: z.string().min(10),
  isApproved: z.boolean().default(false),
  lat: z.number().optional(),
  lng: z.number().optional(),
  // Rental specific fields
  leaseTermMonths: z.number().optional(),
  utilitiesIncluded: z.boolean().default(false),
});

export const propertySchema = insertPropertySchema.extend({
  id: z.string(),
  userId: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

// Message schema
export const insertMessageSchema = z.object({
  conversationId: z.string(),
  senderId: z.string(),
  content: z.string().min(1),
  propertyId: z.string().optional(),
});

export const messageSchema = insertMessageSchema.extend({
  id: z.string(),
  createdAt: z.date(),
  isRead: z.boolean().default(false),
});

// Conversation schema
export const insertConversationSchema = z.object({
  buyerId: z.string(),
  sellerId: z.string(),
  propertyId: z.string(),
});

export const conversationSchema = insertConversationSchema.extend({
  id: z.string(),
  createdAt: z.date(),
  lastMessageAt: z.date().optional(),
});

// Price analysis schema
export const priceAnalysisSchema = z.object({
  postalCode: z.string(),
  propertyType: z.enum(["house", "condo", "townhouse", "apartment"]),
  medianPrice: z.number(),
  averagePrice: z.number(),
  pricePerSqFt: z.number(),
  totalListings: z.number(),
  avgDaysOnMarket: z.number(),
  priceChangeYoY: z.number(),
  trend: z.array(z.object({
    month: z.string(),
    price: z.number(),
  })),
});

// Export types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = z.infer<typeof userSchema>;
export type InsertProperty = z.infer<typeof insertPropertySchema>;
export type Property = z.infer<typeof propertySchema>;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = z.infer<typeof messageSchema>;
export type InsertConversation = z.infer<typeof insertConversationSchema>;
export type Conversation = z.infer<typeof conversationSchema>;
export type PriceAnalysis = z.infer<typeof priceAnalysisSchema>;

// Auth schemas
export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const registerSchema = insertUserSchema;

export type LoginData = z.infer<typeof loginSchema>;
export type RegisterData = z.infer<typeof registerSchema>;
