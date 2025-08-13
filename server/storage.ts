import { randomUUID } from "crypto";
import type { 
  User, 
  InsertUser, 
  Property, 
  InsertProperty, 
  Message, 
  InsertMessage, 
  Conversation, 
  InsertConversation,
  PriceAnalysis 
} from "@shared/schema";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  
  // Property methods
  getProperty(id: string): Promise<Property | undefined>;
  getProperties(filters?: {
    propertyType?: string;
    listingType?: string;
    minPrice?: number;
    maxPrice?: number;
    bedrooms?: number;
    bathrooms?: number;
    postalCode?: string;
    isApproved?: boolean;
  }): Promise<Property[]>;
  createProperty(property: InsertProperty, userId: string): Promise<Property>;
  updateProperty(id: string, updates: Partial<Property>): Promise<Property | undefined>;
  deleteProperty(id: string): Promise<boolean>;
  getUserProperties(userId: string): Promise<Property[]>;
  
  // Message methods
  getMessage(id: string): Promise<Message | undefined>;
  getConversationMessages(conversationId: string): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  markMessageAsRead(id: string): Promise<void>;
  
  // Conversation methods
  getConversation(id: string): Promise<Conversation | undefined>;
  getUserConversations(userId: string): Promise<Conversation[]>;
  createConversation(conversation: InsertConversation): Promise<Conversation>;
  findConversation(buyerId: string, sellerId: string, propertyId: string): Promise<Conversation | undefined>;
  
  // Price analysis methods
  getPriceAnalysis(postalCode: string, propertyType: string): Promise<PriceAnalysis | undefined>;
  calculatePriceAnalysis(postalCode: string, propertyType: string): Promise<PriceAnalysis>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private properties: Map<string, Property> = new Map();
  private messages: Map<string, Message> = new Map();
  private conversations: Map<string, Conversation> = new Map();

  constructor() {
    this.seedData();
  }

  private seedData() {
    // Create admin user
    const adminId = randomUUID();
    const admin: User = {
      id: adminId,
      email: "admin@gtahomedirect.com",
      password: "$2b$10$YourHashedPasswordHere", // In real app, hash this
      firstName: "Admin",
      lastName: "User",
      phone: "(416) 555-0100",
      role: "admin",
      createdAt: new Date(),
    };
    this.users.set(adminId, admin);

    // Create sample users
    const users = [
      {
        id: randomUUID(),
        email: "sarah.chen@email.com",
        password: "$2b$10$YourHashedPasswordHere",
        firstName: "Sarah",
        lastName: "Chen",
        phone: "(416) 555-0101",
        role: "user" as const,
        createdAt: new Date(),
      },
      {
        id: randomUUID(),
        email: "maria.rodriguez@email.com", 
        password: "$2b$10$YourHashedPasswordHere",
        firstName: "Maria",
        lastName: "Rodriguez",
        phone: "(416) 555-0102",
        role: "user" as const,
        createdAt: new Date(),
      },
      {
        id: randomUUID(),
        email: "david.kim@email.com",
        password: "$2b$10$YourHashedPasswordHere",
        firstName: "David", 
        lastName: "Kim",
        phone: "(416) 555-0103",
        role: "user" as const,
        createdAt: new Date(),
      }
    ];

    users.forEach(user => this.users.set(user.id, user));

    // Create sample properties
    const properties = [
      {
        id: randomUUID(),
        userId: users[0].id,
        title: "Modern 2BR Condo in King West",
        description: "Beautiful modern condo with stunning city views, floor-to-ceiling windows, and luxury finishes. Located in the heart of King West with easy access to transit, restaurants, and entertainment.",
        address: "123 King Street W",
        postalCode: "M5V 3A8",
        price: 850000,
        propertyType: "condo" as const,
        listingType: "sale" as const,
        bedrooms: 2,
        bathrooms: 2,
        squareFootage: 1100,
        images: [],
        features: ["Parking", "Balcony", "Gym", "Concierge"],
        ownerName: "Sarah Chen",
        ownerEmail: "sarah.chen@email.com",
        ownerPhone: "(416) 555-0101",
        isApproved: true,
        lat: 43.6426,
        lng: -79.3871,
        utilitiesIncluded: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: randomUUID(),
        userId: users[1].id,
        title: "Charming Victorian House",
        description: "Beautifully maintained Victorian home in trendy Leslieville. Features original hardwood floors, high ceilings, and modern kitchen. Perfect for families.",
        address: "456 Jones Avenue",
        postalCode: "M4E 3H4",
        price: 3200,
        propertyType: "house" as const,
        listingType: "rent" as const,
        bedrooms: 3,
        bathrooms: 2,
        squareFootage: 1800,
        images: [],
        features: ["Yard", "Parking", "Laundry"],
        ownerName: "Maria Rodriguez",
        ownerEmail: "maria.rodriguez@email.com",
        ownerPhone: "(416) 555-0102",
        isApproved: true,
        lat: 43.6620,
        lng: -79.3197,
        leaseTermMonths: 12,
        utilitiesIncluded: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: randomUUID(),
        userId: users[2].id,
        title: "Luxury Penthouse with City Views",
        description: "Spectacular penthouse apartment in the Entertainment District. Features panoramic city views, private terrace, and premium finishes throughout.",
        address: "789 Adelaide Street W",
        postalCode: "M5V 1R8",
        price: 1250000,
        propertyType: "condo" as const,
        listingType: "sale" as const,
        bedrooms: 3,
        bathrooms: 3,
        squareFootage: 2200,
        images: [],
        features: ["Terrace", "City Views", "Luxury Finishes", "Concierge"],
        ownerName: "David Kim",
        ownerEmail: "david.kim@email.com",
        ownerPhone: "(416) 555-0103",
        isApproved: true,
        lat: 43.6465,
        lng: -79.3910,
        utilitiesIncluded: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    ];

    properties.forEach(property => this.properties.set(property.id, property));
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      ...insertUser,
      id,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  // Property methods
  async getProperty(id: string): Promise<Property | undefined> {
    return this.properties.get(id);
  }

  async getProperties(filters: {
    propertyType?: string;
    listingType?: string;
    minPrice?: number;
    maxPrice?: number;
    bedrooms?: number;
    bathrooms?: number;
    postalCode?: string;
    isApproved?: boolean;
  } = {}): Promise<Property[]> {
    let properties = Array.from(this.properties.values());

    if (filters.propertyType) {
      properties = properties.filter(p => p.propertyType === filters.propertyType);
    }
    if (filters.listingType) {
      properties = properties.filter(p => p.listingType === filters.listingType);
    }
    if (filters.minPrice) {
      properties = properties.filter(p => p.price >= filters.minPrice!);
    }
    if (filters.maxPrice) {
      properties = properties.filter(p => p.price <= filters.maxPrice!);
    }
    if (filters.bedrooms) {
      properties = properties.filter(p => p.bedrooms >= filters.bedrooms!);
    }
    if (filters.bathrooms) {
      properties = properties.filter(p => p.bathrooms >= filters.bathrooms!);
    }
    if (filters.postalCode) {
      properties = properties.filter(p => p.postalCode.startsWith(filters.postalCode!));
    }
    if (filters.isApproved !== undefined) {
      properties = properties.filter(p => p.isApproved === filters.isApproved);
    }

    return properties.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createProperty(insertProperty: InsertProperty, userId: string): Promise<Property> {
    const id = randomUUID();
    const property: Property = {
      ...insertProperty,
      id,
      userId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.properties.set(id, property);
    return property;
  }

  async updateProperty(id: string, updates: Partial<Property>): Promise<Property | undefined> {
    const property = this.properties.get(id);
    if (!property) return undefined;
    
    const updatedProperty = { ...property, ...updates, updatedAt: new Date() };
    this.properties.set(id, updatedProperty);
    return updatedProperty;
  }

  async deleteProperty(id: string): Promise<boolean> {
    return this.properties.delete(id);
  }

  async getUserProperties(userId: string): Promise<Property[]> {
    return Array.from(this.properties.values())
      .filter(p => p.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  // Message methods
  async getMessage(id: string): Promise<Message | undefined> {
    return this.messages.get(id);
  }

  async getConversationMessages(conversationId: string): Promise<Message[]> {
    return Array.from(this.messages.values())
      .filter(m => m.conversationId === conversationId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const id = randomUUID();
    const message: Message = {
      ...insertMessage,
      id,
      createdAt: new Date(),
      isRead: false,
    };
    this.messages.set(id, message);
    
    // Update conversation last message time
    const conversation = this.conversations.get(insertMessage.conversationId);
    if (conversation) {
      conversation.lastMessageAt = new Date();
    }
    
    return message;
  }

  async markMessageAsRead(id: string): Promise<void> {
    const message = this.messages.get(id);
    if (message) {
      message.isRead = true;
    }
  }

  // Conversation methods
  async getConversation(id: string): Promise<Conversation | undefined> {
    return this.conversations.get(id);
  }

  async getUserConversations(userId: string): Promise<Conversation[]> {
    return Array.from(this.conversations.values())
      .filter(c => c.buyerId === userId || c.sellerId === userId)
      .sort((a, b) => (b.lastMessageAt?.getTime() || 0) - (a.lastMessageAt?.getTime() || 0));
  }

  async createConversation(insertConversation: InsertConversation): Promise<Conversation> {
    const id = randomUUID();
    const conversation: Conversation = {
      ...insertConversation,
      id,
      createdAt: new Date(),
    };
    this.conversations.set(id, conversation);
    return conversation;
  }

  async findConversation(buyerId: string, sellerId: string, propertyId: string): Promise<Conversation | undefined> {
    return Array.from(this.conversations.values())
      .find(c => c.buyerId === buyerId && c.sellerId === sellerId && c.propertyId === propertyId);
  }

  // Price analysis methods
  async getPriceAnalysis(postalCode: string, propertyType: string): Promise<PriceAnalysis | undefined> {
    // In a real app, this would query cached analysis data
    return undefined;
  }

  async calculatePriceAnalysis(postalCode: string, propertyType: string): Promise<PriceAnalysis> {
    // Get properties in the same postal code area
    const areaProperties = Array.from(this.properties.values())
      .filter(p => 
        p.postalCode.startsWith(postalCode.substring(0, 3)) && 
        p.propertyType === propertyType &&
        p.isApproved
      );

    if (areaProperties.length === 0) {
      // Return default analysis for empty areas
      return {
        postalCode,
        propertyType: propertyType as any,
        medianPrice: 0,
        averagePrice: 0,
        pricePerSqFt: 0,
        totalListings: 0,
        avgDaysOnMarket: 0,
        priceChangeYoY: 0,
        trend: [],
      };
    }

    const prices = areaProperties.map(p => p.price).sort((a, b) => a - b);
    const medianPrice = prices[Math.floor(prices.length / 2)];
    const averagePrice = prices.reduce((sum, price) => sum + price, 0) / prices.length;
    const avgSqFt = areaProperties.reduce((sum, p) => sum + p.squareFootage, 0) / areaProperties.length;
    const pricePerSqFt = averagePrice / avgSqFt;

    // Generate mock trend data
    const trend = [];
    const basePrice = medianPrice;
    for (let i = 11; i >= 0; i--) {
      const month = new Date();
      month.setMonth(month.getMonth() - i);
      const variation = (Math.random() - 0.5) * 0.1; // ±5% variation
      trend.push({
        month: month.toLocaleDateString('en-US', { month: 'short' }),
        price: Math.round(basePrice * (1 + variation)),
      });
    }

    return {
      postalCode,
      propertyType: propertyType as any,
      medianPrice: Math.round(medianPrice),
      averagePrice: Math.round(averagePrice),
      pricePerSqFt: Math.round(pricePerSqFt),
      totalListings: areaProperties.length,
      avgDaysOnMarket: Math.floor(Math.random() * 30) + 15, // Mock data
      priceChangeYoY: Math.round((Math.random() - 0.3) * 20), // Mock YoY change
      trend,
    };
  }
}

export const storage = new MemStorage();
